# Solo Frames, Step 2 (Frontend and Manual) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A frame can be made solo in the Console panel, and the manual explains what that does.

**Architecture:** The console editor loads and saves the whole document. `solo` joins the GraphQL fragment and the
document type; `controlToInput` already passes plain fields through. A switch in the sidebar patches it on frames.

**Tech Stack:** Next.js, Mantine, Apollo, react-intl, Vitest, Playwright (screenshots)

**Spec:** `docs/superpowers/specs/2026-12-24-solo-frames-design.md`

## Global Constraints

- Branch `feat/virtual-console-solo-frames`, on top of step 1; signed Conventional Commits.
- Do not touch the uncommitted `apps/frontend/next-env.d.ts` and `Problems.md`; stage files by path.
- `graphql-codegen` needs the backend of this branch on `BACKEND_PORT`.
- Manual: `en` and `de` keep the same structure; labels match `apps/frontend/src/lang/{en,de}.json` exactly.
- No special look for solo frames and no other control gets the setting.

## Review Focus

1. A solo frame is loaded and the console saved after an unrelated change: it stays solo. Without the fragment field the
   editor would silently drop it.
2. A solo frame inside another frame is loaded: its switch shows on.
3. A solo frame is copied: the copy is solo too.
4. Solo is switched off again and saved: it is off after a reload.
5. A button or slider is selected: no Solo switch.

---

### Task 1: The Solo switch

**Files:**

- Modify: `apps/frontend/src/app/[locale]/project/projects.graphql` (`VirtualConsoleControlFields`)
- Modify (generated): `apps/frontend/src/shared/types/graphql/gql.ts`, `graphql.ts`
- Modify: `apps/frontend/src/app/[locale]/project/_components/virtual-console-document.ts` (`VirtualConsoleControl`)
- Modify: `apps/frontend/src/app/[locale]/project/_components/virtual-console-sidebar.tsx`
- Modify: `apps/frontend/src/lang/en.json`, `de.json`
- Test: `virtual-console-document.spec.ts`, `virtual-console-sidebar.spec.tsx`, `virtual-console-view.spec.tsx`

**Interfaces:**

- Consumes: GraphQL `solo: Boolean` on `VirtualConsoleControlDto` and `VirtualConsoleControlInput` (step 1).
- Produces: `VirtualConsoleControl.solo?: boolean`; the switch patches `{ solo: boolean }`.

- [ ] **Step 1: Write the failing tests**
  - Document: `GIVEN a solo frame in a frame WHEN converted to the input THEN both keep their solo setting`, with outer
    `solo: false` and inner `solo: true`. Add `solo: true` to the frame of the existing `cloneControlForPaste` test and
    to its expected result.
  - Sidebar: `GIVEN a frame WHEN Solo is switched on THEN it is patched`, expecting `onControlPatch` called with
    `{ solo: true }`; `GIVEN a solo frame WHEN Solo is switched off THEN it is patched`, expecting `{ solo: false }`;
    `GIVEN a button WHEN selected THEN it has no Solo switch`. Query: `getByRole('switch', { name: 'Solo' })`.
  - View: `GIVEN a loaded solo frame WHEN something else is changed and saved THEN the mutation still contains solo`,
    built like the existing save tests of that file.
- [ ] **Step 2: Run** `nx test frontend`. Expected: the sidebar switch tests fail. Document and view tests may already
      pass, because unknown fields are passed through; `nx typecheck frontend` then fails on `solo`.
- [ ] **Step 3: Add the field** to the fragment after `borderColor` and to the document type, then run
      `nx run frontend:graphql-codegen`. Expected: the generated diff only adds `solo`.
- [ ] **Step 4: Add the Mantine `Switch`** after the border colour, inside the existing `control.type === 'frame'` block,
      `checked={control.solo ?? false}`.

  | Key                                            | en                                      | de                                           |
  | ---------------------------------------------- | --------------------------------------- | -------------------------------------------- |
  | `ProjectDetail.virtualConsole.solo`            | Solo                                    | Solo                                         |
  | `ProjectDetail.virtualConsole.soloDescription` | Only one button in this frame can be on | Nur ein Taster in diesem Rahmen kann an sein |

  `nx run frontend:i18n-extract` writes `en.json`; add the German texts by hand; `nx run frontend:i18n-verify` passes.

- [ ] **Step 5: Run** `nx test frontend --coverage`, `nx e2e frontend` and
      `nx run-many --targets typecheck,lint --projects frontend`. Expected: PASS, thresholds met. Run Prettier on the changed
      files.
- [ ] **Step 6: Commit** `feat(virtual-console): make a frame solo in the editor`

### Task 2: Manual and screenshots

**Files:**

- Modify: `docs/manual/en/virtual-console/virtual-console.md`, `docs/manual/de/virtual-console/virtual-console.md`
- Regenerate: `docs/manual/{en,de}/virtual-console/images/console-editor.png` (shows a selected frame)

- [ ] **Step 1: Edit the English page**
  - Control properties: add `- **Solo**: frames only, see [Solo frames](#solo-frames).` after the border line.
  - Frames: "It only arranges and decorates: a frame has no function, no channels and no MIDI input." becomes "A frame has
    no function, no channels and no MIDI input of its own."
  - New subsection `### Solo frames` at the end of Frames, also in the contents list:

    > Switch on **Solo** to allow only one active button in the frame, for example for a row of colours. Switching a button
    > on switches the others off, with the mouse, by touch and from a MIDI controller.
    >
    > - Pressing the active button switches it off. Then no button is on.
    > - A **Flash** button switches the others off too. They do not come back when you let go.
    > - A function that both buttons use keeps running without a restart.
    > - A function with **Fade out on stop** fades out while the new one starts.
    > - A button also counts as on while something else runs all its functions, for example a [show](show-control.md).
    >   Pressing another button of the frame stops those functions too, also during the show.
    > - Buttons in a normal frame inside the solo frame belong to it. A solo frame inside a solo frame is a group of its own.
    > - Sliders, shows, audio triggers, Global tap and Global fade in the frame are not affected.
    > - If several buttons are on when you save **Solo**, they stay on until you switch the next one on.

- [ ] **Step 2: Edit the German page** with the same structure (`### Solo-Rahmen`), formal address, and the labels
      **Solo**, **Flash**, **Umschalten** and the German name of **Fade out on stop** as in `de.json`.
- [ ] **Step 3: Run** `nx run frontend:manual-screenshots`. Look at every changed image; keep only those that changed
      because of the switch. Expected: `console-editor.png` in both languages shows **Solo**.
- [ ] **Step 4: Check** that `en` and `de` have the same headings and that every new anchor link resolves.
- [ ] **Step 5: Commit** `docs(manual): explain solo frames`

### Final check

- [ ] `nx run-many --targets typecheck,lint` and `nx run-many --targets test --coverage` pass.
- [ ] By hand in the app: two colour buttons in a solo frame, pressed in the pop-out window and on the APC mini. Only one
      runs, the pad LEDs follow, and the light does not go dark in between.
