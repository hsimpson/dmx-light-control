# RGB Matrix — Design

Date: 2026-12-05 · Branch: `feat/rgb-matrix`

## Intent

Add an **RGB Matrix** project function: a grid of RGB fixtures that plays a colour pattern step by step, so colour chases across several fixtures no longer have to be hand-built as raw-value sequences. It must work everywhere a function works today (function table, show clips, virtual console buttons, tap, beat stepping, stop fade-out).

## Goals

- New function type `RgbMatrix` stored parametrically and editable after creation.
- Two patterns, written from scratch:
  - **Alternate**: two user colours in alternating blocks.
  - **Gradient**: fixed colour presets (Rainbow, Sunset, Abstract, Ocean) blended across the grid.
- Editor page for the grid, pattern, its properties, colours, timing, direction, run order and stop fade-out, with a preview of the pattern steps.

## Non-goals

- Other patterns (scripted effects, Text, Image, Audio).
- Multi-head fixtures (one fixture filling several cells). This needs a "head" concept in the fixture catalog first.
- Reusable fixture groups. The grid lives inside the matrix; extract it later if a second consumer appears.
- A second playback engine or per-frame (time-based / random) rendering.
- New manual pages: functions have no manual page today (`Manual: not covered`).

## Anti-goals

- Copying third-party pattern code, or naming other lighting software anywhere in the source.
- A matrix that drifts out of sync with the patch: changing a fixture's start address must not require re-saving the matrix.

## Constraints

- Backend: NestJS + Drizzle, `project_functions.properties` jsonb; Resolver → Service → Repository; class-validator inputs; descriptions on all GraphQL fields.
- Playback: `FunctionPlaybackService.start` loads the function row and runs `row.properties.sequence` through `sequence-runner.ts`. HTP merge, tap, beats, global fade and stop fade-out all operate on `SequenceProperties`.
- Stop fade-out fades `Intensity*` preset channels to 0; RGB channels are `IntensityRed/Green/Blue`, dimmers `IntensityMasterDimmer`/`IntensityDimmer`, so they fade too.
- Project export/import is the zip bundle with `PROJECT_EXPORT_SCHEMA_VERSION` (currently 14).
- Frontend: Next.js + Mantine, `react-intl` keys in `en.json` and `de.json` kept in sync.

## Approaches

1. **New `RgbMatrix` function type, expanded to sequence steps at start (chosen).** The backend builds `SequenceProperties` from the matrix and the current patch when the function starts and hands it to the existing runner. Reuses all playback features; stays editable; follows patch changes automatically.
2. **Editor bakes a plain Sequence.** Least backend work, but pattern, colours and fixtures cannot be changed without regenerating, and edits to the baked steps get lost. Rejected.
3. **Dedicated matrix runner rendering each frame.** Duplicates the runner; only needed for random or time-based patterns, which are out of scope. Rejected.

Also decided: **write the two patterns fresh** rather than port or sandbox third-party JS (no licence obligations, no lint exclusions, typed and tested).

## Design

### Data model (`project-function.ts`)

`ProjectFunctionType.RgbMatrix` added. `ProjectFunctionProperties` becomes a discriminated union:

```ts
type ProjectFunctionProperties =
  | { type: ProjectFunctionType.Sequence; sequence: SequenceProperties }
  | { type: ProjectFunctionType.RgbMatrix; rgbMatrix: RgbMatrixProperties };

type RgbMatrixProperties = {
  width: number; // 1..32, width*height <= 512
  height: number; // 1..32
  cells: (string | null)[]; // row-major, length width*height; project fixture publicId or empty
  pattern: RgbMatrixPatternKind; // 'alternate' | 'gradient'
  alternate: AlternateSettings; // both settings kept, so switching pattern loses nothing
  gradient: GradientSettings;
  colors: [string, string]; // '#rrggbb', used by Alternate, ignored by Gradient
  fadeIn: number;
  hold: number;
  fadeOut: number; // ms, same for every step
  direction: SequenceDirection;
  runOrder: SequenceRunOrder;
  stopFadeOut?: number;
};

type AlternateSettings = {
  orientation: 'horizontal' | 'vertical' | 'checker';
  align: 'start' | 'center';
  blockSize: number;
  offset: number;
};
type GradientSettings = {
  preset: 'rainbow' | 'sunset' | 'abstract' | 'ocean';
  size: number;
  orientation: 'horizontal' | 'vertical' | 'radial';
};
// Flat shape (no union) because GraphQL input types cannot be unions.
```

Validation (`project-function.validation.ts`, pure, no DB access): width and height 1–32 with `width*height ≤ 512`, `cells.length === width*height`, a fixture appears at most once, colours are `#rrggbb`, timings are non-negative integers, pattern fields in range. Like sequence `fixturePublicIds`, cell ids are **not** checked against the patch on save or import (builder's call, matches existing behaviour): an unknown or later-deleted fixture just leaves its cell dark at playback, and the editor shows such a cell as empty.

`type` is immutable after creation: `UpdateProjectFunctionInput.rgbMatrix` on a sequence (or `sequence` on a matrix) is rejected with `ProjectFunctionPropertiesException`.

Database: `project_functions.type` is a `pgEnum`, so `RgbMatrix` needs a Drizzle migration (`ALTER TYPE ... ADD VALUE`), generated in step 1 as `nx run backend:drizzle-generate -- --name add_rgb_matrix_function_type`. No data migration.

### Patterns (`io/function-playback/rgb-matrix/` or `projects/rgb-matrix/`)

Pure functions, one file each:

```ts
type Rgb = [r: number, g: number, b: number];
type Pattern = { stepCount(w, h): number; frame(w, h, step): Rgb[] }; // row-major
```

- **Alternate**: cells are grouped into blocks of `blockSize` along the orientation (columns for horizontal, rows for vertical, both for checker); even blocks get colour 1, odd colour 2, shifted by `offset`. Two steps: step 1 swaps the colours. `align: center` mirrors the pattern from the middle outwards.
- **Gradient**: the preset's colour stops form a closed loop; each segment between neighbouring stops is split into `size` linear blends. Cell position (x, y, or distance from the centre for radial) plus the step index picks the blend, so the gradient scrolls by one blend per step. Step count = stops × size.
- Exact maths (builder's calls, pinned by unit tests):
  - Alternate: block index = `floor((pos + offset) / blockSize)` with `pos` = x (horizontal), y (vertical) or x + y block indices (checker); `offset` in cells, 0–31; `blockSize` 1–32. `center` measures `pos` as distance from the middle (mirrored halves).
  - Gradient: the stop loop is closed (last stop blends back to the first), so scrolling wraps seamlessly. Blend index = `(pos + step) mod (stops × size)`, `pos` = x, y, or for radial `round(distance from the geometric centre ((w−1)/2, (h−1)/2))` in cells, not normalised. `direction: backward` reverses the scroll because the runner walks the steps backwards.
- Preset stops: Rainbow red→green→blue, Sunset yellow→red, Abstract periwinkle→cyan→magenta→yellow, Ocean deep blue→light cyan.

### Expansion (`rgb-matrix-expander.ts`)

`expandRgbMatrix(matrix, patchedFixtures) → SequenceProperties`: for each step, for each cell with a fixture, look up that fixture's channels by preset (`IntensityRed/Green/Blue`; dimmer presets set to 255) and emit `dmxValues`. Fixtures without RGB presets are skipped. Every mapped cell writes R, G, B (and dimmer) in every step, so no stale values carry over; empty or unknown cells write nothing. Other colour channels (White, Amber, UV) are left untouched. Timing, direction, run order and stop fade-out are copied as is.

`FunctionPlaybackService.start` switches on `properties.type`: a sequence plays as today; a matrix is expanded first using the project's patched fixtures (same query `intensityChannels` already uses). Everything after start (tap, beats, fade, stop) is untouched.

### GraphQL (additive)

- `ProjectFunctionType.RgbMatrix` enum value.
- `ProjectFunctionDto.rgbMatrix: RgbMatrixPropertiesDto | null`; `AddProjectFunctionInput.rgbMatrix` / `UpdateProjectFunctionInput.rgbMatrix` (required when type is `RgbMatrix`, like `sequence` for `Sequence`).
- Query `rgbMatrixPreview(input: RgbMatrixPreviewInput): [[String]]` — width, height, pattern, colours → per step the row-major `#rrggbb` cell colours. Keeps the pattern code in the backend only; the editor animates the steps locally.

### Import / export

`PROJECT_EXPORT_SCHEMA_VERSION` 14 → 15; matrix functions export their `rgbMatrix` properties; import maps cell fixture ids like sequence `fixturePublicIds`. Older bundles import unchanged.

### Frontend

- Function table: "Add RGB Matrix" next to "Add sequence"; type column shows "RGB Matrix"; row opens the matrix editor.
- `rgb-matrix-editor-page.tsx`: width/height inputs; a grid of cells each with a fixture select (only fixtures with R/G/B presets offered) and a "fill in patch order" button; pattern select with its properties; two colour pickers (Alternate only); timing, direction, run order, stop fade-out; a preview grid stepping through `rgbMatrixPreview` at the step timing. Save via the existing add/update function mutations.
- i18n keys added to `en.json` and `de.json`.

### Tests

- Unit: each pattern (step count, known small grids per orientation/align/preset), expander (channel mapping, dimmer, skipped fixtures, deleted fixtures), validation.
- Backend integration/e2e: add/update/read a matrix via GraphQL; start it and assert the universe values; export/import round trip; `graphql-schema.spec.ts`.
- Frontend: editor component tests (grid editing, pattern props, save payload); Playwright mocked e2e for create + edit.

### Done-list items triggered

Bruno rebuild (resolver/DTO change), harness check (new function type in AGENTS.md architecture notes), manual: not covered.

## Left to the builder

- Exact folder for pattern files (backend only, near function playback or projects).
- Editor layout details within Mantine conventions.
- Limits (grid ≤ 512 cells, gradient size 1–40, block size 1–32) may be tuned if a test shows a reason. Worst-case preview: 4 stops × 40 × 512 cells ≈ 82k strings.

## Delivery steps (each approved separately)

1. Patterns + model + validation + GraphQL + export (backend).
2. Expansion + playback (backend).
3. Editor + function table (frontend).
