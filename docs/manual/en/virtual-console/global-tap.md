# Global tap

The **Global tap** control is a button you tap in time with the music. Each tap moves every running sequence on to its next step at once, and the time between your taps sets how long each step lasts. The button shows the tempo in BPM, and the sequences keep it when you stop tapping, until you clear it.

## Contents

- [Add and configure the control](#add-and-configure-the-control)
- [Tapping](#tapping)
  - [What a tap does](#what-a-tap-does)
  - [The tempo stays](#the-tempo-stays)
  - [Clear the tempo](#clear-the-tempo)
- [Timing](#timing)
- [Example: drive a chase by hand](#example-drive-a-chase-by-hand)
- [Limitations](#limitations)

## Add and configure the control

1. Open the **Virtual Console** tab.
2. Drag **Global tap** from **Add control** onto the canvas, then click it to select it.
3. Choose **Timing**, see [Timing](#timing).
4. To tap on a MIDI controller, choose its pad under **MIDI input**, as for any button.
5. Click **Save**.

![Timing of a Global tap](images/global-tap-settings.png)

## Tapping

Press the button in the pop-out window (the **Pop out** icon in the **Console** panel) or the assigned MIDI pad. The button cannot be pressed in the editor. It lights up while you hold it. The press counts as the tap, not the release. Holding it for 1 second [clears the tempo](#clear-the-tempo).

![A Global tap while it is pressed](images/global-tap-pressed.png)

### What a tap does

- Every running sequence jumps to the step after the one it is playing, unless [the tempo has just moved it on](#the-tempo-stays), and fades in from the current look. It does not matter which button or control started it.
- A sequence that the **Beat** bar of an [Audio triggers](audio-trigger.md) control steps also moves on by one step and keeps following the beats.
- The sequence's **Direction** and **Run order** apply. A **Single shot** sequence on its last step ignores the tap and plays that step to the end.
- Sequences that are not running are not started.

All Global tap controls in the project share one tempo, so you can tap on the screen and on a MIDI pad together, and every one shows the same BPM.

### The tempo stays

From the second tap on, the button shows the tempo, for example **128 BPM**, and the running sequences keep going at it when you stop tapping: one step per beat. Without a tempo it shows **– BPM**.

- Sequences you start later join the running beat.
- To correct the tempo, tap again. After a pause of more than 2 seconds, the first tap only sets the beat again and the tempo stays; from the second tap on, the new tempo applies.
- A tap in the first half of a beat, just after the tempo has moved the sequences on, does not move them again. It only shifts the beat to your tap.
- Functions a show plays and sequences stepped by an [Audio triggers](audio-trigger.md) control follow your taps, but not the tempo that stays.

### Clear the tempo

Hold the button or its MIDI pad for 1 second. The button changes to **– BPM**, and the sequences go back to their own timing from the next step. The press itself still counts as a tap.

The tempo is not saved. It is also cleared when you open another project, delete the last Global tap or restart the backend.

## Timing

**Timing** decides how long each tapped step lasts:

- **Follow beat** (the default for new controls): each step's **Fade in (%)**, **Hold (%)** and **Fade out (%)** are a share of the time between your taps (default 0, 40 and 60). Together they can be at most 100 %. Tapping at 120 BPM, 500 ms apart, the defaults give a hold of 200 ms and a fade out of 300 ms.
- **From sequence**: each step keeps the fade in, hold and fade out set in the sequence.

With **From sequence**, a step whose fade in is longer than a beat is moved on before it reaches its values. A sequence with only one step keeps its own timing between taps.

How the time between taps is measured:

- Taps less than 200 ms apart (above 300 BPM) step the sequences but do not change the tempo.
- It is the middle value of the last 4 gaps between taps, so one uneven tap does not change it.
- The first tap, when no tempo is known yet, uses the sequence's own timing.
- A changed timing applies from the next tap after you save.

## Example: drive a chase by hand

1. Create a sequence, for example a four-step chase, and a button that starts it.
2. Add a **Global tap** with **Timing** set to **Follow beat**, and save.
3. Open the pop-out window, start the chase with its button and tap along with the music. The chase steps with your taps.
4. Stop tapping: the chase runs on at the tapped tempo.
5. Hold the button for 1 second: the chase goes back to its own speed.

## Limitations

- Global tap moves every running sequence. It has no setting to limit it to some of them.
- While a tempo is held, a step with no fade in, hold or fade out holds its look until the next beat instead of passing at once.
- A sequence that is just starting when you tap may miss that tap.
