# DMX View and Universe View

The **DMX View** and **Universe View** tabs show your patch the way the DMX interfaces receive it. **DMX View** lists every patched fixture with its channels and their current values, live. **Universe View** lays out all 512 channels of the DMX universe and shows which addresses are patched. Both views only display; you do not change values in them.

![The DMX View with three fixtures and the live value of each channel](images/dmx-view.png)

## Contents

- [DMX View](#dmx-view)
- [Universe View](#universe-view)
- [Live values](#live-values)
- [Set channel values by hand](#set-channel-values-by-hand)
- [How manual values and running functions combine](#how-manual-values-and-running-functions-combine)
- [Reload and lost connection](#reload-and-lost-connection)
- [Limitations](#limitations)

## DMX View

Open the **DMX View** tab. The view shows one box per fixture, ordered by DMX start address. Each box has:

- A title with the fixture name and its number in brackets, for example `LED Par [1]`. The numbers follow the order of the start addresses and are the same in **Universe View**. The boxes alternate between two tints.
- One cell per channel, in channel order. Each cell shows an icon for the channel type (dimmer, red, green, blue, white, amber, UV, colour macro, strobe or custom) and the channel's current value from 0 to 255.

Hover over a cell to see its DMX address, the manufacturer and the fixture, for example `5: Generic – LED Par`.

Without patched fixtures the view shows **No fixtures patched yet**. Patch fixtures on the **Fixtures** tab first, see [Fixtures](fixtures.md).

## Universe View

Open the **Universe View** tab. The view shows the 512 channels of the universe as squares, 24 per row, each with its DMX address.

![The first three rows of the Universe View with three patched fixtures](images/dmx-universe-view.png)

- A patched channel is tinted in the colour of its fixture and shows the channel type icon. The fixture name and number appear on its first channel. Neighbouring fixtures alternate between two tints.
- A fixture that runs past the end of a row continues at the start of the next row; the name is shown only on the first part.
- A free channel is grey. Hover over it to see `Channel` and its number. Hover over a patched channel to see its address, the manufacturer and the fixture, as in **DMX View**.

Use this view to see which addresses are taken and where a free block starts. The grid is also shown when no fixtures are patched; then every square is free. It shows no values: use **DMX View** for that.

## Live values

**DMX View** shows the values the server currently outputs on the universe. The server combines everything that drives a channel, see [How manual values and running functions combine](#how-manual-values-and-running-functions-combine), and sends each change to the app over a live connection. A value changes on screen as soon as it changes on the server; you do not refresh the page.

Everything that sets channels shows up here:

- Running functions, started from the Virtual Console or by a [show](../show-manager/show-manager.md).
- Controls on the Virtual Console, such as sliders and buttons, also when you operate them from a MIDI controller or from another browser window.

The server has one universe of 512 channels. It is the same for every project; each view reads the values at the addresses of the open project's fixtures. Whether a value reaches a lamp depends on the DMX interface you set up under **Input/Output**, see [Input/Output](input-output.md).

## Set channel values by hand

Neither view has controls for setting a channel. To set channels by hand and watch the result in **DMX View**:

- Use sliders and buttons on the **Virtual Console** that are bound to fixture channels, see [Virtual Console](../virtual-console/virtual-console.md).
- In the sequence editor of a function, switch on **Live**. The red badge **LIVE** appears and the fixtures show the selected step. Switch **Live** off and the editor sets its channels to 0 as manual values, so running functions and held values show again; a manual level a console control had set on those channels is cleared too. Stop running functions before you use **Live**: Live cannot darken a channel a function sets. If the connection to the server is lost, **Live** switches itself off and the editor shows **Live preview stopped because the DMX connection was lost.**

## How manual values and running functions combine

The server keeps one set of values per running function and one set of manual values: those from Virtual Console controls and from **Live**. How they combine depends on the kind of channel. The value in **DMX View** is the result.

- **Intensity channels** (dimmer, red, green, blue, white, amber, UV and the like): the highest value wins (highest takes precedence, HTP). A manual value raises such a channel above what a function sets, but it never lowers it. A function holds a dimmer at 100: a slider at 200 gives 200; moved back to 50 it gives 100 again. A slider at 0 does not darken it; to darken it, stop the function.
- **All other channels of the active project's fixtures** (shutter, strobe, colour macro, mode and the like): the latest takes precedence (LTP). A manual value above 0 wins. Without one, the function started last wins, even with a lower value. A manual value of 0 counts as no manual value. A slider at its lowest position whose **Lower limit** is above 0 gives way too: a running function wins over it, and without one the channel shows the slider's value again instead of a held value.
- **Held values**: when a function stops, its intensity values drop out of the mix at once, but its values on other channels stay until another function or a manual value sets them. Held values go back to 0 when a show stops (not when it pauses or jumps to a cue) and when you activate another project. Deleting a running function leaves none of its values held.
- Channels that no fixture of the active project uses mix by highest value.
- A manual value stays on its channel until a new manual value replaces it; stopping a function does not clear it.
- Several Virtual Console controls on the same channel do not mix by highest value: the last change counts, so a slider moved down also lowers what another slider set. Only releasing a flash button or switching a toggle off falls back to the highest level another control still holds.

## Reload and lost connection

The universe lives on the server, not in your browser.

- When you reload the page, all values read 0 for a moment. Then the server sends the current value of all 512 channels and the view shows them. Running functions and manual values are not affected by a reload.
- When the connection to the server is lost, **DMX View** keeps showing the last values it received and gives no sign that they are stale. The app reconnects by itself, first after half a second, then at longer intervals up to 8 seconds. On reconnect the server sends the full state again and the view catches up.
- Flash buttons that you hold when the connection is lost are released.
- A restarted server starts with all channels at 0: its running functions and manual values are gone.

## Limitations

- There is no connection indicator: after a lost connection **DMX View** shows frozen values until the app reconnects.
- The app outputs one universe of 512 channels.
