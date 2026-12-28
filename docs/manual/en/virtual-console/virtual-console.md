# Virtual Console

The **Virtual Console** tab is the control surface of your show. You place buttons that start functions or switch channels, sliders that set channel levels and frames that group them. You can spread them over several pages, play them with the mouse or touch in a pop-out window, and bind them to the pads and faders of a MIDI controller.

![The console in play mode: a frame with two sliders and two buttons, and two buttons that start functions](images/console-play.png)

## Contents

- [Edit mode and play mode](#edit-mode-and-play-mode)
  - [Pop-out window](#pop-out-window)
- [Save your changes](#save-your-changes)
- [Pages](#pages)
- [Add and arrange controls](#add-and-arrange-controls)
  - [Control types](#control-types)
  - [Select, move and resize](#select-move-and-resize)
  - [Copy and delete](#copy-and-delete)
- [Control properties](#control-properties)
  - [Colours](#colours)
  - [Font](#font)
- [Frames](#frames)
  - [Solo frames](#solo-frames)
- [Buttons](#buttons)
  - [Function buttons](#function-buttons)
  - [Stop-all button](#stop-all-button)
  - [Blackout button](#blackout-button)
  - [Channel buttons](#channel-buttons)
- [Sliders](#sliders)
- [Choose the channels of a control](#choose-the-channels-of-a-control)
- [Channels and running functions](#channels-and-running-functions)
- [MIDI](#midi)
  - [Bind a control](#bind-a-control)
  - [Several controllers](#several-controllers)
  - [LED feedback](#led-feedback)
- [Troubleshooting](#troubleshooting)
- [Limitations](#limitations)

## Edit mode and play mode

The **Virtual Console** tab is the editor. You arrange controls and change their settings here, but the controls do not react to clicks: a button cannot be pressed and a slider cannot be moved in the editor.

To use the controls, open the pop-out window. It shows the console in play mode: the same pages and controls, without the **Console** panel and without the icons that add or delete pages. Every control reacts to the mouse and to touch; MIDI works with or without a window.

The values live on the server, not in the window. A slider you move, a pad you press on a MIDI controller and a function that starts elsewhere show up in every open console window. Closing the window does not switch anything off; the lights keep their values. Flash buttons that you hold when the window loses its connection are released.

### Pop-out window

1. Open the **Virtual Console** tab.
2. Click the **Pop out** icon in the **Console** panel. The console opens in a separate window.
3. Switch pages with the tabs at the top. Click the **Fullscreen** icon at the right of the tabs to fill the screen.

The window plays only the console you have saved, see [Save your changes](#save-your-changes). Opening a project makes it the active project on the server, and only the active project's console plays, see [Projects](../projects/projects.md).

## Save your changes

Changes in the editor are drafts. Click **Save** at the bottom of the **Console** panel to store the whole console, all pages included. The button is greyed out while there is nothing to save.

- The lights only use saved settings. After saving, the message **Virtual console saved** appears. The server loads the new console at once; nothing needs to be restarted. Open pop-out windows reload themselves.
- If saving fails, the message **Failed to save virtual console** appears. A page without a name, or a slider whose **Lower limit** is above its **Upper limit**, cannot be saved.
- Controls you removed are released: the channels they set go back to 0.
- Unsaved changes are lost when you leave the tab or reload the page.

## Pages

A new project starts with one page, `Page 1`. Use pages to separate parts of a show, for example one page per scene or one for effects and one for dimmers.

- Click the **Add page** icon (the plus) next to the page tabs to add a page. It is named `Page 2`, `Page 3` and so on, and it is selected.
- Click a tab to show that page.
- To rename a page, click its tab and change **Page name** in the **Console** panel.
- To delete a page, click the **Delete page** icon (the cross) on its tab. It deletes the page and all its controls, without asking, and takes effect when you save. The cross only appears while the console has more than one page.

All pages share one **Width** and **Height** of the canvas (1 to 4096, default 1280 by 720). Click an empty spot of the canvas or a page tab to change them in the **Console** panel. A canvas that is larger than the window scrolls.

## Add and arrange controls

### Control types

The **Add control** list in the **Console** panel has these controls:

| Control            | What it does                                                                                               |
| ------------------ | ---------------------------------------------------------------------------------------------------------- |
| **Frame**          | Groups other controls under a title, see [Frames](#frames).                                                |
| **Button**         | Starts a function or sets channels while you hold it or until you press it again, see [Buttons](#buttons). |
| **Slider**         | Sets the level of channels, see [Sliders](#sliders).                                                       |
| **Audio triggers** | Lets sound drive channels and functions, see [Audio triggers](audio-trigger.md).                           |
| **Global tap**     | Taps the tempo for all running functions, see [Global tap](global-tap.md).                                 |
| **Global fade**    | Sets one fade time for every step, see [Global fade](global-fade.md).                                      |
| **Master dimmer**  | Dims the whole rig or the lights of its frame, see [Master dimmer](master-dimmer.md).                      |
| **Show**           | Starts and stops a show, see [Show](show-control.md).                                                      |

Drag an entry onto the canvas, or onto a frame to place it inside. The new control is selected, so you can set it up at once.

### Select, move and resize

- Click a control to select it. A selected control has an outline and eight handles. Click an empty spot of the canvas to select nothing.
- Drag a control to move it. While you drag a control over a frame, the frame is highlighted: dropping it there puts the control into the frame. Drag it out of the frame onto the canvas to take it out again.
- Drag a handle to resize the control. A control is at least 8 px wide and high.
- To place a control exactly, type its **X**, **Y**, **Width** and **Height** (in pixels) in the **Console** panel.

**Snap** in the **Console** panel sets the grid in pixels (1 to 128, default 1). While you drag, resize or drop a new control, positions and sizes snap to multiples of this value. Values you type are used as typed.

### Copy and delete

- Select a control and press Ctrl+C (Cmd+C on macOS), move the pointer to the target and press Ctrl+V. The copy keeps all settings, including channel and MIDI bindings, and its label gets ` (1)` appended. With a frame selected, the copy goes into that frame. Copying a frame copies what is in it.
- To delete a control, click **Delete control** in the **Console** panel or press Delete or Backspace. Deleting a frame deletes the controls in it.

The keyboard shortcuts do not work while the cursor is in a text field.

## Control properties

Select a control to change its properties in the **Console** panel. Which fields you see depends on the control:

- **Label**: the text on the control. A frame shows it as its title.
- **Font**: opens the font settings, see [Font](#font).
- **X**, **Y**, **Width** and **Height**: position and size in pixels. Inside a frame, the position counts from the top left corner of the area below the frame's title.
- **Background** and **Foreground**: see [Colours](#colours). A frame has no **Foreground**.
- **Border width** (0 to 32) and **Border color**: frames only.
- **Show title bar**: frames only, see [Frames](#frames).
- **Solo**: frames only, see [Solo frames](#solo-frames).
- The settings of the control type, described in the sections below.
- **MIDI input** and its fields, on every control except frames, see [MIDI](#midi).

### Colours

Click a colour field to pick a colour, or type a hex value such as `#228be6`. The list offers ten swatches of common lighting colours. **Foreground** is the colour of the label on a button and of the fill and handle of a slider.

### Font

Click the **Font** field to open the **Font** dialog. The field shows the current choice, for example `System UI · 16px · Semibold`.

- **Font family**: one of ten fonts, for example System UI, Arial or Roboto Condensed. Roboto Condensed, the font of QLC+, comes with the app and shows on every computer. The others only show if they are installed on the computer that shows the console; otherwise the browser takes a similar one.
- **Font size**: from 8 px to 72 px.
- **Font weight**: **Regular**, **Medium**, **Semibold** or **Bold**.

A preview shows your label in the chosen font. **Apply** takes the choice over, **Cancel** discards it.

## Frames

A **Frame** groups controls so that they stay together on the page. A frame has no function, no channels and no MIDI input of its own.

- Drag controls into the frame, or drop new controls from **Add control** onto it. Drop them below the title bar.
- Moving a frame moves everything in it. Resizing a frame does not resize its controls.
- Frames can contain frames, up to eight levels deep.
- **Label** is the title, **Background** the fill, and **Border width** and **Border color** draw the border.
- Switch off **Show title bar** to hide the title, while you edit and while you play. The content then starts at the top edge of the frame, so the controls in it move up by the height of the title bar.

### Solo frames

Switch on **Solo** to allow only one active button in the frame, for example for a row of colours. Switching a button on switches the others off, with the mouse, by touch and from a MIDI controller.

![The settings of a frame with Solo switched on](images/console-frame-settings.png)

A solo frame always has a red border, while you edit and while you play, even with **Border width** 0. The **Border color** you set cannot be changed meanwhile and applies again when you switch **Solo** off.

![A solo frame with a red border](images/console-solo-frame.png)

- Pressing the active button switches it off. Then no button is on.
- A **Flash** button switches the others off too. They do not come back when you let go.
- A function that both buttons use keeps running.
- A function with **Fade out on stop** fades out while the new one starts.
- A button also counts as on while something else runs all its functions, for example a [show](show-control.md). Pressing another button of the frame stops those functions too, also during the show.
- Buttons in a normal frame inside the solo frame belong to it. A solo frame inside a solo frame is a group of its own.
- Sliders, shows, audio triggers, Global tap, Global fade and **Blackout** buttons in the frame are not affected.
- If several buttons are on when you save **Solo**, they stay on until you switch the next one on.

## Buttons

A button starts one or more functions, sets channels, [stops everything](#stop-all-button) or [makes the rig dark](#blackout-button). For the first two, select the button, then choose under **Binding** in the panel next to the **Console** panel:

- **Function**: a function button.
- **Channels**: a channel button.

A button binds either channels or functions, never both. Switching **Binding** removes the other one.

**Button mode** decides how a press works:

- **Flash** (the default): the button is active while you hold it.
- **Toggle**: each press switches the button on or off.
- **Stop all**: a press ends everything that runs, see [Stop-all button](#stop-all-button). This mode has no **Binding** and no **Upper limit**.
- **Blackout**: a press makes the rig dark, the next one brings the light back, see [Blackout button](#blackout-button). This mode has no **Binding** and no **Upper limit** either.

A button looks pressed while it is active. A **Flash** or **Toggle** button without channels and without functions does nothing.

### Function buttons

Choose one or more functions under **Functions**, at most 32; type to search. The list contains all functions of the project: [sequences](../functions/sequence.md) and [RGB matrices](../functions/rgb-matrix.md). Switching **Binding** to **Function** preselects the first function.

![A button that starts two functions together](images/console-function-binding.png)

- **Flash**: all functions run while you hold the button and stop when you let go. A function that another button has started in the meantime keeps running.
- **Toggle**: a press starts the functions, the next press stops them. Letting go does nothing.

With several functions on a **Toggle** button:

- Switching on starts only the functions that are not running yet. A function that already runs, for example from another button, carries on without a restart.
- Switching off stops only the functions this button started. The others keep running.
- The button stays on until the last function it started has ended, for example when one of them is a **Single shot** sequence.
- If all its functions run but something else started them, for example another button or a [show](show-control.md), the button looks pressed too, and a press stops them all.

If you remove a function from a button that started it and click **Save**, that function stops. The functions of a button start together, but in no fixed order: if two of them set the same shutter or strobe channel, either one can win. **Upper limit** has no effect on a function button.

### Stop-all button

Set **Button mode** to **Stop all** for a button that ends everything at once and leaves only the light you choose. Under **Start after stopping**, pick the functions that run afterwards, at most 32, for example a base light. Without any, the button only stops.

![A stop-all button with the functions that start after stopping](images/console-stop-all.png)

A press stops:

- The [show](show-control.md), also a paused one. Its **Start when the show ends** functions do not start.
- All running functions, wherever they were started. A function with **Fade out on stop** fades out.
- All channel buttons; their channels go to 0. With a [global fade](global-fade.md) time above **Off**, a **Flash** button that is held fades out over that time.
- All [audio triggers](audio-trigger.md). They stay off until you switch them on again.

Sliders, master dimmers, the **Global fade** time and a tapped tempo stay as they are, and so do the values that **Live** in the sequence editor sends. A slider above 0 therefore keeps its channels lit, and a master dimmer at 0 keeps the lights dark, also for the functions that start after stopping. A [blackout](#blackout-button) stays on too.

- The functions under **Start after stopping** take over from the light of the show and the running functions without a dark moment. Light from channel buttons and audio triggers goes off at once.
- One of them that already runs carries on without a restart, unless the show or an audio trigger started it: then it starts again from its first step.
- Pressing again stops everything else once more; the button's own functions keep running. Letting go does nothing. To stop them too, use another button or a stop-all button without functions.
- The button looks pressed and its pad lights up while its functions run. Without functions, only while you hold it.
- Shutter and strobe channels can keep the last value of a function that was stopped, see [DMX View](../projects/dmx-view.md#how-manual-values-and-running-functions-combine). If a strobe goes on, add a function that sets the channel to its resting value.

Switching a button to **Stop all** removes its channels. Its functions stay and become the ones that start after stopping.

### Blackout button

Set **Button mode** to **Blackout** for a button that makes the whole rig dark at once and brings the same light back with the next press.

![Button mode set to Blackout](images/console-blackout.png)

- During a blackout, all intensity channels (dimmer, colours, white, UV and the like) of the patched fixtures are at 0. Other channels, such as shutter or movement, keep their values, and so do channels without a patched fixture.
- Shows, music, functions and audio triggers carry on in the dark, and you can move sliders and start functions. After the blackout you see the light as it is by then.
- A [Grandmaster](master-dimmer.md) you move during a blackout takes effect when it ends.
- There is one blackout for the whole rig. All blackout buttons look pressed and their pads light up while it is on, and each of them ends it.
- Letting go does nothing. The light goes and comes back at once, also with a [global fade](global-fade.md) time above **Off**.
- A [stop-all button](#stop-all-button) does not end a blackout.
- A blackout ends when you switch to another project, restart the server, or save the console without any blackout button.

Switching a button to **Blackout** removes its channels and functions.

### Channel buttons

Tick the channels the button sets, see [Choose the channels of a control](#choose-the-channels-of-a-control).

![The channels of a button: the Binding list, the fixtures and their channels](images/console-channel-binding.png)

- **Flash**: the channels are set to **Upper limit** while you hold the button and go back to 0 when you let go.
- **Toggle**: each press switches the channels between **Upper limit** and 0.

**Upper limit** is a DMX value from 0 to 255 (default 255). With a [global fade](global-fade.md) time above **Off**, a **Flash** button fades its channels up and down over that time.

![Button mode and upper limit of a button](images/console-button-settings.png)

## Sliders

A slider sets the level of the channels you tick for it, see [Choose the channels of a control](#choose-the-channels-of-a-control). Sliders have no **Binding**: they only set channels.

- **Orientation**: **Vertical** (the default) or **Horizontal**.
- **Value type**: **DMX** shows the DMX value; **Percentage** shows 0 to 100 %.
- **Lower limit** and **Upper limit**: the DMX values (0 to 255) at the two ends of the slider. With **DMX** the slider moves between these two values. With **Percentage**, 0 % is the lower limit and 100 % the upper limit. The lower limit must not be above the upper limit.

In the pop-out window, drag the slider, or click on its rail to jump there. With the slider focused, the arrow keys change the value by 1.

A slider whose lowest position still gives a value above 0, for example with **Lower limit** 50, holds its channels at that value from the moment the saved console loads, even before you touch it. On shutter, strobe and other channels that are not dimmer or colour, a running function wins over this lowest value, see [DMX View](../projects/dmx-view.md#how-manual-values-and-running-functions-combine). Limit the range to keep a dimmer from going fully dark or fully bright by accident.

## Choose the channels of a control

When you select a button with the binding **Channels**, or a slider, a panel opens between the canvas and the **Console** panel. It lists the fixtures patched in the project, see [Fixtures](../projects/fixtures.md).

- Each fixture is a row with its name, its number in brackets and a count such as `1/4` of its channels that the control uses. Click the row to open it.
- Each channel shows its DMX address and name, for example `1 · Dimmer`. Tick the channels the control sets. One control can set channels of several fixtures at once.
- **Clear assignments** removes all ticks.
- Without patched fixtures the panel says **No patched fixtures**.

Controls bind to a fixture and its channel, not to a DMX address. If you change the address of a fixture, the control follows it.

A channel that no longer exists, for example because you removed the fixture or changed its channel mode, shows **Unavailable** with a **Remove** button. The control ignores such a channel.

## Channels and running functions

The controls on the console set manual values. On intensity channels (dimmer, colours, white, UV and the like) the server takes the highest value of the manual values and of all running functions: highest takes precedence (HTP). On all other channels, such as shutter or strobe, a manual value above 0 wins over every function: latest takes precedence (LTP). The full rules are on the [DMX View](../projects/dmx-view.md#how-manual-values-and-running-functions-combine) page.

- On an intensity channel a slider raises the channel above what a function sets, but it does not lower it. A slider at 0 does not darken a channel that a function holds; stop the function for that.
- On other channels a control above 0 overrides running functions; back at 0 it hands the channel back to them.
- A manual value stays on its channel until the same control or another one sets it again, or until you delete the control.
- With several console controls on one channel, the last change counts. When you release a flash button or switch a toggle button off, the channel falls back to the highest value another control still holds.

To watch what your controls send, open the [DMX View](../projects/dmx-view.md).

## MIDI

You can operate buttons and sliders from a MIDI controller. MIDI works on the server, so it does not need a console window to be open, but it only uses the saved console.

### Bind a control

1. Connect the controller and assign it a MIDI mapping on the **Input/Output** tab, see [Input/Output](../projects/input-output.md). Mappings are described under [MIDI mappings](../catalog/midi-mappings.md).
2. Select the control in the editor.
3. Choose an entry under **MIDI input**. The list groups the entries by mapping and shows each as name and address, for example `Pad 1 (Note 0 / 56)`. It only lists mappings that you assigned to a controller of this project; without one it says **Assign a MIDI mapping to a controller on the IO tab first**. The cross clears the choice, together with the controller filter and your own LED feedback.
4. Click **Save**.

Instead of choosing, click **Learn** and press the pad or move the fader on the controller. The button reads **Press a control…** and the matching entry is selected as soon as the message arrives. **Learn** only finds entries of the mapping that is assigned to the controller you pressed.

![The MIDI fields of a button: MIDI input, MIDI controllers and its own LED feedback](images/console-midi-binding.png)

- A button counts as pressed while the value from the pad is above 0. **Flash** and **Toggle** behave as with the mouse.
- A slider takes the value of the fader or knob (0 to 127) across its whole range: from its lower to its upper limit, or from 0 to 100 %.
- Several controls may use the same entry.

### Several controllers

If several controllers use the same mapping, the field **MIDI controllers** appears once an entry is chosen. Select the controllers the control listens to. With none selected, the field reads **All controllers** and the control reacts to all of them. When you use **Learn** while several controllers share the mapping, the field is filled with the controller you pressed. Controllers are listed by their custom name, or by name and serial number. A controller without a serial number cannot be selected.

### LED feedback

A mapping entry can light the pad. The pad shows the state of its control:

- **Off**: the control is not active.
- **On**: the control has a value above 0, for example a button that is pressed or switched on.
- **Monitor**: only for function buttons. All functions of the button run, but something other than this button started them.

By default the control uses the LED colours of the mapping entry. Switch on **Own LED feedback** to set your own for this control. For **Off** and **On**, set the **Behavior (channel 0-15)** and the **Color (velocity 0-127)**; the lists show names when the mapping defines them, otherwise you enter numbers. How a mapping defines them is explained on the [MIDI mappings](../catalog/midi-mappings.md) page. Switch on **Monitor state: the function runs but was started elsewhere** to set a third look. The LED lights on the controllers selected under **MIDI controllers**; with none selected, on all controllers that use the mapping.

## Troubleshooting

| Problem                                          | What to check                                                                                                                          |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| Buttons and sliders do not react                 | You are in the editor. Open the pop-out window with the **Pop out** icon.                                                              |
| A change has no effect                           | Did you click **Save**? Only the saved console plays.                                                                                  |
| The slider moves but the fixture stays dark      | The fixture may also need a colour or its master dimmer. Open the [DMX View](../projects/dmx-view.md) to see the values that are sent. |
| Everything is dark, but functions run            | Is a [blackout](#blackout-button) on, or a [master dimmer](master-dimmer.md) at 0?                                                     |
| A slider does not darken a channel               | A running function holds the channel. Stop the function.                                                                               |
| A function button stays pressed                  | A function it started still runs, or all its functions run from elsewhere. Press a **Toggle** button again to stop them.               |
| A pad does nothing                               | Is the controller used and assigned a mapping on the **Input/Output** tab? Is an entry chosen and the console saved?                   |
| A pad controls the wrong control or several ones | Check **MIDI controllers**: with none selected, every controller that uses the mapping triggers the control.                           |

## Limitations

- Controls cannot be operated in the editor.
- Buttons react to the mouse, to touch and to MIDI, not to the keyboard. Sliders also react to the arrow keys.
- The server plays the console of the active project, as it was last saved. Unsaved changes do not play.
- A button binds channels or functions, not both.
- A canvas is at most 4096 px wide and high, controls nest up to eight levels deep, and **Snap** goes up to 128 px.
- There is no confirmation when you delete a page or a control. To discard unsaved changes, leave the tab.
