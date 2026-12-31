# DMX Lighting Control System

NestJS backend + Next.js frontend in Nx monorepo.

**Last harness review:** 2026-11-06

## Agent behavior

- **Think before coding:** State assumptions. If unclear or multi-interpretation, ask. Surface tradeoffs. Push back on overcomplication.
- **Simplicity first:** Minimum code that solves the ask. No speculative features, abstractions, or config. No impossible-scenario error handling. Prefer a small rewrite over a bloated patch.
- **Surgical changes:** Touch only what the task requires. No drive-by refactors. Do not reformat files you did not change. Match existing style. Mention unrelated dead code; don’t delete it. Remove only orphans your changes created.
- **Goal-driven execution:** Define verifiable success (tests/commands). For multi-step work, brief plan + verify steps; loop until verified.
- **Bias:** Caution over speed except truly trivial tasks.
- **Prettier:** Before finishing, run Prettier on **every file you created or changed** (`pnpm exec prettier --write <paths>`; config `prettier.config.ts`). List paths with `git diff --name-only` (and `git diff --cached --name-only` if staged).
- **Stop servers you start:** If you start `nx serve backend` or `nx dev frontend` / `nx start frontend` (or equivalent `next`/`node` processes on their ports), stop them when the task is done. Do not leave them running. Leave Postgres (`infra:db-start`) alone unless you started it outside `nx serve backend` and the user asked you to stop it.
- **Specs and plans:** Superpowers specs and plans stay local in `docs/superpowers/` (git-ignored). Never commit them, also not with `git add -f`, even if a skill says to.
- **Drizzle migrations:** Never generate with drizzle-kit’s random folder names (e.g. `rapid_beast`). Always ask the user for a new snake_case name first, then run `nx run backend:drizzle-generate -- --name <name>`.

## Commands

| Command                                            | Description                                                                                                             |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `nx serve backend`                                 | Backend dev server (also runs `infra:db-start`)                                                                         |
| `nx run infra:db-start`                            | Start local Postgres (Docker)                                                                                           |
| `nx run infra:db-stop`                             | Stop local Postgres                                                                                                     |
| `nx run infra:db-reset`                            | Reset local Postgres (removes volumes)                                                                                  |
| `nx run infra:db-logs`                             | Tail local Postgres logs                                                                                                |
| `nx dev frontend` / `nx start frontend`            | Frontend Next.js Turbopack-dev (port 3001) / prod start                                                                 |
| `nx build backend` / `nx build frontend`           | Production build                                                                                                        |
| `nx typecheck backend` / `nx typecheck frontend`   | Type check                                                                                                              |
| `nx lint backend` / `nx lint frontend`             | Lint                                                                                                                    |
| `nx test backend`                                  | Backend unit/integration + e2e tests                                                                                    |
| `nx test backend --coverage`                       | Backend coverage under `coverage/apps/backend`                                                                          |
| `nx test frontend`                                 | Frontend Vitest unit/component tests                                                                                    |
| `nx test frontend --coverage`                      | Frontend coverage under `coverage/apps/frontend`                                                                        |
| `nx e2e frontend`                                  | Playwright e2e (mocked GraphQL, no backend)                                                                             |
| `nx run frontend:manual-screenshots`               | Regenerate the user manual screenshots (mocked GraphQL and `/dmx`; needs port 3001 free or a running `nx dev frontend`) |
| `nx run backend:drizzle-generate -- --name <name>` | Generate a migration (required snake_case `--name`; never omit it)                                                      |
| `nx run backend:erd`                               | Write Mermaid ER diagram to `apps/backend/docs/database-schema.md`                                                      |
| `nx run backend:dmx-sniffer`                       | DMX USB sniffer CLI (Linux-only)                                                                                        |
| `nx run bruno:build`                               | Rebuild Bruno API collection (needs backend on `BACKEND_PORT`)                                                          |
| `nx test bruno`                                    | Bruno collection generator unit tests                                                                                   |
| `nx run backend:drizzle-migrate`                   | Run migrations                                                                                                          |
| `nx run backend:drizzle-studio`                    | Open Drizzle Studio                                                                                                     |
| `nx run frontend:graphql-codegen`                  | Generate GraphQL types (needs a reachable schema URL)                                                                   |
| `nx run frontend:i18n-extract`                     | Extract keys into `src/lang/en.json` only                                                                               |
| `nx run frontend:i18n-verify`                      | Verify translation files are in sync                                                                                    |

**Package manager:** `pnpm` (used for `pnpm install` and other pnpm tasks). **Versions:** exact Node and pnpm pins are in root `package.json` (`engines`; `packageManager` and `devEngines`, bump both when upgrading).
**Nx:** invoked directly as `nx <target> <project>` (e.g. `nx typecheck frontend`) — do **not** prefix with `pnpm`.
**Env (`.env.example`):** `NODE_ENV` (not in typed `Config`; GraphQL stack-trace stripping and Rspack asset-copy mode), `BACKEND_PORT` (required; HTTP; GraphQL at `/graphql`; live DMX WebSocket at `/dmx`), `LOG_LEVEL` (optional, default `log`; minimum Nest log level: `verbose`, `debug`, `log`, `warn`, `error`, `fatal`; applies to server and CLI), `DMX_SERIAL_DRAIN` (optional, default `true`; `true`/`false`: each DMX frame drains (`port.drain()`) before the next BREAK, `false` only for comparison), `DMX_FRAME_RATE_LOG` (optional, default `false`; `true`/`false`: the per-port DMX frame rate log line), `POSTGRES_HOST`, `POSTGRES_PORT`, `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`. No env var selects I/O devices: DMX outputs and MIDI controllers are configured per project (see IO layer). Optional `FIXTURE_ASSETS_ROOT` overrides the fixture-asset disk root (used in tests; not in `.env.example`). Frontend: `apps/frontend/.env.example` has `NEXT_PUBLIC_GRAPHQL_API_URL` (the DMX socket URL is derived: HTTP GraphQL origin → `ws`/`wss` + `/dmx`). Nest `ConfigModule` loads workspace-root `.env`. Drizzle-kit targets run with cwd `apps/backend` and `dotenv/config` (so `apps/backend/.env` or already-exported vars). Infra compose uses `--env-file ../.env`. Tests override `POSTGRES_*` via Testcontainers in `apps/backend/vitest.setup.ts` (keep its image tag in sync with `infra/docker-compose.yml`).

## Done means

1. Typecheck and lint pass with zero errors `nx run-many --targets typecheck,lint`.
2. Prettier has been run on all created/changed files (see Agent behavior).
3. Relevant tests run with coverage and pass, including the coverage thresholds in `vitest.base.ts` (show output) `nx run-many --targets test --coverage`.
4. When changing GraphQL resolvers or DTOs, run `nx test backend` (includes `graphql-schema.spec.ts`) and rebuild Bruno requests `nx run bruno:build`.
5. When database schema has changed (entities, relations) regenerate ER diagram `nx run backend:erd`.
6. **Harness health-check** (required when change set matches the triggers below — report `Harness: up to date` or `Harness: updated`).
7. **Manual check** (every change set, frontend **and** backend): decide whether it affects `docs/manual/` text or screenshots (see User manual) and report `Manual: up to date`, `Manual: updated` (what changed, incl. `screenshots regenerated`) or `Manual: not covered` (user-visible feature with no page yet).
8. Conventional commit message ready when asked to commit.
9. Servers you started are stopped (see Agent behavior).

## Conventions

- Clean architecture, domain-driven design, feature-based modules (resolver/service/repository/DTO/entity colocated)
- Repository pattern with `@InjectDb()` custom decorator + `DRIZZLE_DB_PROVIDER` token; global `DrizzleDbModule.forRoot` exports the DB
- NestJS `ConfigModule.forRoot` loads `loadConfig()` → typed `Config`
- Path aliases: backend `@/*` → `apps/backend/src/*`; frontend `@/*` → `apps/frontend/src/*`
- `pnpm` (not npm/yarn), `nx` (not lerna/turborepo), Fastify (not Express), Drizzle (not Prisma/TypeORM)

## Harness health-check

Harness maintenance is part of **done**, not optional docs.

**Triggers** (run the health-check when the change set includes any of these):

- New or renamed apps, packages, or Nx targets
- New or changed path aliases, module patterns, or stack versions
- New commands, env vars, or architecture boundaries

**If stale:** update **`AGENTS.md` in the same change set**. Keep `CLAUDE.md` thin — edit it only if its overlay text is wrong.

**If accurate:** no harness edit.

**Report in the final response:** `Harness: up to date` or `Harness: updated` (one line + what changed). Skipping the check when it was required is incomplete work.

**Rules:** never invent features into `AGENTS.md` — only document what exists in code. Prefer short diffs; do not turn this file into a second README.

## Architecture

### Backend (`apps/backend/src/`)

- NestJS + Apollo GraphQL on Fastify (`autoSchemaFile: true`)
- Domain modules: `FixturesModule`, `MidiMappingsModule` (global MIDI controller mapping catalog: `midi_mappings` + `midi_mapping_entries` with address, control type, optional LED feedback jsonb and LED type `Rgb`/`Single`; `midi_mappings.led_palettes` jsonb holds named behaviors/colors per LED type for the editors, stored feedback stays numeric; `exportMidiMappings` / `importMidiMappings` JSON round-trip via `MidiMappingImportExportService`, upsert by publicId or name, entries replaced with their publicIds kept), `ProjectsModule` (`ProjectsModule` imports `FixturesModule` for `project_fixtures` patch instances), `ShowsModule` (imports `ProjectsModule`; `shows` with jsonb `lightTracks` of function clips and jsonb `cues` (named timeline markers; the editor and the console's show sheet jump to them via `showPlay { fromMs }`, playback ignores them) + `show_audio_clips` rows with `beatsMs`/`peaks`; REST multipart `POST /shows/:publicId/audio` and `DELETE /shows/:publicId/audio/:clipPublicId`, decoded PCM at `<assets root>/shows/<show>/<clip>.pcm`, git-ignored under `src/assets/shows/`; deleting a function strips its clips, deleting a show unsets console show controls; `stopRunningFunctions` stops every running function when the show starts, not on resume or a jump; `endFunctionPublicIds` start when it plays out or `show.stop` arrives (not on a jump, show switch, delete or project switch), before its own functions stop; `startFunctionPublicIds` start on the same occasions as `stopRunningFunctions`, which spares them, run below every clip and keep running after the show; project export schema v19 carries shows and RGB matrix functions, and an import with `shows` replaces the project's shows and emits `shows.removed` so `ShowAudioService` deletes their audio folders). `ProjectBundleModule` (`project-bundle/`, `yazl`/`yauzl`): REST `GET /projects/export.zip` (`projects.json` + `shows/<show>/<clip>.pcm`, stored uncompressed) and multipart `POST /projects/import.zip` (5 GB cap; entries allowlisted and size-capped before extraction, staged under `<assets root>/shows/.import-<uuid>`, PCM moved in only after the DB import commits); this is the only project import/export (no GraphQL `exportProjects`/`importProjects`; `ImportProjectsInput` is plain class-validator for `projects.json`, enum values as stored, e.g. `forward`), and it refreshes the active project after the import; e2e tests use `testhelpers/project-bundle.ts`. `AppModule` IO imports: `DmxModule`, `MidiModule`, `IoBridgeModule`, `IoDevicesModule` (imports `SoundInputModule`, `AudioOutputModule`), `FunctionPlaybackModule`, `VirtualConsolePlaybackModule`, `ShowPlaybackModule`. Live DMX output is `SerialSendService` (one shared 513-byte frame sent to every open FTDI UART via `DmxSerialPort` at ~30 Hz; with `DMX_FRAME_RATE_LOG` logs fps, max BREAK-to-write delay and late frames per port every 2 s); it is provided and exported by `DmxModule` (no `SerialModule`). `MidiService` (exported by `MidiModule`) opens one input/output pair per device by port name. `SoundInputService` (`io/sound-input/`, `audify` = RtAudio; PulseAudio/PipeWire API on Linux when it lists inputs, else the platform default) captures the single project sound input by device name, mono or stereo, and emits per-channel peaks `soundInput.level` plus `soundInput.spectrum` and, unthrottled per FFT window, `soundInput.beat { level }` (`BeatDetector`: spectral-flux onsets in 40–150 Hz; FFT and band parameters are constants in `io/sound-input/spectrum.ts`, no DSP dependency: `SpectrumAnalyser`, `spectrumBands`, `volumeLevel`, `smoothLevel`). The frontend repeats the band range in `audioBandRangeHz` (`virtual-console-document.ts`) for the bar labels; change both together.
- Domain pattern: Resolver → Service → Repository; DTO mapping via `plainToInstance()` in domain resolvers (inject services, not DB directly). Import/export is Resolver → `FixtureImportExportService` / `MidiMappingImportExportService`; projects go `ProjectBundleController` (REST zip) → `ProjectImportExportService` (`InjectDb()` + repositories + transactions). IO resolvers may emit events or call services without repositories.
- Tests: Vitest unit/integration (`src/**/*.spec.ts`); e2e in `src/e2e-tests/` (GraphQL, REST fixture assets, DMX/MIDI IO); Testcontainers PostgreSQL in `apps/backend/vitest.setup.ts` (project root, not `src/`)
- ORM repositories extend `BaseRepository` (`apps/backend/src/db/base.repository.ts`) for shared `publicId` CRUD; pass `relationalFind` for nested `with` graphs, add domain-specific methods as needed
- Events: `AppEventEmitter` extends `TypedEventEmitter<AppEvents>` wrapping `EventEmitter2`; `AppEvents = DmxEvents & MidiEvents & FunctionEvents & ProjectEvents & VirtualConsoleEvents & MidiMappingEvents & SoundInputEvents & ShowEvents` (`events/types/app-events.ts`); IO modules import `EventsModule`. `AppModule` also provides `AppEventEmitter` and imports `EventEmitterModule.forRoot()`.
- CLI command via `nest-commander`: `dmx-sniffer` (Linux-only)
- Static files: Fastify serves `apps/backend/src/assets` at `/assets/` when that directory exists (`nx serve`), otherwise Rspack-copied `dist/.../assets`. 3D models live under `apps/backend/src/assets/3d/` (e.g. `room.gltf`, `light_stand.glb`). Fixture catalog assets live under `apps/backend/src/assets/fixtures/$VENDOR/$FIXTURE_NAME` with generic defaults in `_defaults/` (`model.glb`, `picture.webp`, `picture-2d.svg`).
- Fixture asset uploads: REST multipart `POST/DELETE /fixtures/:publicId/assets/:kind` (`picture` \| `picture2d` \| `model3d`); GraphQL stores relative `/assets/...` paths and dimensions (`weight` kg, `width`/`length`/`height` in meters).
- Blender sources (`blender/`) are the authoring files; runtime GLB/GLTF under `apps/backend/src/assets/` is what the app serves. After editing a `.blend`, re-export the matching runtime file (do not leave the GLB stale). Source → runtime mapping: `blender/README.md`. Fixture models must face **+X**: the beam / throw axis and the front (lenses) point along world +X in Blender (identity in the app; do not compensate with loader rotations). Each fixture GLB includes a `BeamOrigin` empty at the LED-cluster center on the lens face. The room placement pivot stays the group origin; the loader offsets only the beam to that empty and opens the near cap to the lens-cluster radius. Export with the Blender MCP (`uvx blender-mcp`, configured in Claude Code user scope, not in the repo): open the source `.blend` if needed (`bpy.ops.wm.open_mainfile`), then `bpy.ops.export_scene.gltf(filepath=<runtime glb>, export_format='GLB', use_visible=True, export_cameras=False, export_lights=False, export_apply=True)`.
- Show audio and playback: `io/audio-file/decode-audio.ts` decodes uploads with `@audio/decode` (streamed, rejects < 8 or > 192 kHz and clips over 1 h), resamples to 48 kHz stereo s16le and finds beats with the live `SpectrumAnalyser` one `FFT_HOP` at a time; `io/audio-output/` (`AudioOutputService`, RtAudio output pulling one 1024-frame buffer per played buffer from `setSource`, 32 queued (~680 ms) to outlast event-loop blocks such as `GetProject` of a large project, replaced at once by `setSource`; `io/rt-audio.ts` shares `createRtAudio` with sound input); `io/show-playback/` (`ShowPlaybackService`, one show at a time, events `show.play { fromMs? }`/`show.pause`/`show.stop`/`show.abort { takeOver, sourceId }` (stop without end functions, for the console's `stopAll` button)/`show.state`; clock = frames pulled minus the queue, wall clock without an output; emits `function.start { stepped, beats }` (beats already taken when seeking into a clip) / `function.step` / `function.stop` only for functions it claimed, never for ones already running; overlapping clips of one function share its runner; deleting the show (`show.deleted`, `shows.removed`) or switching the active project stops it; solo and mute of light tracks (`show.track` → `show.tracks`) live only in memory, apply on the next tick, mute wins, and a project switch clears them; `show.pause` emits `function.pause` for its functions and stop fades, which freezes their output while they still count as running, and play emits `function.resume`, which shifts their timing instead of restarting them).
- IO layer: `io/dmx/` (GraphQL `setChannelValues` plus Fastify WebSocket `/dmx` for the live 512-channel universe; client messages `set`, `functionStart`, `functionStop`, `controlValue` (virtual console input; flash buttons a client holds are released when it disconnects), `showPlay { showPublicId (UUID), fromMs? }`, `showPause`, `showStop`, `showTrack { trackId, solo, muted }`; server broadcasts `functionState`, `showState`, `showTracks { solo, muted }` (light track ids, also on connect), `controlState` (all console control values, also on connect), raw `midiInput` for MIDI learn in the mapping editor and `soundLevel` (sound input peaks for the meter), `tapTempo { bpm }` (held global tap tempo, also on connect)), `io/function-playback/` (sequence playback layers merged per channel in `DmxUniverseService`: `Intensity*` presets and unpatched channels HTP, other channels of the active project's patch LTP (`ltpChannelsOf`, loaded on `project.virtualConsoleUpdated`): manual value > 0 wins, else the newest-started layer, else a `resting` manual value (a slider at its `lowerLimit` > 0), else the value a cleared layer left held; held values are released when `show.state` turns `stopped` (a cue jump does not report stopped) and on a project switch; `function.deleted` does not hold; an `RgbMatrix` is expanded at start against the current patch into sequence steps (`rgb-matrix-expander.ts`: only the R/G/B presets per cell; dimmer and shutter stay manual); a sequence's optional `stopFadeOut` ms fades it out after `function.stop` (and after a single shot ends): channels whose preset is `Intensity*` (from the project fixtures, loaded at start) fade to 0, others hold and stay held after the fade, the function counts as stopped at once; `function.deleted` stops hard; `function.start { background: true }` ranks a function below all others whatever its load time (show start functions); `function.start { stepped: true }` arms a sequence dark and each `function.step` plays its next step once, with optional `timing` ms replacing that step's own; a free-running runner ignores steps; `function.tap { timing?, gapMs? }` hits every runner: stepped ones take one step, free-running ones jump to their next step now; a known gap is held and keeps stepping them, also ones started later, until `function.tapCleared`; a tap within half a gap after an automatic step only re-times the beat; one-step sequences keep their own timing unless the tempo has `timing`; a gap not measured by this tap carries `held` and does not time show clips or beat-driven functions; functions started with `ownTempo` (show clips) free-run again once the tap is 1.5 gaps overdue), `io/virtual-console-playback/` (plays the active project's saved console: `virtualConsole.input` → button/slider values, `dmx.manualValues` with HTP held levels, function start/stop; a button binds `functionPublicIds`: a toggle starts only the idle ones, stops the ones it started (all when others started them all) and is on while one it started runs or all run, reported as 255 in `virtualConsole.state` because only this service knows the starter; `virtualConsole.midiInput` (entry id + 0-127 + sending device serial) → bound controls, filtered by the control's optional `midiDeviceSerials` (empty: every device using the mapping; LED feedback uses the same scope); reloads on `project.virtualConsoleUpdated`; emits `virtualConsole.state` and per-entry LED `virtualConsole.feedback` off/on/monitor; `audioTriggers` controls (volume bar + 1–16 bands, each bar `none`/`channels`/`function` with min/max thresholds in %) are toggles that start disabled, optionally stop every running function when switched on (`stopRunningFunctions`, other audio triggers go off too) and start `functionPublicIds` when the user switches them off (without an owner; neither while a show is loaded), follow `soundInput.spectrum` via `audio-triggers.ts` (threshold → DMX, HTP through `VirtualConsoleOutput.applyLevel`; function start/stop with hysteresis), plus an optional `beatBar` (function + min threshold + optional `timing` in % of the beat gap, not in `audioBars`) that holds its function stepped and sends `function.step` on each `soundInput.beat`, timed from `beat-tempo.ts` (median of the last 4 gaps; timing edits do not re-arm); emit `virtualConsole.audioLevels` → WS `audioLevels` (bar levels, then the beat pulse last, plus `bpm` per control while a beat came within 2 s); a frame with `solo` keeps one button on: switching one on starts its functions, then switches the other buttons of its nearest solo frame off (function playback bridges the load, so no dark gap); `globalTap` controls (flash-style, value 255 while held) share one `BeatTempo` and emit `function.tap` on each press with optional `tapTiming` in % of the tap gap; the gap (at least 200 ms) is held in memory and shown as BPM (`virtualConsole.tapTempo { bpm }`, null without one) until a tap is held for 1 s, the project switches or the last tap control is deleted; `globalFade` controls map position 0–100 through `globalFadeMs` (0 off, else 25 ms to the control's `fadeMaxMs` logarithmic, one of 1/2/5/10/30 s, default 5 s; the frontend repeats it in `virtual-console-document.ts`, change both) and emit `function.fadeTime { ms }`: function playback crossfades every step without tempo timing over it (`fadeIn` = ms, hold = rest of the step's own length, no fade out; never shortens a step), and channel-bound flash buttons fade press and release over it; `masterDimmer` controls (0–100, open at 100 after a load, `masterMode`) scale patched `Intensity*` channels only: a `grandmaster` the merged output (`dmx.grandMaster { level }` → `DmxUniverseService.setGrandMaster`), a `submaster` what the controls of its own frame or page put out, nested frames included (`master-dimmer.ts`): channel levels in `VirtualConsoleOutput`, functions through `function.start { sourceId }`, `function.source` and `function.sourceLevels`, which scale the function's universe layer; masters multiply, shows play without a source and ignore submasters; a `blackout` button toggles one in-memory flag shared by all blackout buttons, which sends `dmx.grandMaster` 0 while on; stop-all does not end it, a project switch or deleting the last blackout button does), `io/midi/`, `io/serial/`, `io/io-bridge/` (MIDI bytes of each connected project device → its assigned mapping's entry → `virtualConsole.midiInput`; `virtualConsole.feedback` → LED Note-On `0x90|behavior, note, color` per Note entry, only on change, all again on `midi.outputOpened`; mappings cached until `midiMapping.changed`), `io/devices/` (USB device discovery + per-project connection)
- Project I/O devices: `projects.io_devices` (jsonb) stores identity only (`kind` `DmxSerial`/`Midi`/`SoundInput`/`AudioOutput`, `name`, `manufacturer`, `serial`, `vendorId`, `productId`, `usbLocation` as tie-breaker for identical devices) plus the user-editable `customName` (ignored by matching), never OS paths/port indexes; sound inputs are name-only with `audioChannels` 1/2, at most one per project (`AtMostOneSoundInput`); audio outputs are name-only, at most one (`AtMostOneAudioOutput`). GraphQL `activateProject(publicId)` marks the loaded project (in memory in `ProjectService`); it emits `project.ioDevicesActivated` (also on device update, delete, import). `IoDeviceManagerService` matches configured vs. discovered devices (`match-io-devices.ts`, two-pass), opens/closes serial and MIDI handles, re-polls (`IO_DEVICE_POLL_INTERVAL_MS`) while devices are configured, and serves `ioDevices` (status `Connected`/`Missing`/`Ambiguous`). `availableIoDevices` lists plugged-in devices (sound inputs with `maxInputChannels`). Identity lookup: serial via `SerialPort.list()` (+ Linux sysfs location); MIDI via Linux sysfs (ALSA client → card), macOS `ioreg`, Windows `Get-PnpDevice` (`io/devices/midi-identity/`, `execFile` with fixed args). APC mini mk2 `serial` is the per-unit number from a MIDI Device Inquiry (`MidiService.probe`, `apc-mini-mk2.ts`, cached per port), because its USB serial is the same on every unit; without a reply the USB serial stays. The frontend project layout calls `activateProject` each time the DMX WebSocket opens (mount and reconnect, not while it is closed); the `io` project tab edits the list.

### Domain modules (`fixtures/`, `midi-mappings/`, `projects/`)

- Flat per-domain files (`*.module.ts`, `*.resolver.ts`, `*.service.ts`, `*.exceptions.ts` extending `BaseDomainError`, import/export service + mapper + validator) plus `dto/` (`@ObjectType()`/`@InputType()` with class-validator), `entities/` (Drizzle tables, default export, `index.ts` barrel), `repositories/` (extend `BaseRepository`, `InjectDb()`).

### Frontend (`apps/frontend/`)

- Next.js 16 App Router, locale-based routing (`src/app/[locale]/`); locale proxy via `src/proxy.ts` + `next-i18n-router` (default locale: `de`, `prefixDefault: true`). There is no `middleware.ts`.
- Mantine v9 (primary styling); CSS modules used sparingly; Phosphor Icons (`weight="duotone"` common, `"fill"` for some actions)
- Apollo Client v4; GraphQL codegen from `src/**/*.graphql` against remote schema (`NEXT_PUBLIC_GRAPHQL_API_URL`); types written to `src/shared/types/graphql/`
- `'use client'` on client boundary components (pages, wrappers); functional components only; `AppShell` layout (header + navbar); prop types named `*Props` or `*Properties`
- Apollo Client setup: `src/lib/graphql/graphql-client.ts` + `src/lib/graphql/apollo-wrapper.tsx`
- Show manager tab: `project/_components/show-manager/` (`show-document.ts` draft helpers, `show-timeline.tsx` pointer-drag clips with beat snapping, `show-transport.tsx` driven by `showPlayback` in `dmx-store.ts`); the virtual console `show` control (`virtual-console-controls/show-control.tsx`, `showPublicId` per control) is a toggle button (`controlValue`, play/stop in the backend); the transport is reused by `virtual-console-show-sheet.tsx`, docked below the play-mode console while any show plays or is paused.

### Database (`apps/backend/src/db/`)

- Schema barrel: `schema.ts` re-exports domain tables (`@/fixtures/entities`, `@/midi-mappings/entities`, `@/projects/entities`). Relations: `relations.ts` (`defineRelations()`). Helpers: `columns.helpers.ts` (`pk`, `timestamps`).
- Entities live in domain `entities/` files: `d.snakeCase.table('name', { ...pk, ...timestamps, fields })`
- Repositories: one per entity/group, use `InferSelectModel`/`InferInsertModel`
- Migrations: `src/db/migrations/` (naming rule: see Agent behavior)
- Query logging: `DrizzleLogWriter` wrapping NestJS `Logger` (exists but currently disabled in `apps/backend/src/db/drizzle-db/drizzle-db.module.ts`)

## Coding Conventions

Rules live in `tsconfig.base.json`, `eslint.config.ts`, `prettier.config.ts`. Traps: `noUncheckedIndexedAccess` (indexed reads are `T | undefined`), `noUnusedParameters` (prefix `_`), `exactOptionalPropertyTypes: false`; ESLint requires explicit member accessibility, member ordering, exhaustive switches, no shadowing.

### NestJS / GraphQL

- `@Type()` for nested DTO transformation; `class-validator` on InputTypes
- Descriptions on all GraphQL fields/resolvers; UUIDs via `GraphQLUUID`

### Drizzle ORM

- `project_fixtures` links a project to catalog fixture + channel mode + DMX start address; `project_functions` stores project-scoped functions (type `Sequence` or `RgbMatrix`, jsonb `properties` discriminated by `type`; an `RgbMatrix` holds a grid of fixture cells plus `alternate`/`gradient` pattern settings, patterns in `projects/rgb-matrix/`, GraphQL `rgbMatrixPreview` renders its steps for the editor); MIDI devices in `projects.io_devices` optionally carry `midiMappingPublicId` (no FK: `MidiMappingInUseException` blocks deleting an assigned mapping; import drops unknown ids). Export schema versions: `PROJECT_EXPORT_SCHEMA_VERSION`, `MIDI_MAPPING_EXPORT_SCHEMA_VERSION`

## Important Notes

- Frontend: Vitest colocated `*.spec.ts` / `*.spec.tsx`; Playwright e2e in `apps/frontend/e2e/*.e2e.spec.ts` (mocked GraphQL). Install Chromium once with `pnpm exec playwright install chromium`.
- Frontend e2e: run `NODE_ENV=production nx e2e frontend` with port 3001 free, or `pnpm exec playwright test` in `apps/frontend` against a running `nx dev frontend`. Nx loads root `.env`, a non-production `NODE_ENV` breaks `next build` (`/_global-error` prerender `useContext` null), and the target's `start` dependency fails with EADDRINUSE when 3001 is taken.
- Frontend unit tests get an inert `WebSocket` from `apps/frontend/vitest.setup.ts`, so they never reach a running backend.
- Backend global pipes and CORS (allowed methods `GET`, `HEAD`, `POST`, `DELETE`) belong in `registerGlobals` (`app-globals.ts`), shared by `main.ts` and the e2e app (`testhelpers/e2e-app.ts`), so e2e tests see the same validation as production.
- `REVIEW` comments mark incomplete implementations (ValidationPipe `disableErrorMessages` in `app-globals.ts`)
- `dmx-sniffer` is Linux-only (`/dev/usbmon`). Serial, MIDI and sound input also have macOS/Windows code paths; sound input has been hardware-tested on macOS, not yet on Windows.
- Production hides stack traces from GraphQL errors
- `BaseDomainError` → `GlobalGqlExceptionFilter` maps to GraphQL errors with `code` + `http.status` extension

## Internationalization (i18n)

- Translations live in `apps/frontend/src/lang/{en,de}.json`; keys are referenced via `t({ id, defaultMessage })` from `react-intl` (see `useTranslation()`).
- **When you change, add, or remove any i18n string, you MUST keep all language files in sync** — add/update/remove the key in every locale file (`en.json`, `de.json`, …). Use the `defaultMessage` as the English (`en.json`) value.
- Keep keys sorted alphabetically within each language file.
- After editing translations, run `nx run frontend:i18n-extract` (writes `en.json` only), sync the same keys in `de.json`, then `nx run frontend:i18n-verify` to confirm no missing or extra keys remain.

## User manual

- End-user docs live in `docs/manual/{en,de}/`, one page per feature at the same relative path in each language (e.g. `virtual-console/audio-trigger.md`).
- **Update the affected pages in the same change set** when behavior, defaults, limits or UI labels described there change. This includes backend logic (e.g. beat detection, timing, thresholds, playback rules), not only UI. Pages repeat values from code (e.g. the audio frequency range and band table), so search them for the old value or label. Purely internal changes need no edit.
- **Keep `en` and `de` in sync:** same headings, tables and table of contents; change both or neither. UI labels must match `apps/frontend/src/lang/{en,de}.json` exactly.
- **Screenshots** live in `images/` next to each page (one set per language, dark mode) and come from `apps/frontend/e2e/manual/*.screenshots.ts`.
  - `imagePath(locale, name, section)` writes into `docs/manual/<locale>/<section>/images` (default `virtual-console`; also `show-manager`, `functions`, `projects`, `catalog`). `docs/manual/<locale>/README.md` is the index: add a line there for every new page.
  - Regenerate with `nx run frontend:manual-screenshots` in the same change set when a pictured component, its layout, styling, i18n label or default value changes, or when a backend change alters what it shows (e.g. new GraphQL fields, WS message content). Then look at each changed image before reporting.
  - Keep the demo data in the screenshot spec in step with the GraphQL fragments and WS messages; a failing screenshot run means the spec or the UI changed and must be fixed, not skipped.
  - A new user-visible UI on a documented page gets a shot in the spec, not a hand-made image.
- Document only what exists in code. Do not write pages for undocumented features unasked; report `Manual: not covered` instead.

## Lessons

Format: `- **Topic:** imperative rule. Why: cause. (YYYY-MM)`. Max 10; promote durable ones into their section.

None currently.
