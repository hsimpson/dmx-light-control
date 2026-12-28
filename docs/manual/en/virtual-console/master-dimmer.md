# Master dimmer

The **Master dimmer** control is a fader that lies over the normal dimmers. It lowers the light without moving any other fader, so the mix stays the same when you raise it again. As a **Grandmaster** it dims the whole rig, as a **Submaster** only what its own frame controls.

## Contents

- [Add and configure the control](#add-and-configure-the-control)
- [Grandmaster and Submaster](#grandmaster-and-submaster)
- [What is dimmed](#what-is-dimmed)
- [Example: one master for a group of lights](#example-one-master-for-a-group-of-lights)
- [Limitations](#limitations)

## Add and configure the control

1. Open the **Virtual Console** tab.
2. Drag **Master dimmer** from **Add control** onto the canvas, or onto a frame for a Submaster of that frame, then click it to select it.
3. Choose its **Orientation**: **Vertical** or **Horizontal**.
4. Choose its **Mode**: **Grandmaster** or **Submaster**. A new control is a Grandmaster.
5. To use a fader or knob on a MIDI controller, choose it under **MIDI input**, as for a slider.
6. Click **Save**.

![The settings of a Master dimmer](images/master-dimmer-settings.png)

Move the fader in the pop-out window (the **Pop out** icon in the **Console** panel) or with the assigned MIDI control. The fader cannot be moved in the editor. It goes from 0 to 100%:

![A Master dimmer at 60%](images/master-dimmer-control.png)

## Grandmaster and Submaster

|                                              | Grandmaster                                                                      | Submaster                                                                        |
| -------------------------------------------- | -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| **Dims**                                     | The whole rig                                                                    | What the controls in its own frame put out, including frames inside it           |
| **Covers**                                   | Sliders, buttons, functions, shows, audio triggers and values set in other views | Sliders, buttons and audio triggers of the frame, and the functions they started |
| **Same light driven from outside the frame** | Dimmed                                                                           | Not dimmed                                                                       |

A Submaster that is not in a frame covers its whole page.

Several masters multiply: with a Submaster at 50% and a Grandmaster at 50%, the light is at 25%. The same applies to two masters of the same kind and to a Submaster in a frame inside another frame with a Submaster.

A function follows the Submaster of the control that started it last. If it fades out when it stops, it fades out from the dimmed level.

## What is dimmed

A master scales the intensity channels of patched fixtures: dimmers, red, green, blue, white, amber and UV. Shutter, strobe and colour macro channels keep their value, and so do channels no fixture is patched to.

The other faders and buttons keep showing their own values. The [DMX View](../projects/dmx-view.md) and the 3D View show the light as it is sent, with the masters applied.

## Example: one master for a group of lights

1. Create a frame, for example `Up lights`, with the sliders and buttons for these lights.
2. Drag a **Master dimmer** into the frame, set its **Mode** to **Submaster**, and save.
3. Open the pop-out window, raise the sliders in the frame and start a function with one of its buttons.
4. Lower the master to 50%: the sliders and the function of this frame are at half their level, all other lights stay as they are.
5. Raise it to 100%: the look is back as it was.

## Limitations

- A show ignores Submasters, also when you play it with a **Show** control in the frame. Only a Grandmaster dims it. The exception is a function that a control in the frame has already started when the show reaches it: it keeps running from the console and stays dimmed. **Stop running functions on start** in the show prevents this, except for functions the show lists under **Start when the show starts**.
- The position is not saved: a master is at 100% after every restart and when you switch to another project. Saving the console keeps it where it is.
- A fader on a MIDI controller takes effect only once you move it, so it may stand lower than the 100% the master starts with.
- When you delete a lowered master, the light it dimmed goes back to full level at once.
