# Fixture catalog

The fixture catalog lists every kind of light the app knows. Each entry, called a fixture, describes one model: its vendor, size and beam angle, its DMX channels and the channel modes it can run in. Open it with **Fixtures** in the navigation. The vendors that group the fixtures have their own page, **Fixture Vendors**.

You do not copy a catalog fixture into a project. You patch it: the project's [Fixtures tab](../projects/fixtures.md) picks a catalog fixture, a channel mode and a DMX address. Everything the catalog says about the channels, such as the presets, reaches the whole app from there.

![The fixture list with five fixtures from three vendors](images/fixtures-list.png)

## Contents

- [Fixture list](#fixture-list)
  - [Delete a fixture](#delete-a-fixture)
  - [Export and import](#export-and-import)
- [Add a fixture](#add-a-fixture)
- [General](#general)
- [Properties](#properties)
  - [Dimensions](#dimensions)
  - [Assets](#assets)
- [Channels](#channels)
  - [Channel definitions](#channel-definitions)
  - [Presets](#presets)
  - [Channel ranges](#channel-ranges)
  - [Import channel ranges](#import-channel-ranges)
- [Channel modes](#channel-modes)
- [Fixture vendors](#fixture-vendors)
- [Fixtures in projects](#fixtures-in-projects)
- [Limitations](#limitations)

## Fixture list

The page **Fixture list** shows one row per fixture.

| Column            | Shows                                                 |
| ----------------- | ----------------------------------------------------- |
| **Vendor**        | The vendor of the fixture.                            |
| **Name**          | The name of the fixture.                              |
| **Channel modes** | The names of its channel modes, in the order you set. |
| **Created at**    | When the fixture was created.                         |
| **Updated at**    | When it was last changed.                             |

Click a column header to sort by it; click again to reverse the order. The list starts sorted by **Vendor**. There is no search or filter. Click a row to open the fixture. The trash icon at the end of the row deletes it.

Above the table, **Add Fixture** creates a fixture, and **Import fixtures** and **Export fixtures** move fixtures in and out as a file.

### Delete a fixture

1. Click the trash icon at the end of the row.
2. Confirm **Delete fixture?** with **Delete fixture**. **Cancel** closes the dialog without deleting anything.

The notification **Fixture deleted** names the fixture. Deleting a fixture also deletes its channels, channel modes and uploaded files. A fixture that a project still uses cannot be deleted: the red message **Failed to delete fixture** appears and nothing changes. See [Fixtures in projects](#fixtures-in-projects).

### Export and import

**Export fixtures** downloads the whole catalog as the file `fixtures.json` and shows **Fixtures exported**. The file holds the format version (`schemaVersion`, currently 1), all vendors, and for every fixture its dimensions, its channel definitions with their ranges and presets, and its channel modes with their channel assignments. It holds the paths of uploaded pictures and models but not the files themselves.

**Import fixtures** reads such a file. Choose a `.json` file; **Fixtures imported** names the file when it worked.

- A vendor is matched by its name, then by its ID. Unknown vendors are created.
- A fixture is matched by its ID, then by its name. A match is updated in place: its properties, vendor, channel definitions with their ranges, and channel modes are replaced by what the file says. Channel definitions and modes that are not in the file are deleted. A fixture without a match is created. Fixtures that are not in the file stay as they are.
- The import is all or nothing. If anything in the file is wrong, nothing is imported and a red message appears: the reason from the server if there is one, otherwise **Failed to import fixtures**. Typical reasons are a different `schemaVersion`, an ID and a name that belong to two different fixtures, or a channel assignment that names a channel definition missing from the file.
- A channel mode that a project uses cannot be deleted. If the file lacks such a mode, the import fails.

If the file could not be created, **Failed to export fixtures** appears.

Use export and import to move the catalog to another installation or to edit many fixtures in a text editor. Keep the channel modes' names or IDs when you edit, so that projects stay linked to them.

## Add a fixture

1. Click **Add Fixture** on the **Fixture list** page. The page opens on the tab **General**.
2. Choose or enter the **Vendor name:** and enter the **Fixture name:**. See [General](#general).
3. Optionally fill in the tab **Properties**.
4. Optionally add channel definitions on the tab **Channels**.
5. Click **Save**. The notification **Fixture created successfully** appears and the new fixture opens.
6. Open the tab **Channel modes** and build the modes. The list of channel definitions to assign from only offers saved definitions, so click **Save** after you add channel definitions and before you assign them.

If something is wrong, **Failed to create fixture** appears and nothing is created, for example when the name is already in use.

Switching between the tabs keeps your unsaved changes. A single **Save** at the bottom right saves all four tabs together. The one exception is the files on the tab **Properties**: they are saved the moment you upload or remove them. See [Assets](#assets).

## General

The tab **General** has two fields, both required:

- **Vendor name:**: pick a vendor from the list or type to search it. To use a vendor that does not exist yet, type its name and choose `+ Create` followed by that name; the vendor is created when you save the fixture.
- **Fixture name:**: the name of the fixture. It must be unique in the whole catalog, not only for its vendor.

Both need at least 3 characters. If not, **Save** shows **Fixture name must be at least 3 characters long** or **Vendor name must be at least 3 characters long** under the field. The title of the page shows `Vendor / Fixture name`.

**Save** on an existing fixture shows **Fixture updated successfully**, or **Failed to update fixture** if the server refused something. If you change the vendor or the name, the folder with the fixture's uploaded files is renamed with it.

## Properties

The tab **Properties** holds the dimensions and the files of the fixture.

### Dimensions

![The tab Properties with the dimensions of an LED par](images/fixtures-properties.png)

Under **Dimensions**:

| Field          | Unit | Range            | Notes                                         |
| -------------- | ---- | ---------------- | --------------------------------------------- |
| **Weight**     | kg   | 0 to 10000       | Up to 2 decimals. May stay empty.             |
| **Width**      | m    | 0.001 to 100     | Up to 3 decimals. May stay empty.             |
| **Length**     | m    | 0.001 to 100     | Up to 3 decimals. May stay empty.             |
| **Height**     | m    | 0.001 to 100     | Up to 3 decimals. May stay empty.             |
| **Beam angle** | °    | 0.001 to 179.999 | Up to 1 decimal. A new fixture starts at 30°. |

The **Beam angle** is the full opening angle of the light cone. The [3D View](../projects/views.md) draws the beam of every patched fixture with it. The other values describe the fixture for you; the app does not use them elsewhere. A value outside the range is moved to the nearest limit when you leave the field.

### Assets

Under **Assets**, a fixture has three optional files:

| Asset          | Formats              | Used for                                                                    |
| -------------- | -------------------- | --------------------------------------------------------------------------- |
| **Picture**    | JPEG, PNG, WebP      | A photo of the fixture. Only this tab shows it for now.                     |
| **2D picture** | JPEG, PNG, WebP, SVG | A top-down symbol of the fixture. Only this tab shows it for now.           |
| **3D model**   | GLB, GLTF            | The fixture in the [3D View](../projects/views.md) and in the preview here. |

- Click **Upload** and choose a file. A file may be up to 20 MB. Other formats and empty files are refused with **Failed to upload asset**. A new upload replaces the old file of that kind.
- Click **Use default** to delete your file and show the app's generic picture, symbol or model again. The button is disabled while the default is in use.
- **Upload** and **Use default** work at once and do not need **Save**. Both are disabled while you add a new fixture; save it first.
- A fixture without its own files shows the defaults: a generic picture, a generic symbol and a generic model of an LED par.

The model should face along its +X axis: the beam leaves the fixture in that direction. An optional empty object named `BeamOrigin` in the model marks the point where the beam starts, for example the middle of the lens. Without it, the beam starts at the origin of the model.

## Channels

The tab **Channels** defines what the fixture's DMX channels do. Define each channel once here. The [channel modes](#channel-modes) then put them in order.

![The tab Channels with the channel definitions of an LED par and the ranges of the strobe channel](images/fixtures-channels.png)

### Channel definitions

On the left, **Channel Definitions** lists the channels of the fixture. Each row shows the icon of its preset and its name.

- To add a channel, type a name into **Add Channel Definition** and press Enter or click the plus icon. A new channel has the preset `Custom`. Names are unique within a fixture; a second one with the same name is refused with **Item already exists**.
- Click a row to select it. The right side then shows its **Preset** and its ranges.
- The pencil icon (**Rename**) renames a channel: Enter confirms, Escape cancels. Channel modes show the new name at once.
- Drag the handle at the left of a row to reorder the list. The order only sorts this list; the channel numbers come from the channel modes.
- The trash icon removes a channel from the list. See [Limitations](#limitations).

### Presets

The **Preset** tells the app what a channel does. Name the channel as you like: the app reads the preset, not the name. A preset is also what other features look for in a fixture.

| Preset                                            | For                                             | What the app does with it                                                                                                     |
| ------------------------------------------------- | ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `Custom`                                          | Anything else: pan, tilt, gobo, speed, program  | Nothing. Pencil icon. This is the default.                                                                                    |
| `IntensityRed`, `IntensityGreen`, `IntensityBlue` | Brightness of one colour of the RGB mix         | The 3D View mixes the beam colour from them. The [RGB Matrix](../functions/rgb-matrix.md) drives them. They fade out on stop. |
| `IntensityWhite`, `IntensityAmber`, `IntensityUV` | Brightness of a further colour                  | The 3D View mixes them into the beam colour. They fade out on stop.                                                           |
| `ColorMacro`                                      | A colour wheel or a channel with preset colours | The 3D View takes the beam colour from the range that holds the current value. See below.                                     |
| `IntensityMasterDimmer`, `IntensityDimmer`        | The overall brightness                          | The 3D View dims the beam; with several dimmers it multiplies them. They fade out on stop.                                    |
| `ShutterStrobeSlowFast`, `ShutterStrobeFastSlow`  | Shutter and strobe                              | The 3D View hides or flashes the beam. See below.                                                                             |

What the presets do in detail:

- Icons: The [DMX View and Universe View](../projects/dmx-view.md) show the icon of the preset next to every channel, and so do the lists of channels in the sequence editor and the virtual console. A coloured bar stands for the colours (red, green, blue, white, amber, UV), a light bulb for the dimmers, a palette for `ColorMacro`, an aperture for the shutter presets and a pencil for `Custom`.
- RGB Matrix: A fixture only appears in an [RGB Matrix](../functions/rgb-matrix.md) when its channel mode has exactly one `IntensityRed`, exactly one `IntensityGreen` and exactly one `IntensityBlue` channel. Dimmer and shutter channels are not set by the matrix.
- Fade out on stop: A [sequence](../functions/sequence.md#fade-out-on-stop) with **Fade out on stop** fades the channels whose preset starts with `Intensity` to 0. Channels with `Custom`, `ColorMacro` or a shutter preset keep their value until the fade is over. An RGB Matrix fades its red, green and blue channels the same way.
- Beam colour in the 3D View: A fixture with at least one colour intensity channel mixes the beam from them, scaled by the dimmers. A fixture without one takes the colour from its `ColorMacro` channel: the range that holds the current value is read by its description. A plain colour name, such as `Red` or `Warm white`, sets that colour. `Off`, `Blackout` and `Closed` make the beam dark. Any other description leaves the beam white.
- Shutter and strobe in the 3D View: Without ranges, a shutter channel is open for any value above 0. With ranges, the description of the range that holds the value decides: `closed`, `off` or `blackout` hides the beam; `no strobe` or `strobe off` keeps it steady; `strobe`, `pulse` or `random` flashes it between 1 and 20 times per second, faster towards the end of the range for `ShutterStrobeSlowFast` and slower for `ShutterStrobeFastSlow`. Any other description leaves the shutter open.

### Channel ranges

A channel range says what a stretch of DMX values 0 to 255 does, for example `10 - 249` is `Strobe, slow to fast`. Ranges are optional notes for you and for the presets above.

Under **Channel ranges**, the table lists the ranges of the selected channel by **DMX Start**, with the columns **DMX Start**, **DMX End** and **Description**.

- To add a range, fill in **DMX Start**, **DMX End** and **Description** above the table and click the plus icon. The values go from 0 to 255 and a description may have 1024 characters.
- The pencil icon (**Edit**) edits a row in place. The check icon (**Save**) or Enter confirms, the cross (**Cancel**) or Escape cancels.
- The trash icon deletes the range.
- A description is unique within a channel; a repeat is refused with **Item already exists**.
- The tab does not check that **DMX Start** is not above **DMX End**. The server does when you click **Save**, and refuses the whole save with **Failed to update fixture** if one range is wrong.

### Import channel ranges

To enter many ranges at once, click the upload icon (**Import**) next to the plus icon. The dialog **Import channel ranges** takes one range per line:

```
0 - 9 No strobe
10 - 249 Strobe, slow to fast
250 - 255 Random strobe
```

- A line is `DMX_START - DMX_END DESCRIPTION`. The spaces around the hyphen are optional. Empty lines are ignored.
- Both values go from 0 to 255, and the start must not be above the end.
- A wrong line shows a red message such as `Line 2: invalid format`. The same description twice in the text shows `Line 3: duplicate description`. **Import** stays disabled until the text has no errors.
- Descriptions that the channel already has are skipped with a yellow warning that lists them. If all are duplicates, nothing is added and a red message lists them.

The new ranges appear in the table. They are saved with **Save**.

## Channel modes

A channel mode is one way to run the fixture: a list of the channels in DMX order. Many fixtures have several, for example a mode with 3 channels (colour only) and one with 5 (colour, dimmer and strobe). A project picks one mode per patched fixture.

![The tab Channel modes with the modes 4ch and 5ch and the channels of 5ch](images/fixtures-channel-modes.png)

On the left, **Channel Modes** lists the modes. On the right, **Channel mode assignments** lists the channels of the selected mode in DMX order, numbered from 1.

- To add a mode, type a name into **Add new channel mode** and press Enter or click the plus icon. A name is unique within a fixture.
- The pencil icon (**Rename**) renames a mode. Drag the handle to reorder the modes; the column **Channel modes** of the **Fixture list** shows them in this order. The trash icon deletes the mode.
- To add a channel, open **Assign a channel definition** and choose a definition. It joins the mode as the last channel. You can type to search. You can assign one definition to several channels.
- Drag the handle of a channel to move it, or use the trash icon to remove it. The numbers close up: the first row is always channel 1.

The number of channels of a mode is its highest channel number. It sets how many DMX addresses a patched fixture takes. A mode without channels cannot be patched.

Click **Save** to keep your changes. The channel definitions to assign must be saved first, see [Add a fixture](#add-a-fixture).

## Fixture vendors

The page **Fixture vendor list** shows the vendors with the columns **Name**, **Created at** and **Updated at**.

- Click **Add vendor**, enter the **Name** and confirm with **Add vendor** or Enter. The notification **Vendor created** appears. If it fails, for example because the name exists, **Failed to create vendor** appears.
- The trash icon at the end of a row opens **Delete vendor?**. Confirm with **Delete vendor**; **Cancel** closes the dialog. **Vendor deleted** confirms. A vendor that still has fixtures cannot be deleted: **Failed to delete vendor** appears and nothing changes.

You can also create a vendor on the fly in the tab [General](#general) of a fixture. A vendor name is unique. The page has no search and you cannot rename a vendor there.

## Fixtures in projects

A project does not hold its own copy of a catalog fixture. It keeps a link to the fixture and the channel mode you chose in the project's [Fixtures tab](../projects/fixtures.md). What you change in the catalog therefore applies to every project at once:

- Names, presets, ranges and the order of channels change in the [DMX View and Universe View](../projects/dmx-view.md), the sequence editor and the [3D View](../projects/views.md) the next time you open the project.
- The beam angle and the 3D model apply to all patched fixtures of that kind in the 3D View.
- A project only stores the DMX channel numbers that a [sequence](../functions/sequence.md) sets. If you add, remove or move channels in a mode that a project uses, open its sequences and adjust them.
- A control of the [virtual console](../virtual-console/virtual-console.md) stays bound to its channel. If you move the channel within its mode, the control follows it. If you remove it from the mode, the control shows it as **Unavailable**.
- The catalog does not check the patch of the projects. If a mode gets more channels, the end address of the patched fixtures moves up and fixtures may then overlap. Check the **Fixtures** tab of your projects afterwards.

The catalog protects what a project uses:

- A fixture that a project has patched cannot be deleted. Remove it from the **Fixtures** tab of the project first. The app does not say which project uses it.
- A channel mode that a project has patched cannot be deleted. **Save** is refused with **Failed to update fixture**. Switch the project fixture to another mode first.
- A vendor that has fixtures cannot be deleted.

## Limitations

- The list has no search or filter, only sorting.
- The trash icon on the tab **Channels** only removes a channel definition from the list. The server does not delete it: after **Save** it is back in the list. Rename it, or leave it out of every channel mode, instead.
- Vendors cannot be renamed.
- Pictures, symbols and models are not part of the exported file. Upload them again on another installation.
- The tab **Properties** shows the **Picture** and the **2D picture** only for you; no other page uses them yet.
