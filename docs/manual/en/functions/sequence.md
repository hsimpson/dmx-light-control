# Sequence

A **Sequence** is a function that plays a list of steps one after another. Each step sets DMX channel values, such as dimmer and colour, and has its own fade in, hold and fade out time. You build sequences in the **Functions** tab: pick the fixtures, fill in a table of steps and channels and try the result on the lights in Live mode. Like any function, a sequence can run from a virtual console button, a show clip, a tap or the beat.

![The sequence editor with two LED pars and four steps](images/sequence-editor.png)

## Contents

- [The function list](#the-function-list)
  - [Delete a function](#delete-a-function)
- [Create a sequence](#create-a-sequence)
- [Sequence settings](#sequence-settings)
- [Choose fixtures](#choose-fixtures)
- [Edit steps](#edit-steps)
  - [Cells and keyboard](#cells-and-keyboard)
  - [Add, move and remove steps](#add-move-and-remove-steps)
  - [Find channels](#find-channels)
- [Live mode](#live-mode)
- [Capture steps from the lights](#capture-steps-from-the-lights)
- [Save and leave](#save-and-leave)
- [How a sequence plays](#how-a-sequence-plays)
  - [Steps and fades](#steps-and-fades)
  - [Direction and run order](#direction-and-run-order)
  - [Fade out on stop](#fade-out-on-stop)
- [Use a sequence](#use-a-sequence)
- [Limitations](#limitations)

## The function list

The **Functions** tab lists all functions of the project, sequences and [RGB matrices](rgb-matrix.md) alike.

![The function list with three sequences and an RGB matrix](images/sequence-list.png)

- **Name** and **Type**: the function's name and its type, **Sequence** or **RGB Matrix**.
- **Direction** and **Run order**: the settings of the function as stored: `Forward` or `Backward`, and `Loop`, `SingleShot` or `PingPong`.
- **Steps**: the number of steps of a sequence. It is empty for an RGB matrix.
- The pencil icon (**Edit function**) opens the function in its editor. The trash icon (**Delete function**) deletes it.

Type part of a name into **Filter functions** to list only the functions whose name contains it. Upper and lower case do not matter. Clear the field to see all functions again.

Click **Add function** and choose **Sequence** or **RGB Matrix** to create a function.

### Delete a function

1. Click the trash icon of the function.
2. If virtual console controls use the function, the dialog lists them under "This function is bound to virtual console controls:", each as `page name / control label`. Audio trigger bars, beat bars and the **Start when switched off** list count as well.
3. Click **Delete function** to confirm, or **Cancel**.

Deleting a function stops it if it is running, removes it from the controls that use it (the controls stay, without a function) and removes its clips from the project's shows. The dialog does not warn about show clips.

## Create a sequence

1. Open the **Functions** tab, click **Add function** and choose **Sequence**.
2. Enter a **Name**.
3. Set the [sequence settings](#sequence-settings) and [choose the fixtures](#choose-fixtures).
4. Fill in the [steps](#edit-steps). A new sequence starts with one empty step.
5. Click **Save**.

Click the pencil icon in the function list to open a sequence again. A sequence stays a sequence: it cannot be turned into an RGB matrix or back.

## Sequence settings

The settings sit in the top row of the editor:

- **Name**: 1 to 255 characters, unique in the project.
- **Direction**: **Forward** or **Backward**. See [Direction and run order](#direction-and-run-order).
- **Run order**: **Loop**, **Single shot** or **Ping pong**. See [Direction and run order](#direction-and-run-order).
- **Fade out on stop**: after the sequence stops, its dimmer and colour channels fade to 0 over this time, 0 to 60000 ms. 0 stops at once. See [Fade out on stop](#fade-out-on-stop).

## Choose fixtures

Below the top row, the **Fixtures** bar shows how many of the project's fixtures the sequence uses, for example "2 of 3". Click the bar to open the list:

- Tick a fixture to add its channels to the table. The number in brackets tells fixtures with the same name apart; it counts up in the order of the DMX addresses.
- **Filter fixtures** narrows the list by name. If nothing matches, the list reads "No fixtures found".
- While no fixture is ticked, the list reads "Add fixtures to edit their channels".

The fixtures are the ones you patched in the [Fixtures tab](../projects/fixtures.md). The choice only decides which channels you see and edit. The sequence plays every channel that has a value, whether or not its fixture is ticked.

If you untick a fixture that has values in the steps, the **Remove fixtures** dialog asks "The removed fixtures have values in this sequence. Delete their values from all steps?". **Remove** deletes the values, **Cancel** keeps the fixture ticked.

## Edit steps

The step table has one column per step and one row per setting:

- The top three rows set the timing of each step: **Fade in**, **Hold** and **Fade out**, in milliseconds. A new step has all three at 0.
- Below them, each ticked fixture has a group of rows, one per channel, named like `Red · 2`: the channel name and its DMX address.
- A cell holds a DMX value from 0 to 255. An empty cell means the step does not set that channel, and the channel plays as 0. See [Steps and fades](#steps-and-fades).

Click a cell to select it. The step of the selected cell is the selected step: its column title is highlighted, and [Live mode](#live-mode) and [capture](#capture-steps-from-the-lights) work on it.

### Cells and keyboard

Click the table once to give it the keyboard focus.

- Arrow keys move the selection. Hold Shift, or Shift-click, to select a block of cells. Tab and Shift+Tab move to the next and previous step.
- Enter, F2 or a double-click edits the cell. Typing a digit starts editing with that digit.
- Enter applies the value and moves down one row. Tab applies it and moves to the next step. Ctrl+Enter (Cmd+Enter on a Mac) applies it to the whole selected block. Escape discards it. Clicking elsewhere applies it.
- Delete or Backspace empties the selected cells. Emptying a timing cell sets it to 0.
- Ctrl+C and Ctrl+V (Cmd on a Mac) copy and paste a block as tab-separated text, so you can exchange blocks with a spreadsheet. Pasting starts at the top left of the selection and never adds steps: values beyond the last step or row are dropped.
- DMX values above 255 become 255 and decimals are rounded. Times are whole milliseconds, 0 or more. Text that is not a number is ignored.

Fill, delete, copy and paste only touch the rows you can see: channels of collapsed fixtures are skipped.

### Add, move and remove steps

- **Add step** adds an empty step at the end.
- Drag the handle (**Drag step**) in a step's title to move the step to another position.
- The menu in a step's title (**Step 2 actions**, for example) offers **Duplicate step**, which inserts a copy right after the step, **Insert step before**, **Insert step after** and **Remove step**. Removing a step asks no confirmation. Without any step, the table reads "No steps yet. Add a step to start."

### Find channels

- **Filter channels** keeps the fixtures and channels whose name contains your text.
- Each fixture is a group. The fixture groups start collapsed; click the arrow of a group (**Toggle LED Par [1]**, for example) to open it, or use **Expand all** and **Collapse all**.
- The last group, **Unpatched**, appears when steps hold values for channels that none of the ticked fixtures covers, for example after you changed a fixture's start address. You can edit those values like any other.

## Live mode

Live mode sends the selected step to the real fixtures, so you can see what you are editing.

1. Click a cell of the step you want to see.
2. Switch on **Live**. A red **LIVE** badge appears.
3. Select another step or change a value: the lights follow.

The editor sets the lights to the step as a still picture: fade in, hold and fade out are not played. Channels of the ticked fixtures that the step does not set, and channels bound to virtual console controls, go to 0, so you see this step alone. A running function still shows on them, and so does a value held from a stopped function: Live's 0 does not override functions. Stop running functions before you use **Live**. The [DMX view](../projects/dmx-view.md) shows the values that go out.

While Live is on, the **Live channel sliders** appear below the table, one vertical slider per channel, grouped by fixture:

![The editor in Live mode with channel sliders and captured channels](images/sequence-live.png)

- A slider shows the value of the selected step, 0 for an empty cell.
- Moving a slider writes its value into the selected step and sets the light at once. Click **Save** to keep it.
- With no fixture ticked, the panel reads "No fixture channels selected."

**Live** can only be switched on while the connection to the server is open and a step is selected. When you switch **Live** off or leave the editor, the editor sets every channel it previewed to 0 as a manual value: running functions and held values show again, and a manual level a console control had set on those channels is cleared. After a lost connection this happens once the app has reconnected. The connection loss shows "Live preview stopped because the DMX connection was lost."

## Capture steps from the lights

Capture builds steps from lights you set somewhere else, for example with a MIDI controller assigned to a virtual console slider, or with the console open in a second browser window. While the editor is open, it counts the channels of the ticked fixtures that change without the editor sending them. The text next to **Live** shows the count, for example "2 channels captured". Moving the sliders of Live mode does not count; those values go straight into the step.

- **Store as step** adds a step at the end with every captured channel at its current value. The new step takes the fade in, hold and fade out of the selected step, or 0 if no step is selected, and becomes the selected step.
- **Update step** writes the captured values into the selected step. Its other values stay.
- **Clear** forgets the captured channels and changes no step.

The three buttons are disabled while nothing is captured, and **Update step** also needs a selected step. **Store as step** and **Update step** clear the captured channels afterwards. While any function is running, the editor shows "Running functions also change captured channels.": their output counts as captured too, so stop them first.

While a [Grandmaster](../virtual-console/master-dimmer.md) is below 100% or a [blackout](../virtual-console/virtual-console.md#blackout-button) is on, capture is off and the editor shows "Capture is off while a Grandmaster is below 100% or a blackout is on.": the lights show dimmed values, which would be dimmed again when the sequence plays. Raise the Grandmaster to 100% and end the blackout first.

## Save and leave

- **Save** stores the whole sequence. A new sequence is created and the editor stays open on it. If saving fails, for example because the name is taken, a red message shows the reason.
- The arrow (**Back**) returns to the function list. With unsaved changes, the **Unsaved changes** dialog asks "You have unsaved changes. Leave without saving?": **Cancel** stays, **Leave** discards your changes. Closing or reloading the browser tab asks for confirmation as well.

## How a sequence plays

### Steps and fades

A step has three times:

- **Fade in**: the channels move from their previous level to the step's values over this time. The first step after a start fades each channel from the value it has on stage, so a clip that takes over from another one crossfades without going dark. 0 switches at once.
- **Hold**: the step's values stay for this time.
- **Fade out**: after the hold, all channels of the step fade to 0 over this time, and the next step fades in from dark. With 0, there is no fade out: the next step fades in from this step's values.

A step lasts as long as its three times added up. A step with fade in 200, hold 800 and fade out 0 lasts one second, and the next step then fades in from its values.

- A channel that a step leaves empty plays as 0. If the previous step had a value there, it fades down to 0 during the **Fade in** of this step.
- A step whose three times are all 0 passes at once. It never shows, but the next step fades in from its values. New steps start with all times at 0, so set a **Hold** first.
- Fades blend every channel linearly, including shutter, gobo or macro channels. For steps that change such channels, use a **Fade in** of 0.

When a beat or a tap drives the sequence instead of the clock, each beat or tap plays the next step once. The step then keeps its end look until the next beat or tap: its values, or dark if it has a fade out. See [Use a sequence](#use-a-sequence).

### Direction and run order

- **Forward** plays the steps from the first to the last, **Backward** from the last to the first.
- **Loop** starts over after the last step.
- **Single shot** plays every step once, then the sequence stops by itself.
- **Ping pong** plays to the end and then back, without repeating the first and last step: 1, 2, 3, 2, 1, 2, 3 and so on for three steps.

### Fade out on stop

With **Fade out on stop** above 0, the lights do not drop to dark when the sequence stops, but fade out over that time:

- It applies whenever the sequence stops: by its button, at the end of a show clip, and when a **Single shot** sequence ends.
- Only intensity channels fade to 0: dimmer, colours, white, UV and the like. Other channels, such as shutter, strobe or macro, keep their value during the fade and stay held afterwards, see [DMX View](../projects/dmx-view.md#how-manual-values-and-running-functions-combine).
- The sequence counts as stopped at once; only the light fades. If you start it again during the fade, it fades in from where the fade is.
- Without any intensity channel in the patch, nothing can fade and the sequence stops at once.
- Deleting the sequence stops it at once.

## Use a sequence

- **Virtual Console**: add a **Button** and choose the sequence as its **Function**. In **Toggle** mode the button starts and stops it, in **Flash** mode it runs while you hold the button. An [Audio triggers](../virtual-console/audio-trigger.md) control can start it too and step it on the beat. See [Virtual Console](../virtual-console/virtual-console.md).
- **Several functions**: where running functions use the same channel, the highest value wins on intensity channels and the function started last wins on all others, see [DMX View](../projects/dmx-view.md#how-manual-values-and-running-functions-combine).
- [Global tap](../virtual-console/global-tap.md): each tap moves every running sequence on to its next step, and the tapped tempo stays until you clear it.
- [Global fade](../virtual-console/global-fade.md): sets one fade time for every running sequence, used instead of the fade times of the steps. **Fade out on stop** is not affected.
- [Show manager](../show-manager/show-manager.md): put the sequence on a light track. With **Follow beat**, it starts dark and takes one step on every beat inside the clip. **Fade out on stop** applies after the clip ends.

A running sequence keeps playing the version it started with. After you save changes, stop and start it again to see them.

## Limitations

- A sequence stores DMX channels, not fixtures. If you change a fixture's start address or channel mode, or remove it, the sequence still sets the same channels; those values show under **Unpatched**. Open the sequence and move the values yourself. An [RGB matrix](rgb-matrix.md) follows the patch instead.
- An empty cell is not "keep the previous value": the channel plays as 0 in that step.
- Live mode and capture need the connection to the server, and capture only sees changes made elsewhere.
- Step fades blend all channels, including those that should switch instead of fade.
- The editor has no undo. **Back** without saving is the way to discard your changes.
