# Show manager

The **Show manager** tab builds timed light shows to music. A show is a timeline with one audio track and any number of light tracks. You place audio files on the audio track and functions on the light tracks. The app finds the beats in the music, draws them as vertical lines and can step your functions on every beat.

![A show with an audio clip and two light tracks while it plays](images/show-manager-timeline.png)

## Contents

- [Set up the audio output](#set-up-the-audio-output)
- [Create a show](#create-a-show)
- [Audio track](#audio-track)
  - [Beat lines](#beat-lines)
  - [Cue points](#cue-points)
- [Light tracks](#light-tracks)
  - [Solo and mute](#solo-and-mute)
  - [Clip settings](#clip-settings)
  - [Overlapping clips](#overlapping-clips)
- [Undo and redo](#undo-and-redo)
- [Play a show](#play-a-show)
- [Export and import](#export-and-import)
- [Limitations](#limitations)

## Set up the audio output

The server plays the music, not the browser. Choose where it goes:

1. Open the **Input/Output** tab.
2. Under **Audio output**, tick **Use** next to the sound card or speaker.

A project has one audio output; picking another replaces it. Without an audio output a show still plays its lights, timed by the clock instead of the music.

## Create a show

1. Open the **Show manager** tab and click **New show**.
2. Enter a **Name** and click **Save**.

Switch between shows with the list at the top left. The icons next to it create, rename and delete shows. Deleting a show also deletes its audio.

## Audio track

Click **Add audio** and choose a file. Supported are MP3, WAV, FLAC, Ogg (Vorbis) and Opus files up to 200 MB and one hour long. The server converts the file once and analyses it; a long file can take a few seconds. New audio goes right after the last audio clip.

- Drag an audio clip to move it. Its start snaps to a beat line of the other audio clips close by; hold Shift while dragging to place it freely. Clips on the audio track may touch but not overlap; **Save** refuses overlapping clips.
- Click an audio clip and **Remove audio** to delete it.
- **Add audio** and **Remove audio** only work without unsaved changes: save or cancel first.

### Beat lines

The vertical lines on the timeline are the beats the server found in the audio. It uses the same beat detection as the [Audio triggers](../virtual-console/audio-trigger.md) control: onsets of kick and bass between 40 and 150 Hz. The lines move with their audio clip. The first beat can only be found after 0.3 s of audio, so a kick right at the start of a file has no line.

### Cue points

Cue points mark places in the show you want to jump to, such as the chorus or a drop.

1. Move the red playhead to the place and click **Add cue**. The cue snaps to a beat line close by and is named **Cue 1**, **Cue 2** and so on.
2. Click a cue's yellow flag on the audio track to jump there; while the show plays, it continues from the cue. Drag the flag to move the cue; it snaps to a beat line close by. Hold Shift while dragging to place it freely, without snapping.
3. Change the **Cue name** or click **Remove cue**; the Delete key removes the selected cue too.
4. Click **Save**.

![Settings of a cue](images/show-manager-cue.png)

Cues belong to the show, not to an audio clip: moving or removing audio leaves them where they are. They do not change the show's length or what it plays. While the show runs, the [virtual console](../virtual-console/show-control.md) shows them on its timeline and as buttons to jump to.

## Light tracks

1. Click **Add light track**. Click a track name to select the track.
2. Click **Add function**: a clip of 8 s with the project's first function appears on the selected track at the red playhead.
3. Drag a clip to move it, also onto another light track, and drag its left or right edge to make it longer or shorter; the other edge stays in place. Clip edges snap to a beat line close by. Hold Shift while dragging to place it freely, without snapping.
4. Click **Save**.

With the keyboard, press Tab until a clip has focus. Then ←/→ moves it by one step of the time ruler, Shift+←/→ makes it shorter or longer, and ↑/↓ moves it to the light track above or below. Arrow keys do not snap to beat lines.

Click a track name without a clip selected to rename the track (**Track name**) or delete it (**Remove track**). Use the magnifier icons or the mouse wheel over the timeline to zoom it in and out; the wheel keeps the spot under the pointer in place. Hold Shift while turning the wheel to scroll sideways. Zoomed in far, the time ruler marks steps down to 10 ms and shows times as `m:ss.mmm`, for example `0:11.570`.

### Solo and mute

The buttons below a track name choose which light tracks play, for example to check one track on its own:

- **S** (solo): only soloed tracks play. You can solo several tracks.
- **M** (mute): the track does not play, even if it is soloed.

Tracks that do not play are dimmed. The buttons take effect at once, also while the show plays; the music keeps playing. While the show is paused, its lights stay frozen and the change applies when you click **Play**.

- Muting stops the track's functions as if their clips had ended, including **Fade out on stop**. A function that also runs on another track that plays keeps running.
- Unmuting in the middle of a clip starts its function there: with **Follow beat** on the step it would have reached, otherwise from its first step.
- Solo and mute are not saved with the show or exported. They apply in all open windows and when the show is played from the virtual console, until you open another project or the server restarts.

### Clip settings

Click a clip to change it:

![Settings of a clip](images/show-manager-clip.png)

- **Function**: the function the clip plays.
- **Open function** opens that function in its editor, in a new browser tab. The show stays open with its unsaved changes. Changes you save in the editor apply the next time the function starts. After renaming a function, save the show and reload its tab to see the new name.
- **Follow beat** (on for new clips): the function starts dark and takes one step on every beat inside the clip. Off: the function runs from the start of the clip with its own timing.
- **Remove clip**, or the Delete key, deletes the clip.
- **Start**, **Duration** and **End** show the clip's times to the millisecond and follow the clip while you drag it. Type a time as `m:ss.mmm`, for example `0:11.586` (a comma works too), and press Enter or leave the field; Escape discards it. **Start** moves the clip and keeps its length, **Duration** and **End** change its length and keep its start. A clip is at least 0.1 s long, and times go up to 12 hours. Typed times do not snap to beat lines.

### Overlapping clips

Clips on different tracks may overlap.

- Clips of different functions play at the same time. Where they use the same channel, the highest value wins on intensity channels, and the clip that started last wins on all other channels, such as shutter or strobe. Those other values stay after their clip ends until another clip sets the channel or the show stops; jumping to a cue or starting another show keeps them. See [DMX View](../projects/dmx-view.md#how-manual-values-and-running-functions-combine).
- Clips of the same function share one running function: it runs while any of them is under the playhead and follows the beat if one of them does.
- Two clips of the same function back to back start the function over at the second clip.

## Undo and redo

Press Ctrl+Z (Cmd+Z on a Mac) to undo the last change to the show and Ctrl+Y (Cmd+Y) to redo it. This covers light clips, light tracks, cues, moving audio clips, **Stop running functions on start**, **Start when the show starts** and **Start when the show ends**; a whole drag is one step, and **Cancel** can be undone too.

- A new change after an undo drops the steps you could redo.
- Undo goes back past **Save**; the show then has unsaved changes again.
- In a text field the keys undo your typing instead.
- Switching to another show, adding or removing audio clears the history. Renaming a show is saved at once and is not undone.

## Play a show

Use **Play**, **Pause** and **Stop** at the top right. The times show the elapsed, total and remaining time.

- Drag the red marker, or click or drag anywhere on the time ruler, to move back and forward. While the show plays it jumps there when you let go. While it is paused or stopped, the marker sets where **Play** starts.
- **Pause** stops the music and freezes the show's lights as they are, also in the middle of a fade; **Play** continues from there. Functions you started yourself, for example from a console button, keep playing.
- A frozen function still counts as running: its console button stays lit, and stopping it there turns its light off. **Play** starts it again if its clip is not over.
- At the end of the show, or on **Stop**, the show's functions stop. Deleting the show or opening another project stops it as well.
- **Start when the show starts** (empty for new shows) lists up to 32 functions that start with the show, for example one that keeps the strobe off. Pick them above the timeline and click **Save**.
  - They start when you start the show or change to it from another show, not when you continue after **Pause**, move the marker or jump to a cue. One you turn off during the show stays off.
  - On shutter, strobe and other channels that are not dimmer or colour, every clip wins over them. After the clip the channel goes back to their value.
  - On dimmer and colour channels the highest value wins, so their light stays visible through the whole show, also in dark passages.
  - A console button set to toggle is on while they run, also when the show started them. On a MIDI controller its LED then shows [**Monitor**](../virtual-console/virtual-console.md#led-feedback), or **On** if no Monitor look is set.
  - A function that already runs carries on without starting over, also with **Stop running functions on start** ticked.
  - They keep running on **Pause** and after the show. To turn them off, stop them yourself, for example with a console button. The next show stops them only if it has **Stop running functions on start** ticked and does not list them itself.
- **Start when the show ends** (empty for new shows) lists up to 32 functions that start when the show plays to its end or you click **Stop**, for example a base light. Pick them above the timeline and click **Save**.
  - They start before the show's own functions stop, so the stage does not go dark in between. To turn them off, stop them yourself, for example with a console button.
  - They do not start on **Pause**, on a jump, when another show starts, when the show is deleted or replaced by an import, or when you open another project.
  - A function that already runs from the console keeps running. One that the show itself plays starts over with its own timing.
  - A console button set to toggle is on while all its functions run, so it is on for the functions the show started; pressing it turns them off. On a MIDI controller its LED shows [**Monitor**](../virtual-console/virtual-console.md#led-feedback), or **On** if no Monitor look is set.
  - They keep running when the next show starts, unless that show has **Stop running functions on start** ticked and does not list them under **Start when the show starts**.
- A function with **Fade out on stop** set in its sequence editor fades out over that time after its clip ends, also on **Stop**. **Pause** freezes that fade as well. Only dimmer and colour channels fade; shutter, strobe and macro channels keep their value until the fade is over.
- The server plays the saved show. Unsaved changes play after you click **Save**.
- One show plays at a time. Starting another show stops the current one.
- **Stop running functions on start** (off for new shows) stops every running function when the show starts, no matter who started it, so nothing left on from the console mixes into the show. Only the functions under **Start when the show starts** keep running. Tick it above the timeline and click **Save**.
  - It works when you start the show or change to it from another show, not when you continue after **Pause**, move the marker or jump to a cue. Functions you start during the show keep playing.
  - **Fade out on stop** still applies, and shutter, strobe and other values that are not dimmer or colour stay until a clip or a start function sets the channel or the show stops. Manual values and faders stay as they are.
  - [Audio triggers](../virtual-console/audio-trigger.md) stay switched on and can start functions again during the show.
- A function that is already running when its clip begins, for example from a console button, is left to the console: the show neither restarts nor stops it.
- A [Global tap](../virtual-console/global-tap.md) also steps the functions a show is running. Between taps they keep the show's timing, even while the tapped tempo stays.

To start a show from the virtual console, use the [Show](../virtual-console/show-control.md) control.

## Export and import

**Export projects** in the project list saves all projects in one file, `projects.zip`, together with their shows and the shows' audio. **Import projects** reads that file, for example on another computer:

- The shows in the file replace the project's shows. Shows that are not in the file are deleted, with their audio.
- The file may be at most 5 GB; one hour of show audio takes about 690 MB.
- Older exports as `.json` can no longer be imported.

## Limitations

- The music and the lights can drift apart by the delay of the sound card; there is no setting to compensate it.
- Audio clips cannot overlap, so they are never mixed.
- Changes to a show that is playing apply the next time it starts.
- While a function fades out on stop, its shutter, strobe, macro and other non-dimmer channels still count: where another function uses the same channel, the higher value wins until the fade is over.
