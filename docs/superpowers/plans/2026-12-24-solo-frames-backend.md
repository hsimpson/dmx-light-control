# Solo Frames, Step 1 (Backend) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A frame saved with `solo: true` allows one active button at a time.

**Architecture:** `solo` is an optional field of the stored console document. `VirtualConsolePlaybackService` derives the
button groups on reload and switches the others off after a button was switched on, for every input source.

**Tech Stack:** NestJS, GraphQL (code first), Vitest

**Spec:** `docs/superpowers/specs/2026-12-24-solo-frames-design.md`

## Global Constraints

- Branch `feat/virtual-console-solo-frames` from `main`; commits signed (`git commit -S`), Conventional Commits.
- Do not touch the uncommitted `apps/frontend/next-env.d.ts` and `Problems.md`; stage files by path.
- No migration, no change to `VIRTUAL_CONSOLE_SCHEMA_VERSION` (1) or `PROJECT_EXPORT_SCHEMA_VERSION` (18).
- No `any`, no casts, no lint suppressions; cyclomatic complexity at most 5 per new function.
- The checkbox, texts and manual are step 2, with their own plan and approval.

## Review Focus

1. Two pads pressed quickly, before the first function has loaded: only the second runs.
2. The new button shares a function with the old one: it keeps running and the new button can stop it.
3. A flash button is held while another button is pressed: its light goes off at once, its later release changes nothing.
4. The other button only looks pressed because a show started its function: the function stops.
5. A press that switches the active button off must not touch the others.

---

### Task 1: The `solo` field

**Files:**

- Modify: `apps/backend/src/projects/virtual-console.ts` (`VirtualConsoleControl`)
- Modify: `apps/backend/src/projects/dto/virtual-console.dto.ts` (`VirtualConsoleControlDto`, `VirtualConsoleControlInput`)
- Modify: `apps/backend/src/projects/virtual-console.validation.ts` (called from `assertControl`)
- Test: `apps/backend/src/projects/virtual-console.validation.spec.ts`
- Test: `apps/backend/src/e2e-tests/projects/virtual-console-playback.e2e.spec.ts`

**Interfaces:**

- Produces: `VirtualConsoleControl.solo?: boolean | null`; GraphQL `solo: Boolean` (nullable), described as
  "Whether only one button of this frame can be on at a time".

- [ ] **Step 1: Write the failing tests**
  - Validation: `accepts solo on a frame`; `rejects solo on a button`, expecting
    `Control type button cannot be solo.`; `accepts a null solo on a button` (clients send back what they read).
  - E2e: `GIVEN a solo frame WHEN saved, exported and re-imported THEN it stays solo`, following the "MIDI device scope"
    round-trip test in the same file.
- [ ] **Step 2: Run** `nx test backend`. Expected: the new tests fail, all others pass.
- [ ] **Step 3: Add the field** to the type, both DTO classes (`@IsOptional() @IsBoolean()` on the input) and
      `assertSoloAllowed(control: VirtualConsoleControl): void`, which throws `InvalidVirtualConsoleException` for a truthy
      `solo` on any type but `frame`.
- [ ] **Step 4: Run** `nx test backend`. Expected: PASS.
- [ ] **Step 5: Rebuild Bruno** with `nx run bruno:build` against a backend running this branch; review that the diff only
      adds `solo`.
- [ ] **Step 6: Commit** `feat(virtual-console): add a solo setting to frames`

### Task 2: One active button per solo frame

**Files:**

- Modify: `apps/backend/src/io/virtual-console-playback/virtual-console-playback.service.ts`
- Test: `apps/backend/src/io/virtual-console-playback/virtual-console-playback.service.spec.ts`
- Test: `apps/backend/src/e2e-tests/projects/virtual-console-playback.e2e.spec.ts`

**Interfaces:**

- Consumes: `VirtualConsoleControl.solo` from Task 1.
- Produces: no public API; behaviour of `virtualConsole.input` and `virtualConsole.midiInput`.

- [ ] **Step 1: Write the failing unit tests** in `describe('solo frame')`, with toggle buttons `a` (function A) and `b`
      (function B) in a solo frame. `functions` is the recorded event list of `build()`.

  | Test (GIVEN / WHEN / THEN)                                                               | Assertion                                               |
  | ---------------------------------------------------------------------------------------- | ------------------------------------------------------- |
  | a is on / b pressed / a stops after b started                                            | `['start A', 'start B', 'stop A']`                      |
  | a is on / b pressed by MIDI / same                                                       | same list                                               |
  | a still loading (no `function.state` yet) / b pressed / a's start is cancelled           | list ends `'start B', 'stop A'`                         |
  | a and b on (started before solo) / a pressed / only a stops                              | list ends `'stop A'`, no `'stop B'`                     |
  | b has functions A and B, a is on / b pressed, then b again                               | first press adds only `'start B'`; second stops A and B |
  | flash a held / b pressed, a released / a stops at the press, b stays on                  | no `'stop B'`                                           |
  | A runs, started elsewhere / b pressed / A stops                                          | contains `'stop A'`                                     |
  | A runs only as one of a's two functions, started elsewhere / b pressed / A keeps running | no `'stop A'`                                           |
  | channel toggle on / function button pressed / channel is 0 and its state 0               | last DMX value 0                                        |
  | flash button with channels held, fade time set / b pressed / it fades to 0               | with fake timers, as the fade tests do                  |
  | button in a plain frame inside the solo frame / pressed / the outer button stops         | contains `'stop A'`                                     |
  | button in a nested solo frame / pressed / the outer button stays on                      | no `'stop A'`                                           |
  | slider moved in the solo frame / a stays on                                              | no `'stop A'`                                           |
  | plain frame / b pressed / a stays on                                                     | no `'stop A'`                                           |

- [ ] **Step 2: Write the failing e2e test** `GIVEN a solo frame WHEN its second button is pressed THEN only the second
function really runs`, following "button with several functions".
- [ ] **Step 3: Run** `nx test backend`. Expected: the solo tests fail; the last two table rows pass already.
- [ ] **Step 4: Implement**
  - `soloGroups(controls: readonly VirtualConsoleControl[], group?: VirtualConsoleControl[]): Map<string, VirtualConsoleControl[]>`,
    a module function next to `flattenPlayable`: maps each button ID to all buttons of its nearest solo frame. Fill a
    `private soloButtons` map in `reload`.
  - The button branch of `applyInput` moves into `pressButton(control, pressed): void`. It decides _before_ applying the
    press whether it switches on: `pressed && (control.buttonMode !== 'toggle' || this.ledState(control) === 'off')`.
    After applying it, and only then, it calls `switchOffOthers(control)`. This order lets function playback keep the old
    output until the new function has loaded.
  - `switchOffOthers(control)`, for each other button of the group, with `kept = control.functionPublicIds ?? []`:
    1. Functions to stop: those the other button started; if none and its state is `monitor`, all of its functions.
    2. Kept functions the other button started now belong to `control` (`startedBy`).
    3. Stop the functions from 1 that are not in `kept`.
    4. A channel button with a value above 0 goes to 0, through `fadeButton` when `fadesLight`, else `setValue`.
  - `toggleFunctions` uses the same helper as point 1 for its off case, so the rule exists once.
- [ ] **Step 5: Run** `nx test backend --coverage`. Expected: PASS, thresholds met.
- [ ] **Step 6: Run** `nx run-many --targets typecheck,lint` and Prettier on the changed files. Expected: no errors.
- [ ] **Step 7: Harness check:** add solo frames to the console playback description in `AGENTS.md` if it lists such
      behaviour. Manual: `not covered` until step 2.
- [ ] **Step 8: Commit** `feat(virtual-console): keep one button on in a solo frame`
