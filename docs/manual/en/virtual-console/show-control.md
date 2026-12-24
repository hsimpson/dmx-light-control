# Show

The **Show** control plays one show from the [Show manager](../show-manager/show-manager.md) on the virtual console, like an audio player: play, pause, stop and a timeline with the elapsed, total and remaining time and a button per cue point. Make the control larger in the editor and its buttons, times and timeline grow with it.

![A Show control while its show plays](images/show-control.png)

## Contents

- [Add and configure the control](#add-and-configure-the-control)
- [Playing](#playing)
- [Limitations](#limitations)

## Add and configure the control

1. Open the **Virtual Console** tab.
2. Drag **Show** from **Add control** onto the canvas, then click it to select it.
3. Choose the show under **Show**.
4. Click **Save**.

![The show of a Show control](images/show-control-settings.png)

The control is titled with the name of its show; it has no **Label** of its own. Without a show the control reads **No show selected**.

## Playing

Use the buttons in the pop-out window (the **Pop out** icon in the **Console** panel). They cannot be pressed in the editor.

- **Play** starts the show at the beginning; on a paused show it continues where it was.
- **Pause** stops the music, freezes the show's lights as they are and keeps the position.
- **Stop** ends the show and starts its [Start when the show ends](../show-manager/show-manager.md#play-a-show) functions, if it has any.
- Drag or click the timeline, or move it with the arrow keys, to jump: the show plays from where you let go, also when it is paused or stopped.
- The yellow lines on the timeline are the show's [cue points](../show-manager/show-manager.md#cue-points). Below it, each cue has a button with its name; click one to play the show from that cue. The button of the cue the show last passed is highlighted.
- While the show plays or is paused, **Next: … in …** after the times names the next cue and counts down to it.
- If light tracks are silenced by [solo or mute](../show-manager/show-manager.md#solo-and-mute) in the Show manager, a yellow note says how many, for example **1 of 3 light tracks muted**. You can only change this in the Show manager.
- A MIDI button assigned to the control works like Play and Pause in one: a press plays its show, or pauses it while it plays. Its LED is on while the show plays.

The show plays on the server, so every open console, the pop-out window and the Show manager show the same position. Playback rules are on the [Show manager](../show-manager/show-manager.md#play-a-show) page.

## Limitations

- MIDI only plays and pauses; stop, jumps and cues need the screen.
- Deleting a show leaves its Show controls without a show.
