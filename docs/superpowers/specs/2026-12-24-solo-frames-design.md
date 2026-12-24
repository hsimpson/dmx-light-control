# Solo frames: design

**Status:** approved 2026-12-24

## Why

QLC+ solo frames let one button of a frame be on at a time. The FFC console uses four of them (effects and colours, per
board, 54 buttons). As plain frames their colours would stack, because intensity channels take the highest value. Solo
frames are the prerequisite for importing that console with a skill (separate project).

## Behaviour

- A frame has a **Solo** setting, off by default. Existing frames stay plain.
- When a button in a solo frame is switched on, every other button of its group that is on is switched off, as if it had
  been pressed: it stops the functions it started; if all its functions run but something else started them, it stops all
  of them, also those of a playing show. Channel buttons go to 0.
- Switching the active button off leaves none on.
- Flash buttons switch the others off too. The previous button does not come back on release.
- A function the new button also uses keeps running without a restart and now belongs to the new button.
- The new functions start before the old ones stop, so the light does not go dark while they load. **Fade out on stop**
  applies.
- Mouse, touch and MIDI behave the same; LEDs and button states follow.
- A button belongs to its nearest solo frame. Plain frames in between do not matter; a solo frame inside a solo frame is
  its own group.
- Sliders, Show, Audio triggers, Global tap and Global fade are not affected.
- Releasing a flash button stops only functions it still owns, in and outside solo frames.
- A button whose functions all run already, for example through a button with more functions, counts as on: pressing it
  switches these functions off. The same rule applies outside solo frames.
- Turning Solo on while several buttons are on changes nothing until the next press.

## Approaches

1. **`solo` boolean on the frame, handled in backend playback (chosen).** Small; MIDI works without an open window.
2. A new `soloFrame` control type: same behaviour, but every place that handles frames needs a second case.
3. Frontend only: MIDI pads would not trigger it.

## Data and API

- Optional `solo` on the GraphQL control input and output: additive. Rejected on controls that are not frames.
- Stored in the console jsonb document: no migration, console `schemaVersion` stays 1.
- `PROJECT_EXPORT_SCHEMA_VERSION` stays 18: like `fadeMaxMs`, an optional console field does not bump it. An app without
  this change may reject or ignore a file that contains it.

## Non-goals

QLC+ mixing and "exclude monitored" options, a special look for solo frames, frames on several pages sharing a group.
