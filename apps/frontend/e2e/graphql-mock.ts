import { Page } from '@playwright/test';

const now = '2026-01-01T00:00:00.000Z';

export const mockedFixture = {
  __typename: 'FixtureDto',
  publicId: 'fix-1',
  name: 'Spot 250',
  weight: null,
  width: null,
  length: null,
  height: null,
  beamAngle: 30,
  picturePath: null,
  picture2dPath: null,
  model3dPath: null,
  createdAt: now,
  updatedAt: now,
  fixtureVendor: {
    __typename: 'FixtureVendorDto',
    publicId: 'vendor-1',
    name: 'Acme Lights',
    createdAt: now,
    updatedAt: now,
  },
  fixtureChannelDefinitions: [],
  fixtureChannelModes: [
    {
      __typename: 'FixtureChannelModeDto',
      publicId: 'mode-8',
      name: '8ch',
      order: 0,
      createdAt: now,
      updatedAt: now,
      fixtureChannelAssignments: [
        {
          __typename: 'FixtureChannelAssignmentDto',
          publicId: 'assign-1',
          channelNumber: 1,
          createdAt: now,
          updatedAt: now,
          fixtureChannelDefinition: {
            __typename: 'FixtureChannelDefinitionDto',
            publicId: 'def-1',
            name: 'Dimmer',
            order: 0,
            preset: 'DIMMER',
            createdAt: now,
            updatedAt: now,
            fixtureChannelRanges: [],
          },
        },
      ],
    },
  ],
};

export const mockedProject = {
  __typename: 'ProjectDto',
  publicId: 'proj-1',
  name: 'Main Show',
  environmentType: 'SimpleGround',
  roomWidth: 10,
  roomLength: 8,
  roomHeight: 5,
  virtualConsole: {
    __typename: 'VirtualConsoleDto',
    schemaVersion: 1,
    width: 1280,
    height: 720,
    snap: 1,
    pages: [
      {
        __typename: 'VirtualConsolePageDto',
        id: '11111111-1111-4111-8111-111111111111',
        name: 'Page 1',
        controls: [],
      },
    ],
  },
  createdAt: now,
  updatedAt: now,
};

type MockedProjectFixture = {
  __typename: 'ProjectFixtureDto';
  publicId: string;
  startAddress: number;
  transform: number[];
  createdAt: string;
  updatedAt: string;
  fixture: {
    __typename: 'ProjectFixtureFixtureDto';
    publicId: string;
    name: string;
    model3dPath: string | null;
    beamAngle: number;
    fixtureVendor: {
      __typename: 'FixtureVendorDto';
      publicId: string;
      name: string;
    };
  };
  channelMode: {
    __typename: 'ProjectFixtureChannelModeDto';
    publicId: string;
    name: string;
    fixtureChannelAssignments: {
      publicId: string;
      channelNumber: number;
      fixtureChannelDefinition: { name: string; preset: string };
    }[];
  };
};

type MockedSequenceInput = {
  direction: string;
  runOrder: string;
  steps: { fadeIn: number; hold: number; fadeOut: number; dmxValues: { channel: number; value: number }[] }[];
  fixturePublicIds?: string[];
};

type MockedRgbMatrixInput = Record<string, unknown> & {
  alternate: Record<string, unknown>;
  gradient: Record<string, unknown>;
};

type MockedProjectFunction = {
  __typename: 'ProjectFunctionDto';
  publicId: string;
  name: string;
  type: 'Sequence' | 'RgbMatrix';
  rgbMatrix: Record<string, unknown> | null;
  sequence: null | {
    __typename: 'SequencePropertiesDto';
    direction: string;
    runOrder: string;
    steps: {
      __typename: 'SequenceStepDto';
      fadeIn: number;
      hold: number;
      fadeOut: number;
      dmxValues: { __typename: 'SequenceStepDmxValueDto'; channel: number; value: number }[];
    }[];
    fixturePublicIds: string[] | null;
  };
};

const toMockedRgbMatrix = (matrix: MockedRgbMatrixInput): Record<string, unknown> => ({
  __typename: 'RgbMatrixPropertiesDto',
  stopFadeOut: null,
  ...matrix,
  alternate: { __typename: 'AlternateSettingsDto', ...matrix.alternate },
  gradient: { __typename: 'GradientSettingsDto', ...matrix.gradient },
});

/** Two alternating colours per cell, enough for the editor preview to step. */
const mockedPreview = (width: number, height: number, colors: string[]): string[][] =>
  [0, 1].map(step => Array.from({ length: width * height }, (_, cell) => colors[(cell + step) % 2] ?? '#000000'));

const toMockedSequence = (sequence: MockedSequenceInput): MockedProjectFunction['sequence'] => ({
  __typename: 'SequencePropertiesDto',
  direction: sequence.direction,
  runOrder: sequence.runOrder,
  steps: sequence.steps.map(step => ({
    __typename: 'SequenceStepDto',
    fadeIn: step.fadeIn,
    hold: step.hold,
    fadeOut: step.fadeOut,
    dmxValues: step.dmxValues.map(entry => ({ __typename: 'SequenceStepDmxValueDto', ...entry })),
  })),
  fixturePublicIds: sequence.fixturePublicIds ?? null,
});

type MockedIoDevice = {
  kind: 'DmxSerial' | 'Midi';
  name: string;
  manufacturer: string | null;
  serial: string | null;
  vendorId: string | null;
  productId: string | null;
  usbLocation: string | null;
  midiMappingPublicId?: string | null;
};

export const mockedAvailableIoDevices: MockedIoDevice[] = [
  {
    kind: 'DmxSerial',
    name: 'FT232R USB UART',
    manufacturer: 'FTDI',
    serial: 'A50285BI',
    vendorId: '0403',
    productId: '6001',
    usbLocation: '3-10',
  },
  {
    kind: 'Midi',
    name: 'APC mini mk2',
    manufacturer: 'AKAI professional',
    serial: 'Ver00.10',
    vendorId: '09e8',
    productId: '004f',
    usbLocation: '3-9',
  },
];

const ioDeviceDto = (device: MockedIoDevice) => ({
  __typename: 'IoDeviceDto',
  customName: null,
  midiMappingPublicId: null,
  ...device,
});

const isPluggedIn = (device: MockedIoDevice) =>
  mockedAvailableIoDevices.some(
    available => available.name === device.name && available.serial === device.serial && available.kind === device.kind,
  );

type MockedMidiMappingEntry = {
  __typename: 'MidiMappingEntryDto';
  publicId: string;
  name: string;
  controlType: string;
  messageType: string;
  channel: number;
  number: number;
  feedback: { off: { behavior: number; color: number }; on: { behavior: number; color: number } } | null;
  ledType: string | null;
};

export const mockedMidiMapping = {
  __typename: 'MidiMappingDto',
  publicId: 'midi-1',
  name: 'APC mini mk2',
  createdAt: now,
  updatedAt: now,
  ledPalettes: { __typename: 'MidiLedPalettesDto', rgb: null, single: null } as unknown,
};

type MockedLedOption = { name: string; value: number; hex?: string | null };
type MockedLedPalette = { behaviors: MockedLedOption[]; colors: MockedLedOption[] } | null | undefined;

// Same shape as the server response, so Apollo can cache the saved palettes.
const ledPalettesDto = ({ rgb, single }: { rgb?: MockedLedPalette; single?: MockedLedPalette }) => {
  const palette = (value: MockedLedPalette) =>
    value
      ? {
          __typename: 'MidiLedPaletteDto',
          behaviors: value.behaviors.map(option => ({ __typename: 'MidiLedOptionDto', hex: null, ...option })),
          colors: value.colors.map(option => ({ __typename: 'MidiLedOptionDto', hex: null, ...option })),
        }
      : null;
  return { __typename: 'MidiLedPalettesDto', rgb: palette(rgb), single: palette(single) };
};

type MockedShow = {
  publicId: string;
  name: string;
  lightTracks: {
    id: string;
    name: string;
    clips: { id: string; functionPublicId: string; startMs: number; durationMs: number; followBeat: boolean }[];
  }[];
  cues: { id: string; name: string; ms: number }[];
};

// Audio clips need the backend's decoder, so mocked shows have none.
const showDto = (show: MockedShow) => ({
  __typename: 'ShowDto',
  publicId: show.publicId,
  name: show.name,
  durationMs: Math.max(
    0,
    ...show.lightTracks.flatMap(track => track.clips.map(clip => clip.startMs + clip.durationMs)),
  ),
  beatsMs: [],
  audioClips: [],
  lightTracks: show.lightTracks.map(track => ({
    __typename: 'ShowLightTrackDto',
    ...track,
    clips: track.clips.map(clip => ({ __typename: 'ShowLightClipDto', ...clip })),
  })),
  cues: show.cues.map(cue => ({ __typename: 'ShowCueDto', ...cue })),
});

export const mockGraphql = async (page: Page) => {
  const fixtures = [mockedFixture];
  const projects: (typeof mockedProject)[] = [{ ...mockedProject }];
  const projectFixtures: Record<string, MockedProjectFixture[]> = {
    [mockedProject.publicId]: [],
  };
  const projectFunctions: Record<string, MockedProjectFunction[]> = { [mockedProject.publicId]: [] };
  const projectIoDevices: Record<string, MockedIoDevice[]> = { [mockedProject.publicId]: [] };
  const projectMidiAnimations: Record<string, unknown[]> = {};
  let activeProjectPublicId: string | null = null;
  const midiMappings = [{ ...mockedMidiMapping, entries: [] as MockedMidiMappingEntry[] }];
  const shows: MockedShow[] = [];

  await page.route('**/graphql', async route => {
    if (route.request().method() === 'OPTIONS') {
      await route.fulfill({ status: 204 });
      return;
    }

    const postData = route.request().postDataJSON() as {
      operationName?: string;
      query?: string;
      variables?: {
        name?: string;
        publicId?: string;
        input?: {
          publicId?: string;
          name?: string;
          environmentType?: string;
          roomWidth?: number;
          roomLength?: number;
          roomHeight?: number;
          projectPublicId?: string;
          fixturePublicId?: string;
          channelModePublicId?: string;
          startAddress?: number;
          transform?: number[];
          channelModePublicId?: string;
          sequence?: MockedSequenceInput;
          rgbMatrix?: MockedRgbMatrixInput;
          type?: string;
          width?: number;
          height?: number;
          colors?: string[];
          ioDevices?: MockedIoDevice[];
          midiAnimations?: unknown[];
          midiMappingPublicId?: string;
          controlType?: string;
          messageType?: string;
          channel?: number;
          number?: number;
          feedback?: MockedMidiMappingEntry['feedback'];
          ledType?: string | null;
          ledPalettes?: { rgb?: MockedLedPalette; single?: MockedLedPalette };
          lightTracks?: MockedShow['lightTracks'];
          cues?: MockedShow['cues'];
        };
        document?: { schemaVersion: number; projects: { publicId?: string; name: string }[] };
      };
    };

    let body: unknown = { data: {} };
    // Matched by operationName first: their queries also contain the `project(publicId` / `updateProject` fallbacks below.
    if (postData.operationName === 'GetMidiMappings') {
      body = { data: { midiMappings } };
    } else if (postData.operationName === 'ExportMidiMappings') {
      body = { data: { exportMidiMappings: { schemaVersion: 1, mappings: midiMappings } } };
    } else if (postData.operationName === 'ImportMidiMappings') {
      const imported = { ...mockedMidiMapping, publicId: 'midi-imported', name: 'Imported APC', entries: [] };
      midiMappings.push(imported);
      body = { data: { importMidiMappings: { importedCount: 1, mappings: [imported] } } };
    } else if (postData.operationName === 'UpdateMidiMapping') {
      const input = postData.variables?.input;
      const mapping = midiMappings.find(candidate => candidate.publicId === input?.publicId);
      if (mapping) {
        mapping.name = input?.name ?? mapping.name;
        mapping.ledPalettes = input?.ledPalettes ? ledPalettesDto(input.ledPalettes) : mapping.ledPalettes;
      }
      body = { data: { updateMidiMapping: mapping ?? null } };
    } else if (postData.operationName === 'GetMidiMapping') {
      body = {
        data: { midiMapping: midiMappings.find(mapping => mapping.publicId === postData.variables?.publicId) ?? null },
      };
    } else if (postData.operationName === 'CreateMidiMapping') {
      const created = {
        ...mockedMidiMapping,
        publicId: `midi-${midiMappings.length + 1}`,
        name: postData.variables?.name ?? '',
        entries: [],
      };
      midiMappings.push(created);
      body = { data: { createMidiMapping: created } };
    } else if (postData.operationName === 'DeleteMidiMapping') {
      const index = midiMappings.findIndex(mapping => mapping.publicId === postData.variables?.publicId);
      if (index >= 0) midiMappings.splice(index, 1);
      body = { data: { deleteMidiMapping: { publicId: postData.variables?.publicId, deleted: index >= 0 } } };
    } else if (postData.operationName === 'AddMidiMappingEntry') {
      const input = postData.variables?.input;
      const mapping = midiMappings.find(candidate => candidate.publicId === input?.midiMappingPublicId);
      const entry: MockedMidiMappingEntry = {
        __typename: 'MidiMappingEntryDto',
        publicId: `entry-${(mapping?.entries.length ?? 0) + 1}`,
        name: input?.name ?? '',
        controlType: input?.controlType ?? 'Button',
        messageType: input?.messageType ?? 'Note',
        channel: input?.channel ?? 0,
        number: input?.number ?? 0,
        feedback: input?.feedback ?? null,
        ledType: input?.ledType ?? null,
      };
      mapping?.entries.push(entry);
      body = { data: { addMidiMappingEntry: entry } };
    } else if (postData.operationName === 'GetShows') {
      body = { data: { shows: shows.map(showDto) } };
    } else if (postData.operationName === 'AddShow') {
      const show: MockedShow = {
        publicId: `show-${shows.length + 1}`,
        name: postData.variables?.input?.name ?? '',
        lightTracks: [],
        cues: [],
        stopRunningFunctions: false,
        startFunctionPublicIds: [],
        endFunctionPublicIds: [],
      };
      shows.push(show);
      body = { data: { addShow: showDto(show) } };
    } else if (postData.operationName === 'UpdateShow') {
      const input = postData.variables?.input;
      const show = shows.find(candidate => candidate.publicId === input?.publicId);
      if (show) {
        show.name = input?.name ?? show.name;
        show.lightTracks = input?.lightTracks ?? show.lightTracks;
        show.cues = input?.cues ?? show.cues;
      }
      body = { data: { updateShow: show ? showDto(show) : null } };
    } else if (postData.operationName === 'DeleteShow') {
      const index = shows.findIndex(show => show.publicId === postData.variables?.publicId);
      if (index >= 0) shows.splice(index, 1);
      body = { data: { deleteShow: { publicId: postData.variables?.publicId, deleted: index >= 0 } } };
    } else if (postData.operationName === 'ActivateProject') {
      activeProjectPublicId = postData.variables?.publicId ?? null;
      body = { data: { activateProject: { __typename: 'ProjectDto', publicId: activeProjectPublicId } } };
    } else if (postData.operationName === 'GetProjectIoDevices') {
      const publicId = postData.variables?.publicId ?? mockedProject.publicId;
      body = {
        data: {
          project: {
            __typename: 'ProjectDto',
            publicId,
            ioDevices: (projectIoDevices[publicId] ?? []).map(ioDeviceDto),
            midiAnimations: projectMidiAnimations[publicId] ?? [],
          },
        },
      };
    } else if (postData.operationName === 'UpdateProjectMidiAnimations') {
      const publicId = postData.variables?.input?.publicId ?? mockedProject.publicId;
      projectMidiAnimations[publicId] = postData.variables?.input?.midiAnimations ?? [];
      body = {
        data: {
          updateProjectMidiAnimations: {
            __typename: 'ProjectDto',
            publicId,
            midiAnimations: projectMidiAnimations[publicId],
          },
        },
      };
    } else if (postData.operationName === 'AvailableIoDevices') {
      body = { data: { availableIoDevices: mockedAvailableIoDevices.map(ioDeviceDto) } };
    } else if (postData.operationName === 'ActiveIoDeviceStates') {
      const active = activeProjectPublicId ? (projectIoDevices[activeProjectPublicId] ?? []) : [];
      body = {
        data: {
          ioDevices: active.map(device => ({
            __typename: 'IoDeviceStateDto',
            midiMappingPublicId: null,
            handle: null,
            ...device,
            status: isPluggedIn(device) ? 'Connected' : 'Missing',
          })),
        },
      };
    } else if (postData.operationName === 'UpdateProjectIoDevices') {
      const publicId = postData.variables?.input?.publicId ?? mockedProject.publicId;
      projectIoDevices[publicId] = postData.variables?.input?.ioDevices ?? [];
      body = {
        data: {
          updateProjectIoDevices: {
            __typename: 'ProjectDto',
            publicId,
            ioDevices: projectIoDevices[publicId].map(ioDeviceDto),
          },
        },
      };
    } else if (postData.operationName === 'GetSceneObjectTypes' || postData.query?.includes('sceneObjectTypes')) {
      body = { data: { sceneObjectTypes: [] } };
    } else if (postData.operationName === 'GetProjects' || postData.query?.includes('projects {')) {
      body = { data: { projects: [...projects] } };
    } else if (postData.operationName === 'GetProjectVirtualConsole') {
      const project = projects.find(entry => entry.publicId === postData.variables?.publicId);
      body = { data: { projectVirtualConsole: project?.virtualConsole ?? null } };
    } else if (postData.operationName === 'GetProject' || postData.query?.includes('project(publicId')) {
      const publicId = postData.variables?.publicId ?? mockedProject.publicId;
      const project = projects.find(entry => entry.publicId === publicId);
      body = {
        data: {
          project: project
            ? {
                ...project,
                projectFixtures: projectFixtures[publicId] ?? [],
                projectFunctions: projectFunctions[publicId] ?? [],
                project3dObjects: [],
              }
            : null,
        },
      };
    } else if (postData.operationName === 'RgbMatrixPreview') {
      const input = postData.variables?.input;
      body = { data: { rgbMatrixPreview: mockedPreview(input?.width ?? 1, input?.height ?? 1, input?.colors ?? []) } };
    } else if (postData.operationName === 'AddProjectFunction') {
      const input = postData.variables?.input;
      const projectPublicId = input?.projectPublicId ?? mockedProject.publicId;
      const list = (projectFunctions[projectPublicId] ??= []);
      const created: MockedProjectFunction = input?.rgbMatrix
        ? {
            __typename: 'ProjectFunctionDto',
            publicId: `fn-${list.length + 1}`,
            name: input.name ?? '',
            type: 'RgbMatrix',
            sequence: null,
            rgbMatrix: toMockedRgbMatrix(input.rgbMatrix),
          }
        : {
            __typename: 'ProjectFunctionDto',
            publicId: `fn-${list.length + 1}`,
            name: input?.name ?? '',
            type: 'Sequence',
            sequence: toMockedSequence(input?.sequence ?? { direction: 'Forward', runOrder: 'Loop', steps: [] }),
            rgbMatrix: null,
          };
      list.push(created);
      body = { data: { addProjectFunction: created } };
    } else if (postData.operationName === 'UpdateProjectFunction') {
      const input = postData.variables?.input;
      const existing = Object.values(projectFunctions)
        .flat()
        .find(fn => fn.publicId === input?.publicId);
      if (existing && input?.name !== undefined) {
        existing.name = input.name;
      }
      if (existing && input?.sequence) {
        existing.sequence = toMockedSequence(input.sequence);
      }
      if (existing && input?.rgbMatrix) {
        existing.rgbMatrix = toMockedRgbMatrix(input.rgbMatrix);
      }
      body = { data: { updateProjectFunction: existing ?? null } };
    } else if (postData.operationName === 'CreateProject' || postData.query?.includes('createProject')) {
      const name = postData.variables?.name ?? 'New Project';
      const created: typeof mockedProject = {
        ...mockedProject,
        publicId: `proj-${projects.length + 1}`,
        name,
      };
      projects.push(created);
      projectFixtures[created.publicId] = [];
      body = { data: { createProject: created } };
    } else if (
      postData.operationName === 'UpdateProjectVirtualConsole' ||
      postData.query?.includes('updateProjectVirtualConsole')
    ) {
      const publicId = postData.variables?.input?.publicId;
      const existing = projects.find(project => project.publicId === publicId);
      if (existing && postData.variables?.input?.virtualConsole) {
        existing.virtualConsole = postData.variables.input.virtualConsole as typeof mockedProject.virtualConsole;
      }
      body = { data: { updateProjectVirtualConsole: existing ?? null } };
    } else if (postData.operationName === 'UpdateProject' || postData.query?.includes('updateProject')) {
      const publicId = postData.variables?.input?.publicId;
      const name = postData.variables?.input?.name;
      const existing = projects.find(project => project.publicId === publicId);
      if (existing && name) {
        existing.name = name;
      }
      if (existing) {
        if (postData.variables?.input?.environmentType !== undefined) {
          existing.environmentType = postData.variables.input.environmentType;
        }
        if (postData.variables?.input?.roomWidth !== undefined) {
          existing.roomWidth = postData.variables.input.roomWidth;
        }
        if (postData.variables?.input?.roomLength !== undefined) {
          existing.roomLength = postData.variables.input.roomLength;
        }
        if (postData.variables?.input?.roomHeight !== undefined) {
          existing.roomHeight = postData.variables.input.roomHeight;
        }
      }
      body = { data: { updateProject: existing ?? null } };
    } else if (postData.operationName === 'DeleteProject' || postData.query?.includes('deleteProject')) {
      const publicId = postData.variables?.publicId ?? mockedProject.publicId;
      const index = projects.findIndex(project => project.publicId === publicId);
      if (index >= 0) {
        projects.splice(index, 1);
      }
      body = { data: { deleteProject: { publicId, deleted: index >= 0 } } };
    } else if (postData.operationName === 'AddProjectFixture' || postData.query?.includes('addProjectFixture')) {
      const input = postData.variables?.input;
      const projectPublicId = input?.projectPublicId ?? mockedProject.publicId;
      const fixture = fixtures.find(entry => entry.publicId === input?.fixturePublicId) ?? mockedFixture;
      const mode =
        fixture.fixtureChannelModes.find(entry => entry.publicId === input?.channelModePublicId) ??
        fixture.fixtureChannelModes[0];
      const created: MockedProjectFixture = {
        __typename: 'ProjectFixtureDto',
        publicId: `pf-${(projectFixtures[projectPublicId]?.length ?? 0) + 1}`,
        startAddress: input?.startAddress ?? 1,
        transform: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
        createdAt: now,
        updatedAt: now,
        fixture: {
          __typename: 'ProjectFixtureFixtureDto',
          publicId: fixture.publicId,
          name: fixture.name,
          model3dPath: fixture.model3dPath,
          beamAngle: fixture.beamAngle,
          fixtureVendor: {
            __typename: 'FixtureVendorDto',
            publicId: fixture.fixtureVendor.publicId,
            name: fixture.fixtureVendor.name,
          },
        },
        channelMode: {
          __typename: 'ProjectFixtureChannelModeDto',
          publicId: mode?.publicId ?? 'mode-8',
          name: mode?.name ?? '8ch',
          fixtureChannelAssignments: mode?.fixtureChannelAssignments.map(assignment => ({
            publicId: assignment.publicId,
            channelNumber: assignment.channelNumber,
            fixtureChannelDefinition: {
              name: assignment.fixtureChannelDefinition.name,
              preset: assignment.fixtureChannelDefinition.preset,
            },
          })) ?? [
            {
              publicId: 'assign-1',
              channelNumber: 1,
              fixtureChannelDefinition: { name: 'Dimmer', preset: 'IntensityDimmer' },
            },
          ],
        },
      };
      projectFixtures[projectPublicId] = [...(projectFixtures[projectPublicId] ?? []), created];
      body = { data: { addProjectFixture: created } };
    } else if (postData.operationName === 'UpdateProjectFixture' || postData.query?.includes('updateProjectFixture')) {
      const input = postData.variables?.input;
      const instances = Object.values(projectFixtures).flat();
      const existing = instances.find(instance => instance.publicId === input?.publicId);
      if (existing) {
        if (input?.startAddress !== undefined) {
          existing.startAddress = input.startAddress;
        }
        if (input?.transform !== undefined) {
          existing.transform = input.transform;
        }
        if (input?.channelModePublicId) {
          const mode = mockedFixture.fixtureChannelModes.find(entry => entry.publicId === input.channelModePublicId);
          if (mode) {
            existing.channelMode = {
              __typename: 'ProjectFixtureChannelModeDto',
              publicId: mode.publicId,
              name: mode.name,
              fixtureChannelAssignments: mode.fixtureChannelAssignments.map(assignment => ({
                publicId: assignment.publicId,
                channelNumber: assignment.channelNumber,
                fixtureChannelDefinition: {
                  name: assignment.fixtureChannelDefinition.name,
                  preset: assignment.fixtureChannelDefinition.preset,
                },
              })),
            };
          }
        }
      }
      body = { data: { updateProjectFixture: existing ?? null } };
    } else if (postData.operationName === 'DeleteProjectFixture' || postData.query?.includes('deleteProjectFixture')) {
      const publicId = postData.variables?.publicId;
      let deleted = false;
      for (const [projectPublicId, instances] of Object.entries(projectFixtures)) {
        const index = instances.findIndex(instance => instance.publicId === publicId);
        if (index >= 0) {
          instances.splice(index, 1);
          projectFixtures[projectPublicId] = instances;
          deleted = true;
          break;
        }
      }
      body = { data: { deleteProjectFixture: { publicId, deleted } } };
    } else if (postData.operationName === 'ExportFixtures' || postData.query?.includes('exportFixtures')) {
      body = {
        data: {
          exportFixtures: {
            schemaVersion: 1,
            vendors: [],
            fixtures: [],
          },
        },
      };
    } else if (postData.operationName === 'ImportFixtures' || postData.query?.includes('importFixtures')) {
      body = { data: { importFixtures: { importedCount: 0, fixtures: [...fixtures] } } };
    } else if (postData.operationName === 'DeleteFixture' || postData.query?.includes('deleteFixture')) {
      fixtures.splice(0, fixtures.length);
      body = { data: { deleteFixture: { publicId: mockedFixture.publicId, deleted: true } } };
    } else if (postData.operationName === 'GetFixtureVendors' || postData.query?.includes('fixtureVendors')) {
      body = { data: { fixtureVendors: [{ ...mockedFixture.fixtureVendor }] } };
    } else if (postData.operationName === 'GetFixture' || postData.query?.includes('fixture(publicId')) {
      const publicId = postData.variables?.publicId ?? mockedFixture.publicId;
      body = { data: { fixture: fixtures.find(entry => entry.publicId === publicId) ?? null } };
    } else if (postData.operationName === 'GetFixtures' || postData.query?.includes('fixtures {')) {
      body = { data: { fixtures: [...fixtures] } };
    }

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(body),
    });
  });
};
