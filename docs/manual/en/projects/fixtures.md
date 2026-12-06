# Fixtures

The **Fixtures** tab lists the lights of a project and where each one sits in the DMX universe. Adding a fixture from the [fixture catalog](../catalog/fixtures.md) to the project is called patching: you choose the fixture, its channel mode and the DMX address of its first channel. Every other tab of the project, such as the functions, the virtual console and the views, uses this list.

![The Fixtures tab with five patched fixtures](images/fixtures-table.png)

## Contents

- [The table](#the-table)
- [Add a fixture](#add-a-fixture)
  - [Start address and overlaps](#start-address-and-overlaps)
- [Edit a fixture](#edit-a-fixture)
- [Remove a fixture](#remove-a-fixture)
- [What changes elsewhere](#what-changes-elsewhere)
- [Limitations](#limitations)

## The table

The table shows one row per patched fixture, sorted by **Start address**. Until you add a fixture it reads **No fixtures patched yet**.

| Column            | Shows                                                                                   |
| ----------------- | --------------------------------------------------------------------------------------- |
| **#**             | The row number in this table. It is not a DMX address.                                  |
| **Vendor**        | The vendor of the fixture in the catalog.                                               |
| **Fixture**       | The name of the fixture in the catalog.                                                 |
| **Channel mode**  | The channel mode you chose.                                                             |
| **Start address** | The DMX address of the fixture's first channel.                                         |
| **End address**   | The DMX address of its last channel.                                                    |
| **Channels**      | How many DMX channels the fixture uses: the highest channel number of its channel mode. |

At the end of each row, the pencil icon edits the fixture and the trash icon removes it.

## Add a fixture

1. Open the **Fixtures** tab and click **Add fixture**.
2. Under **Fixture**, choose a fixture from the catalog. The list shows the vendor and the name, for example `Generic – LED Par`. Type to search it.
3. Under **Channel mode**, choose how the fixture is set up. The list offers the channel modes of the chosen fixture that have at least one channel. It stays empty until you choose a fixture, and choosing another fixture clears the mode.
4. Enter the **Start address**.
5. Check the line below it. It shows the **Channels** the mode uses and the **End address**, for example `Channels: 3 · End address: 15`.
6. Click **Save**.

![The dialog to add a fixture](images/fixtures-add.png)

**Save** stays disabled until you have chosen a fixture and a channel mode and the address range is free. You can add the same catalog fixture as often as you like; each one needs its own address range.

### Start address and overlaps

- The **Start address** goes from 1 to 512 and is 1 in a new dialog.
- The fixture takes the channels from its start address up to its end address. The universe has 512 channels, so the end address cannot be higher than 512. The dialog does not check this: if the range is too long, **Save** is refused by the server and the red message **Failed to add fixture to project** appears.
- Two fixtures cannot share a DMX channel. Ranges that only touch are fine: a fixture on 1–4 and the next one on 5–8.
- If the range overlaps another fixture of the project, the dialog shows **This address range overlaps another fixture in the project** under the field and **Save** is disabled. The server checks this rule again.

![An address range that overlaps another fixture](images/fixtures-overlap.png)

## Edit a fixture

1. Click the pencil icon at the end of the row. The dialog is titled **Edit project fixture**.
2. Change the **Channel mode** or the **Start address**. The **Fixture** field is locked.
3. Click **Save**.

The same rules apply as when adding. The fixture's own old range does not count as an overlap, so you can move it by a few addresses or switch to another mode in place. If the new range is refused, the red message **Failed to update project fixture** appears and nothing changes. Editing keeps the fixture's position in the views.

## Remove a fixture

1. Click the trash icon at the end of the row.
2. Confirm **Remove fixture from project?** with **Remove fixture from project**. **Cancel** closes the dialog without removing anything.

This only removes the fixture from the project. The fixture stays in the catalog. A fixture you add again does not get its old position in the views back.

## What changes elsewhere

Editing or removing a fixture does not ask about the places that use it. What happens to them:

- **Universe View**, **DMX View** and **3D View** show the new list after you save. See [Views](views.md) and [DMX View and Universe View](dmx-view.md).
- **Virtual console**: controls that are bound to channels of a fixture follow its new **Start address** right away. After you remove the fixture, such a binding stays in the control but has no effect. The level a control last sent stays on the old channels until something else sets them, so set the control to 0 before you move or remove the fixture.
- **RGB matrix**: a matrix reads the patch when it starts, so it follows a new **Start address** the next time it runs. A cell whose fixture you removed stays dark. See [RGB Matrix](../functions/rgb-matrix.md).
- **Sequences**: a sequence stores the DMX channel numbers it sets, not the fixture. After you change a fixture's **Start address** or channel mode, or remove the fixture, the sequence still sets the same channels. Open it and adjust it, so that it drives the fixture where it sits now. See [Sequence](../functions/sequence.md).

## Limitations

- You cannot change the **Fixture** of a patched fixture. Remove it and add the other one.
- A catalog fixture without a channel mode that has at least one channel cannot be patched.
