# Show

The **Show** control is a button that starts and stops one show from the [Show manager](../show-manager/show-manager.md) on the virtual console. While a show runs, a bar at the bottom of the window has the rest: pause, stop, the elapsed, total and remaining time, a timeline and a button per cue point.

![A pressed Show button and the bar of its running show](images/show-control.png)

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

Use the button in the pop-out window (the **Pop out** icon in the **Console** panel). It cannot be pressed in the editor.

- Press the button to start its show at the beginning. It stays pressed while the show plays or is paused.
- Press it again to stop the show, also a paused one. This starts the show's [Start when the show ends](../show-manager/show-manager.md#play-a-show) functions, if it has any.
- Press the button of another show to change to that show.
- A MIDI button assigned to the control does the same, and its LED is on while the show plays or is paused.

### The bar of the running show

The bar appears across the full width of the pop-out window while a show plays or is paused, also one started in the Show manager. The console above it gets lower and scrolls, so every control stays within reach. The bar goes away when the show stops or ends.

- **Pause** stops the music, freezes the show's lights as they are and keeps the position. **Play** continues there.
- **Stop** does the same as pressing the show's button again.
- Drag or click the timeline, or move it with the arrow keys, to jump: the show plays from where you let go, also when it is paused.
- The yellow lines on the timeline are the show's [cue points](../show-manager/show-manager.md#cue-points). Below it, each cue has a button with its name; click one to play the show from that cue. The button of the cue the show last passed is highlighted.
- **Next: … in …** after the times names the next cue and counts down to it.
- If light tracks are silenced by [solo or mute](../show-manager/show-manager.md#solo-and-mute) in the Show manager, a yellow note says how many, for example **1 of 3 light tracks muted**. You can only change this in the Show manager.

The show plays on the server, so every open console, the pop-out window and the Show manager show the same position. Playback rules are on the [Show manager](../show-manager/show-manager.md#play-a-show) page.

## Limitations

- MIDI only starts and stops; pause, jumps and cues need the screen.
- To start at a cue, start the show first, then jump. In the Show manager a stopped show can start anywhere.
- Deleting a show leaves its Show controls without a show.
