# MIDI Mappings

A MIDI mapping describes one MIDI controller: which pad, button or fader sends which MIDI message, and which LED a pad has. With the mapping, you bind the controls of the [virtual console](../virtual-console/virtual-console.md#midi) to the hardware and the app lights the pads to show their state. Open **MIDI Mappings** in the navigation to manage the mappings.

![The list of MIDI mappings with the buttons to add, import and export](images/midi-mappings-list.png)

## Contents

- [What a mapping is](#what-a-mapping-is)
- [The mapping list](#the-mapping-list)
  - [Add a mapping](#add-a-mapping)
  - [Delete a mapping](#delete-a-mapping)
  - [Import and export](#import-and-export)
- [The mapping editor](#the-mapping-editor)
  - [Rename a mapping](#rename-a-mapping)
  - [Controls](#controls)
  - [Add or edit a control](#add-or-edit-a-control)
  - [Learn the address](#learn-the-address)
  - [LED feedback](#led-feedback)
- [LED palettes](#led-palettes)
- [Use a mapping](#use-a-mapping)
- [Limitations](#limitations)

## What a mapping is

A mapping is a catalog of the controls of one controller, for example the 64 pads and the faders of a pad controller. Each control has a name and a MIDI address, and optionally the LED messages that light it.

- Mappings are global. They do not belong to a project, and every project can use every mapping.
- A mapping is not a connection. It only describes the controller. You connect the controller to a project and assign the mapping on the **Input/Output** tab, see [Use a mapping](#use-a-mapping).
- Several controllers of the same model can share one mapping.

## The mapping list

The list shows each mapping with its **Name**, the number of **Controls**, **Created at** and **Updated at**. Click a row to open the editor.

### Add a mapping

1. Click **Add MIDI mapping**.
2. Type a **Name**. Each mapping needs a name that no other mapping uses.
3. Click **Add MIDI mapping**, or press Enter.

The editor of the new, empty mapping opens. If the name is taken, a red message says **Failed to create MIDI mapping**.

### Delete a mapping

1. Click the trash icon at the end of the row.
2. Confirm **Delete MIDI mapping?** with **Delete MIDI mapping**, or click **Cancel**.

A green message says **MIDI mapping deleted**. The mapping and all its controls are removed.

You cannot delete a mapping while a controller of any project uses it. The server refuses, and a red message says **Failed to delete MIDI mapping**. Open the **Input/Output** tab of each project that uses the mapping and choose another mapping or **None** first.

### Import and export

**Export MIDI mappings** downloads the file `midi-mappings.json` with all mappings: their controls, LED feedback and LED palettes. **Import MIDI mappings** reads such a file. Use both to back up your mappings or to move them to another computer.

An import changes the mappings in the file and nothing else; mappings that are not in the file stay as they are. For each mapping in the file:

- The app looks for a mapping with the same ID, or else with the same name. If it finds one, the import updates it: it takes the name and the LED palettes from the file, and replaces all controls with those of the file. The controls of the file keep their IDs.
- If there is none, the import adds the mapping.

A green message with the file name says **MIDI mappings imported**. If the import fails, nothing is imported, and a red message shows the reason from the server, for example that the file has an unsupported version or that a name, a MIDI address or an ID is already used by another mapping. If the file is no valid JSON, the message says **Failed to import MIDI mappings**.

Virtual console controls and project devices refer to mappings and controls by their IDs, not by name. Import the mappings before you import a project: a project import drops the assignment of a mapping that does not exist on the computer.

## The mapping editor

The editor shows the name of the mapping, its controls and, below them, the [LED palettes](#led-palettes).

![The editor of a mapping with four pads and two faders](images/midi-mapping-editor.png)

### Rename a mapping

Change the text in **Name** and click **Save**. The button is enabled once the name differs from the saved one. If the name is taken, a red message says **Failed to rename MIDI mapping**.

### Controls

The table lists the controls of the mapping with these columns:

- **Name**: the name you give the control.
- **Type**: **Button**, **Knob** or **Slider**.
- **MIDI address**: the message type, the channel and the note or controller number, for example `Note 0 / 56` for a note on channel 0 or `CC 0 / 48` for a controller.
- **LED feedback**: the LED values of the control as `behavior/color`, from the **Off** state to the **On** state, for example `6/0 → 6/21`. A dash means the control has no LED feedback.

Click the pencil icon (**Edit control**) to change a control. Click the trash icon (**Delete control**) to remove it; there is no confirmation. A mapping without controls says **No controls yet**.

### Add or edit a control

1. Click **Add control**, or the pencil icon of a control.
2. Enter a **Name**. The name is required.
3. Fill in the address, or use [Learn](#learn-the-address):
   - **Type**: **Button** for pads and buttons, **Knob** for rotary controls, **Slider** for faders. The type only describes the hardware; the app reads the control by its address.
   - **MIDI message**: `Note` for pads and buttons, `Control Change` for faders and knobs.
   - **Channel (0-15)**: the MIDI channel.
   - **Note / controller (0-127)**: the note number for `Note`, the controller number for `Control Change`.
4. If the control has an LED, switch on **LED feedback** and set it, see [LED feedback](#led-feedback).
5. Click **Save**, or **Cancel** to discard the changes.

![The dialog of a pad with its address and LED feedback](images/midi-entry-dialog.png)

Within a mapping, each name and each MIDI address can be used once. Otherwise a red message says **Failed to save control. Name and MIDI address must be unique.**

### Learn the address

You do not have to look up the address of a pad. Let the controller tell you:

1. In the dialog, click **Learn**. The button reads **Press a control…**.
2. Press the pad or move the fader on the controller.

The app fills in **MIDI message**, **Channel** and **Note / controller** and stops listening. Click the button again while it reads **Press a control…** to cancel. Pressing a pad sets **Type** to **Button**. A fader or knob sets `Control Change`; **Type** becomes **Slider** if it was **Button**, and stays as it is otherwise. **Learn** does not fill in the **Name**.

**Learn** needs a controller that the server has open:

1. Plug in the controller.
2. Open a project, then its **Input/Output** tab, and tick **Use** for the controller. Check that **Status** shows **Connected**. The mapping does not have to be assigned yet.
3. Keep that project open in the app. The server only reads the controllers of the project that you opened last.

If nothing happens when you press the pad, see [Limitations](#limitations).

### LED feedback

Pads with LEDs light up when the app sends them a MIDI message. The app sends a Note-On message to the note of the control: the channel of the message selects the LED **Behavior** and the velocity selects the **Color**. Which value means what depends on your controller; the programmer's manual of the controller lists them. Use [LED palettes](#led-palettes) to give the numbers names.

Switch on **LED feedback** in the dialog to set:

- **LED type**: **RGB LED** or **Single-color LED**. The type only decides which [palette](#led-palettes) the lists below use.
- **Off**: how the LED looks when the control is not active. A new control starts with behavior 0 and color 0.
- **On**: how it looks when the control has a value above 0, for example a pressed or switched-on button. A new control starts with behavior 0 and color 1.
- **Monitor**: switch on **Monitor state: the function runs but was started elsewhere** to set a third look, for function buttons whose function was started by something else. Without it, the LED shows **On** in that case.

For each state, set the **Behavior** (MIDI channel 0 to 15) and the **Color** (velocity 0 to 127). When the palette for the LED type has names, you choose them from a list; otherwise you enter numbers. A value that is not in the list reads `Custom (5)`, with the number.

The virtual console decides when a pad is **Off**, **On** or **Monitor**, see [LED feedback](../virtual-console/virtual-console.md#led-feedback) there. A control of the console can override the look of a mapping control with **Own LED feedback**.

The app sends a pad's LED message only when it changes, and sends all LED messages again when the controller's output opens, for example after you plug it in. Pads without a bound console control show the **Off** state. Only controls with the message `Note` get LED messages.

## LED palettes

A palette gives names to the numbers of the LED messages, so that you choose "Green" instead of remembering "21". The section **LED colors and behaviors** at the bottom of the editor has one palette for **RGB LED** and one for **Single-color LED**, each on its own tab.

![The LED palette of an RGB LED with behaviors and colors](images/midi-led-palettes.png)

Each palette has two tables:

- **Behaviors (channel 0-15)**: the names of the MIDI channels, for example `100%` or `Pulsing 1/4`. A palette holds up to 16.
- **Colors (velocity 0-127)**: the names of the velocities, for example `Green`. A palette holds up to 128. The optional **Swatch** is a `#RRGGBB` colour that is shown next to the name in the lists.

Click **Add** to add a row, enter the **Name** and the **Value**, and click the trash icon (**Remove**) to delete a row. A name is required and may have 64 characters at most. Click **Save LED colors** to save the palettes; a green message says **LED colors and behaviors saved**. The **Save** button at the top does not save them, and **Save LED colors** does not rename the mapping. A red message says **Failed to save LED colors and behaviors. Names are required and swatches must be #RRGGBB.** if a name is missing or a swatch has another format.

A palette only offers names. Controls store the numbers, so you can rename or delete a palette entry without changing a control. The names appear in the lists of the control dialog and in **Own LED feedback** of a virtual console control.

## Use a mapping

1. Create the mapping, or import it, and add its controls.
2. Open the project, then its **Input/Output** tab. Tick **Use** for the controller and choose the mapping under **MIDI mapping**, see [Input/Output](../projects/input-output.md#midi-mapping).
3. Open the **Virtual Console** tab, select a control and choose a control of the mapping under **MIDI input**, see [MIDI](../virtual-console/virtual-console.md#midi) in the virtual console. There you can also use **Learn** to pick the entry by pressing the pad.

Changes to controls apply at once; there is no need to reload the project. After you assign another mapping to a controller that is already connected, its LEDs follow the next time a control changes its state or you plug the controller in again.

## Limitations

- The app lights LEDs with Note-On messages only. A control with the message `Control Change` gets no LED feedback.
- **Learn** hears Note-On messages with a velocity above 0 and Control Change messages. It ignores Note-Off messages, and any other message.
- **Learn** needs a connected controller in the project that you opened last. A controller that is only plugged in, or in a project that is not open, is not heard.
- Deleting a control asks nothing, and cannot be undone.
- You cannot delete a mapping that a project still uses.
- The palettes name the numbers; they do not check them against your controller. The app does not know which behaviors and colors the controller supports.
