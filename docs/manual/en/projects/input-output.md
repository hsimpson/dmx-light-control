# Input/Output

The **Input/Output** tab of a project connects the project to the hardware around it: the USB interfaces that send DMX to your lights, MIDI controllers, a sound input for [Audio triggers](../virtual-console/audio-trigger.md) and an audio output for [shows](../show-manager/show-manager.md). Each project keeps its own list of devices. The app finds the plugged-in devices for you; you only choose which of them the project uses.

![The Input/Output tab with a DMX interface, a MIDI controller, a sound input and an audio output](images/io-overview.png)

## Contents

- [Add and remove devices](#add-and-remove-devices)
- [DMX outputs](#dmx-outputs)
- [MIDI controllers](#midi-controllers)
  - [Custom name](#custom-name)
  - [MIDI mapping](#midi-mapping)
  - [LED animations](#led-animations)
- [Sound input](#sound-input)
  - [Level meter](#level-meter)
- [Audio output](#audio-output)
- [Device status](#device-status)
  - [How devices are recognised](#how-devices-are-recognised)
  - [When a device is unplugged](#when-a-device-is-unplugged)
- [Limitations](#limitations)

## Add and remove devices

The tab has four tables: **DMX outputs**, **MIDI controllers**, **Sound input** and **Audio output**. Each table lists the devices of its kind that the project uses, followed by the devices that are plugged in but not used yet. Plug in a device and it appears within a few seconds; there is no need to reload the page.

1. Open the project and click the **Input/Output** tab.
2. Find your device in its table and tick **Use**.
3. Check that **Status** shows **Connected**.

To stop using a device, remove the tick in **Use**. The device is removed from the project; if it is still plugged in, it stays in the table without the tick. Every change is saved at once; there is no **Save** button. If saving fails, a red message says **Could not save the devices.**

Each table has these columns:

- **Use**: whether the project uses the device.
- **Device**: the name the device reports.
- **Manufacturer**, **Serial number** and **USB port**: what the app uses to recognise the device again (see [How devices are recognised](#how-devices-are-recognised)). They stay empty where the system gives no such detail.
- **Status**: see [Device status](#device-status).

The tables for MIDI controllers and the sound input have extra columns, described below. A table without any device says **No devices connected or configured**.

The server connects the devices of the project you have open. If it cannot, a red message says **Could not connect the input/output devices of this project.**

## DMX outputs

This table lists USB DMX interfaces that show up as a serial port, for example FTDI-based adapters. Tick **Use** for each interface that should send DMX.

The project has one DMX universe of 512 channels. Every interface you tick sends the same universe, so a second interface repeats the first one; it does not add 512 more channels.

## MIDI controllers

Tick **Use** for each MIDI controller the project uses. The columns **Custom name** and **MIDI mapping** can only be edited once a controller is used.

### Custom name

Type a name into **Custom name** to label a controller, for example to tell two identical controllers apart. While the field is empty, it shows the device name as a hint. The name is saved when you leave the field and is at most 64 characters long. Clear the field to remove the name. The name has no effect on how the device is recognised; [LED animations](#led-animations) use it to find the controller.

### MIDI mapping

A MIDI mapping tells the app which pad, button or fader of a controller sends which message, and which LED it has. Choose the mapping of your controller under **MIDI mapping**; **None** leaves the controller without one. Click the cross in the field to clear the choice. The mapping is needed for the controller to work with the virtual console, for example for the **MIDI input** of a control. Several controllers may use the same mapping. How to create mappings is described on the [MIDI mappings](../catalog/midi-mappings.md) page.

### LED animations

An LED animation is a small light show on the pads of your MIDI controllers, just for fun. It can run across several controllers at once, for example as text scrolling from one controller to the next. Each project keeps its own animations.

![The LED animation controls below the MIDI controllers](images/io-midi-animations.png)

Pick an animation under **LED animation** and click **Start**. All pads of the controllers that take part go dark, then the animation plays once. Afterwards the pads show the console state again. **Stop** ends the animation at once. Only one animation plays at a time; starting another one ends the first. Switching to another project also ends it. Controllers that are not part of the animation keep showing the console state.

A controller takes part if its [custom name](#custom-name) matches a controller name in the animation and it is connected. Controllers without a custom name never take part. If two controllers have the same custom name, both play the same part.

#### Edit animations

**Edit animations** opens the animations of the project as a JSON list. **Save** stores the whole list; **Cancel** discards your changes. If the text is not a JSON list, the editor shows **Not a valid JSON list of animations**. If an animation breaks a rule from the table below, the app shows the error and keeps the saved list.

![The editor with one animation](images/io-midi-animations-editor.png)

```json
[
  {
    "name": "Marquee HELLO",
    "frameMs": 120,
    "colors": [
      { "key": "r", "color": 5, "behavior": 6 },
      { "key": "w", "color": 3, "behavior": 6 }
    ],
    "controllers": [
      { "name": "APC left", "x": 0, "y": 0, "pads": [[56, 57, 58, 59, 60, 61, 62, 63]] },
      { "name": "APC right", "x": 8, "y": 0, "pads": [[56, 57, 58, 59, 60, 61, 62, 63]] }
    ],
    "frames": [["r...r.wwww......"], ["...r...r.wwww..."]]
  }
]
```

All controllers of an animation share one canvas of rows and columns. Each frame is a picture of the whole canvas: one string per row, one character per pad.

| Field         | Meaning                                                                                                                                                                                                                                      |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`        | Name in **LED animation**; 1 to 64 characters, unique in the project.                                                                                                                                                                        |
| `frameMs`     | How long each frame is shown, 20 to 10000 milliseconds.                                                                                                                                                                                      |
| `colors`      | The LED looks the frames use: `key` is one character (not `.`, each key once), `color` is the Note-On velocity 0 to 127 and `behavior` the Note-On channel 0 to 15, as in the LED feedback of a [MIDI mapping](../catalog/midi-mappings.md). |
| `controllers` | `name` is the custom name of the controller, `x` and `y` are the canvas column and row of its top-left pad. `pads` lists the note numbers (0 to 127) of its pads row by row from the top; `null` leaves a gap.                               |
| `frames`      | At least one frame. `.` is an unlit pad, every other character must be a `key` from `colors`. Missing rows or characters are unlit; characters beyond the canvas are ignored.                                                                |

A project holds at most 64 animations, an animation at most 16 controllers, 32 colors and 10000 frames.

## Sound input

The sound input is the signal the [Audio triggers](../virtual-console/audio-trigger.md) control listens to. Tick **Use** for the sound card or microphone.

A new sound input starts as **Mono**. Under **Channels**, choose:

- **Mono**: one channel.
- **Stereo**: two channels. The option is greyed out when the device has only one input channel.

The change is saved at once.

### Level meter

While the sound input is **Connected**, the **Level** column shows how loud the signal is: one bar for **Mono**, two bars for **Stereo** (left channel on top, right channel below). Use it to check that the signal arrives and is not too quiet or too loud.

![The sound input with channel selection and level meter](images/io-sound-input.png)

The meter shows the peak level on a decibel scale from -60 dBFS (empty) to 0 dBFS (full). The bar is green, turns yellow from 80 % and red from 95 %, which means the signal is close to clipping. Lower the volume at the source in that case; the app has no gain setting.

## Audio output

The audio output is the sound card or speaker on which the server plays the music of [shows](../show-manager/show-manager.md). Tick **Use** for the device. The table has no extra columns. Without an audio output, a show still plays its lights.

## Device status

The **Status** column shows whether the server found the device and opened it:

| Status                                              | Meaning                                                                                                      |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| **Connected**                                       | The device is plugged in, recognised and in use.                                                             |
| **Not connected**                                   | The project uses the device, but it is not plugged in, or it is plugged in and the server could not open it. |
| **Ambiguous: identical devices on other USB ports** | Several identical devices are plugged in and the app cannot tell which one the project means.                |

Devices that the project does not use have no status.

### How devices are recognised

The project remembers a device by its name, manufacturer, serial number and kind. It does not remember a system path, so the device is found again after a restart or when another device changes the system's numbering. The **USB port** only decides between identical devices:

1. A device with the same data on the same USB port is used first.
2. If the device is plugged in on another port and no identical device is plugged in besides it, the app still uses it. You may move a device to another port.
3. If two or more identical devices are plugged in and none sits on the remembered port, the status is **Ambiguous: identical devices on other USB ports** and the app uses none of them.

![A DMX interface with the status Ambiguous next to two identical interfaces](images/io-ambiguous.png)

To fix an ambiguous device, plug it into the port shown under **USB port**, or unplug the others. Alternatively remove the tick in **Use** and tick the device you mean.

Some devices carry less detail:

- A sound input and an audio output are recognised by name only. They have no manufacturer, serial number or USB port.
- Where the system gives no USB details for a MIDI controller, it is recognised by its name only, too.
- An APC mini mk2 reports its own serial number, so two of them can be told apart.

### When a device is unplugged

- Within a few seconds, the status changes to **Not connected** and the server stops using the device. The other devices keep working.
- The device stays in the table with its tick, so the project remembers it.
- When you plug the device in again, even on another port, it connects by itself. There is no need to reload the page or to tick **Use** again.
- Without a connected audio output a show plays only its lights, timed by the clock instead of the music.
- The level meter of a sound input is only shown while the device is **Connected**.

If you remove the tick on an unplugged device, it disappears from the table, because it is neither used nor plugged in.

## Limitations

- A project has one sound input and one audio output. Ticking **Use** for another device replaces the current one.
- A sound input or an audio output is recognised by name only. Two identical sound cards show as **Ambiguous: identical devices on other USB ports**.
- All DMX interfaces send the same universe.
