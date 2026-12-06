# Projects

A project holds everything for one lighting setup: its patched fixtures, functions, virtual console, shows and Input/Output devices. The project list is where you create, rename, delete and open projects, and where you move all projects to another computer as one file.

![The project list with three projects and the buttons to add, import and export projects](images/projects-list.png)

## Contents

- [Create a project](#create-a-project)
- [Rename a project](#rename-a-project)
- [Delete a project](#delete-a-project)
- [Open a project](#open-a-project)
  - [Project tabs](#project-tabs)
- [Export and import](#export-and-import)
  - [Export projects](#export-projects)
  - [Import projects](#import-projects)
- [Limitations](#limitations)

## Create a project

1. Click **Add project**.
2. Enter a **Name**.
3. Click **Add project** in the dialog, or press Enter.

![The dialog to add a project](images/projects-create.png)

The new project appears at the end of the list with its creation and update time (**Created at**, **Updated at**). The button stays disabled while the name is empty.

## Rename a project

1. Click the pencil icon (**Rename project**) at the end of the project's row.
2. Change the **Name**.
3. Click **Save**, or press Enter.

**Save** stays disabled until the name differs from the current one.

## Delete a project

1. Click the trash icon (**Delete project**) at the end of the project's row.
2. Confirm **Delete project?** with **Delete project**. **Cancel** keeps the project.

Deleting a project also deletes its fixtures, scene objects, functions and shows. You cannot undo it. To keep a copy first, use [Export projects](#export-projects).

## Open a project

Click a project's row. The project opens on its **Fixtures** tab, with the project name as the heading. Every tab has its own address, so you can bookmark a tab.

Opening a project makes it the active project on the server: its virtual console plays and its Input/Output devices connect. Only one project is active at a time.

### Project tabs

The tabs run along the top of a project, from left to right:

- **Fixtures**: patch fixtures with their channel mode and DMX address. See [Fixtures](fixtures.md).
- **Functions**: build and edit the project's functions. See [Sequence](../functions/sequence.md) and [RGB Matrix](../functions/rgb-matrix.md).
- **Universe View**: see which DMX addresses are patched and which are free. See [DMX View and Universe View](dmx-view.md).
- **DMX View**: the same live values, shown per fixture. See [DMX View and Universe View](dmx-view.md).
- **2D View**: shows "This view is not available yet."
- **3D View**: set up the room and place fixtures and scene objects. See [2D View and 3D View](views.md).
- **Virtual Console**: the control surface you play live. See [Virtual Console](../virtual-console/virtual-console.md).
- **Show manager**: time functions to music on a timeline. See [Show manager](../show-manager/show-manager.md).
- **Input/Output**: connect DMX interfaces, MIDI controllers, a sound input and an audio output. See [Input/Output](input-output.md).

![The project name above the project tabs](images/projects-tabs.png)

## Export and import

Export and import work on all projects at once. Use them to back up your projects or to move them to another computer.

### Export projects

Click **Export projects**. Your browser downloads `projects.zip`. It contains every project with its fixtures, scene objects, functions, virtual console, Input/Output settings and shows, and the audio of the shows. The file can be large: one hour of show audio takes about 690 MB.

The file does not contain the fixture catalog or the MIDI mappings, only references to them. To move projects to another computer, export the [fixtures](../catalog/fixtures.md) and the [MIDI mappings](../catalog/midi-mappings.md) there and import them first. Otherwise the project import fails for every fixture the catalog lacks, and MIDI controllers lose a mapping that does not exist there.

### Import projects

1. Click **Import projects**.
2. Choose a `projects.zip` that the app exported.

The button shows a spinner while the file uploads and imports. When it is done, the list updates and **Projects imported** appears with the file name.

An import matches each project in the file to an existing one by its ID or its name:

- A matching project is updated. Its fixtures, scene objects, functions, virtual console and Input/Output devices are replaced by those in the file, and so are its shows, together with their audio. Shows that are not in the file are deleted.
- A project without a match is added.
- Projects that are not in the file stay as they are.
- If the ID of a project in the file belongs to one project and its name to another, the import stops with an error and changes nothing.

If the import fails, a red notification gives the reason, for example that the file is not a valid zip file.

## Limitations

- Project names must be unique. **Add project** and **Rename project** fail if another project has the name.
- An import accepts only `.zip` files of at most 5 GB. Older exports as `.json` can no longer be imported.
- Export and import always cover all projects; you cannot pick single ones.
