# RGB Matrix Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add an `RgbMatrix` project function that plays the Alternate or Gradient colour pattern over a grid of single-head RGB fixtures.

**Architecture:** The matrix is stored parametrically in `project_functions.properties`. Pure pattern functions render per-step colour grids. At function start the backend expands the matrix into `SequenceProperties` against the current patch and hands it to the existing sequence runner. A GraphQL preview query feeds the editor.

**Tech Stack:** NestJS, Apollo GraphQL, Drizzle (Postgres), class-validator, Vitest; Next.js 16, Mantine v9, Apollo Client v4, react-intl, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-05-rgb-matrix-design.md`

## Global Constraints

- No mention of other lighting software (names, attribution) anywhere in source, tests or i18n.
- Patterns written from scratch; no third-party pattern code.
- Grid: width and height 1–32, `width*height ≤ 512`, `cells.length === width*height`, each fixture at most once, cells hold project fixture publicId or `null`.
- `colors`: exactly 2 strings matching `/^#[0-9a-f]{6}$/i`.
- Alternate: `orientation` `horizontal|vertical|checker`, `align` `start|center`, `blockSize` 1–32, `offset` 0–31, 2 steps.
- Gradient: `preset` `rainbow|sunset|abstract|ocean`, `size` 1–40, `orientation` `horizontal|vertical|radial`; step count = stops × size.
- Preset stops: rainbow `#ff0000 #00ff00 #0000ff`; sunset `#ffff00 #ff0000`; abstract `#5571ff #00ffff #ff00ff #ffff00`; ocean `#003ab9 #02eaff`.
- Timing `fadeIn`/`hold`/`fadeOut` non-negative integer ms; `stopFadeOut` 0–60000 like sequences.
- Function `type` immutable after creation.
- Migration name: `add_rgb_matrix_function_type` (`nx run backend:drizzle-generate -- --name add_rgb_matrix_function_type`).
- GraphQL changes are additive only.
- Every task ends with Prettier on changed files; commits signed (`git commit -S`), Conventional Commits.

## Review Focus

1. Matrix whose cell fixture was deleted from the patch → plays, that cell stays dark, no error (Task 4 test).
2. Fixture without R/G/B presets in a cell → skipped at expansion, others play (Task 4 test).
3. 1×1 grid and odd widths with `align: center` → no out-of-range index, symmetric output (Task 1 test).
4. Update sending `rgbMatrix` to a Sequence function (or `sequence` to a matrix) → rejected with `ProjectFunctionPropertiesException` (Task 2 test).
5. Export bundle with a matrix re-imported → identical properties (Task 3 test).

---

## Delivery step A (backend model + API) — Tasks 1–3

### Task 1: Pattern functions

**Files:**

- Modify: `apps/backend/src/projects/project-function.ts` (add types/enums)
- Create: `apps/backend/src/projects/rgb-matrix/rgb-matrix-frames.ts`, `alternate-pattern.ts`, `gradient-pattern.ts`
- Test: `apps/backend/src/projects/rgb-matrix/alternate-pattern.spec.ts`, `gradient-pattern.spec.ts`, `rgb-matrix-frames.spec.ts`

**Interfaces:**

- Produces (in `project-function.ts`): `ProjectFunctionType.RgbMatrix = 'RgbMatrix'`; enums (registered with `registerEnumType`) `RgbMatrixPatternKind { Alternate='alternate', Gradient='gradient' }`, `AlternateOrientation { Horizontal='horizontal', Vertical='vertical', Checker='checker' }`, `AlternateAlign { Start='start', Center='center' }`, `GradientPreset { Rainbow='rainbow', Sunset='sunset', Abstract='abstract', Ocean='ocean' }`, `GradientOrientation { Horizontal='horizontal', Vertical='vertical', Radial='radial' }`; types `AlternateSettings`, `GradientSettings`, `RgbMatrixProperties` (spec shape); `ProjectFunctionProperties` becomes the union `{ type: Sequence; sequence } | { type: RgbMatrix; rgbMatrix }`.
- Produces: `type Rgb = readonly [number, number, number]`; `alternateFrame(width, height, step, settings: AlternateSettings, colors: readonly [Rgb, Rgb]): Rgb[]`; `gradientStepCount(settings: GradientSettings): number`; `gradientFrame(width, height, step, settings: GradientSettings): Rgb[]`; `rgbMatrixFrames(matrix: RgbMatrixLook): Rgb[][]` (all steps, row-major) and `hexToRgb(hex: string): Rgb`, `rgbToHex(rgb: Rgb): string`, where `RgbMatrixLook = Pick<RgbMatrixProperties, 'width' | 'height' | 'pattern' | 'alternate' | 'gradient' | 'colors'>`.

Algorithm (not determined by signatures):

- Alternate: `pos(x, w)` = `x` for `start`, `min(x, w-1-x)` for `center`. Horizontal: `block = floor((pos(x,w)+offset)/blockSize)`; vertical uses y/h; checker: `block = floor((pos(x,w)+offset)/blockSize) + floor((pos(y,h)+offset)/blockSize)`. Colour = `colors[(block + step) % 2]`.
- Gradient: palette = for each stop i (closing loop to stop 0) and k in 0..size-1: `round(s + (e−s)·k/size)` per channel. `pos` = x, y, or `round(hypot(x−(w−1)/2, y−(h−1)/2))`. Colour = `palette[(pos + step) % palette.length]`.

- [ ] **Step 1: Write failing tests**
  - `alternate horizontal 4×1 blockSize 1` → step 0 `[c0,c1,c0,c1]`, step 1 `[c1,c0,c1,c0]`.
  - `alternate vertical 1×4 blockSize 2 offset 1` → step 0 `[c0,c1,c1,c0]`.
  - `alternate checker 2×2` → step 0 `[c0,c1,c1,c0]`.
  - `alternate center 5×1 blockSize 1` → `[c0,c1,c0,c1,c0]` (mirrored, symmetric); `1×1` → `[c0]`.
  - `gradientStepCount({preset: rainbow, size: 5})` → 15; sunset size 1 → 2.
  - `gradient sunset size 2 horizontal 4×1 step 0` → `[#ffff00, #ff8000, #ff0000, #ff8000]` (128 rounds to `80`), step 1 shifts left by one.
  - `gradient radial 3×3 size 1 rainbow step 0` → centre `#ff0000`, edge cells `#00ff00`, corners (`round(√2)=1`) `#00ff00`.
  - `rgbMatrixFrames` → `frames.length` equals step count and each frame length `width*height`; `hexToRgb('#0a0B0c')` → `[10,11,12]`, `rgbToHex([10,11,12])` → `'#0a0b0c'`.
- [ ] **Step 2: Run** `nx test backend -- src/projects/rgb-matrix` → FAIL (modules missing).
- [ ] **Step 3: Implement** the types and the three files above.
- [ ] **Step 4: Run** same command → PASS. `pnpm exec tsc -p apps/backend/tsconfig.app.json --noEmit` will fail where `properties.sequence` is read without narrowing; fix those reads in Task 2 (do not commit a red typecheck: do Task 2 before committing if needed, or narrow with `properties.type === ProjectFunctionType.Sequence` at the three reads now: `project.service.ts:215`, `project-export.mapper.ts:173`, `function-playback.service.ts:106/118`).
- [ ] **Step 5: Commit** `feat(projects): add rgb matrix patterns`

### Task 2: Persistence, validation and GraphQL

**Files:**

- Modify: `apps/backend/src/projects/project-function.validation.ts`, `dto/project-function.dto.ts`, `project.service.ts`, `project.resolver.ts`
- Create: migration via the command in Global Constraints
- Test: `project-function.validation.spec.ts`, `project.service.spec.ts`, `project.resolver.spec.ts`, `src/e2e-tests/` project function e2e, `graphql-schema.spec.ts` snapshot

**Interfaces:**

- Consumes: Task 1 types, `rgbMatrixFrames`, `rgbToHex`.
- Produces: `buildProjectFunctionProperties(type, input: { sequence?: SequenceProperties | null; rgbMatrix?: RgbMatrixProperties | null }): ProjectFunctionProperties` (signature change: second arg becomes an object; update the 3 callers); `assertRgbMatrixProperties(matrix)`; GraphQL `RgbMatrixPropertiesDto`/`RgbMatrixPropertiesInput` (+ `AlternateSettingsDto/Input`, `GradientSettingsDto/Input`), `ProjectFunctionDto.rgbMatrix`, `AddProjectFunctionInput.rgbMatrix`, `UpdateProjectFunctionInput.rgbMatrix`; query `rgbMatrixPreview(input: RgbMatrixPreviewInput!): [[String!]!]!` returning `rgbMatrixFrames(...).map(f => f.map(rgbToHex))`.

- [ ] **Step 1: Failing tests**
  - validation: rejects `width 0`, `width 33`, `17×31` (> 512 cells), `cells.length` mismatch, duplicate fixture id, colour `'red'`, `blockSize 0`, `offset 32`, `size 41`, negative `hold`; accepts a valid 2×2 matrix with one `null` cell; requires `rgbMatrix` for type `RgbMatrix` and `sequence` for `Sequence`.
  - service: update with `rgbMatrix` on a Sequence → `ProjectFunctionPropertiesException`; update with `sequence` on a matrix → same; add + read back a matrix round-trips.
  - resolver e2e: `addProjectFunction` with `type: RgbMatrix` returns `rgbMatrix` and `sequence: null`; `rgbMatrixPreview` for alternate 2×1 returns `[["#ff0000","#0000ff"],["#0000ff","#ff0000"]]` for colours red/blue.
- [ ] **Step 2: Run** `nx test backend -- project-function project.service project.resolver` → FAIL.
- [ ] **Step 3: Implement**; add `RgbMatrix` to the pg enum (entity derives it from `ProjectFunctionType`), then generate the migration with the fixed name. Update `graphql-schema.spec.ts` expectations.
- [ ] **Step 4: Run** `nx test backend` → PASS; backend `tsc` clean; `nx lint backend` clean.
- [ ] **Step 5: Run** `nx run bruno:build` (needs backend on `BACKEND_PORT`; stop it afterwards).
- [ ] **Step 6: Commit** `feat(projects): store and preview rgb matrix functions`

### Task 3: Export / import

**Files:**

- Modify: `project-export.mapper.ts` (`PROJECT_EXPORT_SCHEMA_VERSION` 14 → 15, `ProjectExportFunction.rgbMatrix?`), `dto/import-projects.dto.ts` (`ImportProjectFunctionInput.rgbMatrix?: RgbMatrixPropertiesInput`), `project-import-export.service.ts:518` (pass both)
- Test: `project-export.mapper.spec.ts`, `project-import-export.service.spec.ts`

- [ ] **Step 1: Failing tests:** export of a matrix function contains `type: 'RgbMatrix'` and `rgbMatrix` equal to stored properties and no `sequence`; import of that JSON stores identical properties; a v14 bundle (sequences only) still imports.
- [ ] **Step 2: Run** `nx test backend -- project-export project-import-export` → FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `nx test backend --coverage` → PASS incl. thresholds; `nx run backend:erd` (enum change).
- [ ] **Step 5: Commit** `feat(projects): export and import rgb matrix functions`

**Stop: report delivery step A, wait for approval.**

## Delivery step B (playback) — Task 4

### Task 4: Expand matrix at start

**Files:**

- Create: `apps/backend/src/io/function-playback/rgb-matrix-expander.ts` + spec
- Modify: `function-playback.service.ts` (`start`), `function-playback.service.spec.ts`

**Interfaces:**

- Consumes: `rgbMatrixFrames`, `hexToRgb`; the patched-fixture query already used by `intensityChannels` (`PatchedFixture` type, extended with `publicId`).
- Produces: `expandRgbMatrix(matrix: RgbMatrixProperties, fixtures: readonly MatrixFixture[]): SequenceProperties`, `MatrixFixture = { publicId: string; startAddress: number; presets: ReadonlyMap<string, number> }` (preset → absolute DMX channel).

Each step: `fadeIn/hold/fadeOut` from the matrix; for each non-null cell with all three of `IntensityRed/Green/Blue`, write those three values and 255 to `IntensityMasterDimmer`/`IntensityDimmer` if present. `direction`, `runOrder`, `stopFadeOut` copied.

- [ ] **Step 1: Failing tests:** 2×1 alternate red/blue with fixtures at 1 (R1 G2 B3) and 10 (Dimmer 10, R11 G12 B13) → step 0 values `{1:255,2:0,3:0,10:255,11:0,12:0,13:255}`; cell with deleted fixture id → no values for it; fixture without blue preset → no values; service: starting a matrix function writes the expanded step to the universe (existing service spec harness).
- [ ] **Step 2: Run** `nx test backend -- function-playback rgb-matrix-expander` → FAIL.
- [ ] **Step 3: Implement**; `start` branches on `row.properties.type`.
- [ ] **Step 4: Run** `nx test backend --coverage` → PASS.
- [ ] **Step 5: Commit** `feat(function-playback): play rgb matrix functions`

**Stop: report delivery step B, wait for approval.**

## Delivery step C (frontend) — Tasks 5–6

### Task 5: Data mapping + function table

**Files:**

- Modify: frontend GraphQL documents holding the project function fragment (add `rgbMatrix { ... }`), add `rgb-matrix-preview.graphql`; run `nx run frontend:graphql-codegen`
- Create: `apps/frontend/src/app/[locale]/project/_components/rgb-matrix-mapping.ts` + spec
- Modify: `project-function-table.tsx` (+spec): "Add function" becomes a menu with "Sequence" / "RGB Matrix" (`/functions/new` and `/functions/new?type=rgbMatrix`); steps column shows matrix step count from `rgbMatrixPreview`-free local count only if trivial, else `—`; type column renders translated type.

**Interfaces:**

- Produces: `RgbMatrixDraft` (name + all `RgbMatrixProperties` fields), `newRgbMatrixDraft(): RgbMatrixDraft` (4×1, alternate horizontal/start/1/0, gradient rainbow/5/horizontal, colours `#ff0000`/`#0000ff`, fadeIn 0, hold 500, fadeOut 0, forward, loop), `functionToRgbMatrixDraft(fn)`, `draftToRgbMatrixInput(draft)`, `fillCellsInPatchOrder(draft, fixtures): RgbMatrixDraft`, `matrixFixtures(project)` (only fixtures with R, G and B presets, in start-address order).

- [ ] Steps: failing spec for each mapping function → implement → `nx test frontend` PASS → commit `feat(frontend): map rgb matrix functions`.

### Task 6: Editor page

**Files:**

- Create: `rgb-matrix-editor.tsx`, `rgb-matrix-editor-page.tsx` (+specs), `rgb-matrix-preview.tsx`
- Modify: `functions/new/page.tsx` and `functions/[functionPublicId]/page.tsx` (pick editor by `?type=` / existing `type`), `src/lang/en.json`, `src/lang/de.json`
- Test: component specs; `apps/frontend/e2e/rgb-matrix.e2e.spec.ts` (mocked GraphQL)

Editor: name; width/height `NumberInput`; cell grid of `Select` (fixtures from `matrixFixtures`, each usable once, unknown ids shown empty); "Fill in patch order" button; pattern `SegmentedControl`; per-pattern settings; two `ColorInput`s (alternate only); fade in/hold/fade out, direction, run order, stop fade-out (reuse the sequence editor's inputs where they are components); preview grid cycling `rgbMatrixPreview` result every `fadeIn+hold+fadeOut` ms (min 100 ms). Save via existing add/update mutations with `rgbMatrix`.

- [ ] Steps: failing component tests (grid edit, pattern switch keeps other settings, save payload) → implement → i18n extract + sync `de.json` + `nx run frontend:i18n-verify` → `nx run-many --targets typecheck,lint`, `nx test frontend --coverage`, `NODE_ENV=production nx e2e frontend` → commit `feat(frontend): edit rgb matrix functions`.

**Final:** Done-list from AGENTS.md (typecheck/lint/backend tsc, Prettier, coverage, Bruno, ERD, harness: add `RgbMatrix` to AGENTS.md function/playback notes, `Manual: not covered`).
