# 2D View and 3D View

The **3D View** tab shows your project as a 3D scene: the room, your patched fixtures and any objects you add, such as boxes and light stands. You size the room, place and aim the fixtures, and see their beams light up with the live DMX values. The **2D View** tab is not available yet.

![The Environment panel of the 3D View](images/views-environment.png)

## Contents

- [2D View](#2d-view)
- [3D View](#3d-view)
  - [Set up the environment](#set-up-the-environment)
  - [Place fixtures](#place-fixtures)
  - [Add scene objects](#add-scene-objects)
  - [Select, move and rotate in the scene](#select-move-and-rotate-in-the-scene)
  - [Camera](#camera)
  - [Save your changes](#save-your-changes)
  - [Live lights](#live-lights)
- [Limitations](#limitations)

## 2D View

The **2D View** tab only shows the message "This view is not available yet." Use the [3D View](#3d-view) to place fixtures.

## 3D View

Open the **3D View** tab. The scene is on the left. The panel on the right has three sections: **Environment**, **Scene objects** and **Fixtures**.

Positions are in meters. X runs across the width of the room, Y points up and Z runs along its length. The point (0, 0, 0) is the center of the floor. Rotations are in degrees.

### Set up the environment

Under **Environment**, choose what surrounds your fixtures:

- **Simple ground**: a flat ground slab and nothing else. This is the default for new projects.
- **Room**: a floor with a left, a right and a back wall. The front is open. Beams end at the walls.

Set **Width**, **Length** and **Height** of the room in meters. Each value goes from 0.1 to 200 m; a new project starts with 10 m × 8 m × 5 m. With **Simple ground**, **Height** has no effect on the scene. The camera moves to show the whole environment whenever you change the environment or a size.

Click **Save** to keep your changes, see [Save your changes](#save-your-changes).

### Place fixtures

The **Fixtures** section lists every fixture you patched in the [Fixtures](fixtures.md) tab. You cannot add or remove fixtures here.

1. Under **Selected fixture**, choose a fixture. The number in brackets is the fixture's number in order of DMX start address, the same as in the [DMX View](dmx-view.md).
2. Enter its **Position** and **Rotation** values, or move it in the scene, see [Select, move and rotate in the scene](#select-move-and-rotate-in-the-scene).
3. Click **Save** under **Environment**.

![Position and rotation of a selected fixture](images/views-fixture.png)

A fixture's beam points along its own front. Rotate the fixture until the beam points where you want. Use **Clear selection** (the cross in the field) to select nothing.

### Add scene objects

Scene objects stand in for things in your venue, for example a stage box or a light stand. They only appear in the 3D View; they do not change any DMX output. A beam ends where it hits a scene object.

1. Under **Scene objects**, choose an **Object type**:
   - "Box": a box you can resize. It starts 2 m wide, 0.5 m high and 1 m long.
   - "Light stand": a stand with a fixed size.
2. Click **Add to scene**. The object sits on the floor at the center of the room and is selected. It is named after its type: "Box 1", "Box 2" and so on.
3. Place it like a fixture: change **Position** and **Rotation**, or move it in the scene.

![Settings of a selected scene object](images/views-scene-object.png)

With an object selected under **Selected object**, you can:

- Change its **Name**. Press Enter or leave the field to apply it. The name must be unique in the project and is 1 to 255 characters long; otherwise you see "That name is already used in this project".
- Change its **Width**, **Length** and **Height** from 0.1 to 200 m. Only a box can be resized. For other objects the panel says "This object has a fixed size."
- Switch on **Scale** to get handles for resizing in the scene. **Scale** only appears for objects that can be resized.
- Click **Delete** to remove the object. It is deleted at once, without a question.

Adding, renaming and deleting an object take effect immediately. Position, rotation and size changes need **Save**.

### Select, move and rotate in the scene

Click a fixture or an object in the scene to select it. A selected item gets a yellow outline and a handle to move it.

- Hold Shift, Ctrl or Cmd while you click to add an item to the selection or remove it again. You can select fixtures and objects together.
- Click an empty spot to clear the selection.
- The scene shows "T Move" and "R Rotate" in its top left corner. Click the scene, then press T to show the handle for moving or R to show the handle for rotating. Drag the arrows or rings of the handle.
- With several items selected, the handle moves or rotates them all together around their common center.
- The side panel always shows the last item you selected: the **Position**, **Rotation** and size fields change only that item, and **Delete** removes only that object.

Changes you make in the scene appear in the fields of the side panel, and the other way round.

### Camera

- Drag with the left mouse button to turn the view around the scene.
- Drag with the right mouse button to move the view sideways.
- Turn the mouse wheel to zoom in and out.

A small axis indicator in the scene shows how the view is turned.

### Save your changes

Click **Save** under **Environment** to store the environment, the room size and the position, rotation and size of every fixture and object you changed. A message confirms "Environment saved". If something goes wrong you see "Failed to save environment".

Changes you did not save are lost when you leave the **3D View** tab.

### Live lights

Every fixture appears with its 3D model, or a generic model if it has none, and a cone for its beam. The beams follow the live DMX values, the same values you see in the [DMX View](dmx-view.md), so they react when a function, a console control or a show sends light. You do not need to save for this.

- Color: a fixture with red, green, blue, white, amber or UV channels mixes its beam from them. A fixture with a color wheel or macro channel takes the color of the range the value is in, if the range has a plain color name such as Red or Warm white.
- Brightness: a dimmer channel dims the beam. A fixture without light output shows no beam.
- Shutter and strobe: a closed shutter hides the beam. A strobe channel makes it flash between 1 and 20 times per second.
- Width: the beam uses the beam angle of the fixture.
- Length: a beam ends where it hits the floor, a wall of a **Room**, a scene object or another fixture.

## Limitations

- Changes to positions, rotations, sizes and the environment are lost if you leave the **3D View** tab without clicking **Save**.
- The **2D View** is not available yet.
- You add and remove fixtures in the [Fixtures](fixtures.md) tab, not in the 3D View.
