import { AppEventEmitter } from '@/events/app-event-emitter';
import { DmxSendService } from '@/io/dmx/dmx-send.service';
import { DmxUniverseService } from '@/io/dmx/dmx-universe.service';
import { FunctionPlaybackService } from '@/io/function-playback/function-playback.service';
import { ProjectFunctionType, SequenceDirection, SequenceRunOrder } from '@/projects/project-function';
import type { ProjectFixtureRepository } from '@/projects/repositories/project-fixture.repository';
import type { ProjectFunctionRepository } from '@/projects/repositories/project-function.repository';
import type { ProjectRepository } from '@/projects/repositories/project.repository';
import type { VirtualConsoleControl } from '@/projects/virtual-console';
import { EventEmitter2 } from 'eventemitter2';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { VirtualConsolePlaybackService } from './virtual-console-playback.service';

const PROJECT_ID = '11111111-1111-4111-8111-111111111111';
const FIXTURE_ID = '55555555-5555-4555-8555-555555555555';
const SHUTTER_ID = '66666666-6666-4666-8666-666666666666';
const FUNCTION_ID = '99999999-9999-4999-8999-999999999999';
const SHUTTER = 5;
const OPEN = 47;
const STROBE = 95;

const base = { x: 0, y: 0, width: 80, height: 80, label: 'Strobe', backgroundColor: '#000000' };
const slider: VirtualConsoleControl = {
  ...base,
  id: 'slider',
  type: 'slider',
  valueType: 'dmx',
  lowerLimit: OPEN,
  upperLimit: STROBE,
  channelBindings: [{ projectFixturePublicId: FIXTURE_ID, channelAssignmentPublicId: SHUTTER_ID }],
};
const flash: VirtualConsoleControl = {
  ...base,
  id: 'flash',
  type: 'button',
  buttonMode: 'flash',
  functionPublicIds: [FUNCTION_ID],
};

const project = {
  publicId: PROJECT_ID,
  virtualConsole: { pages: [{ id: 'page', name: 'Page 1', controls: [slider, flash] }] },
  projectFixtures: [
    {
      publicId: FIXTURE_ID,
      startAddress: 1,
      fixtureChannelMode: {
        fixtureChannelAssignments: [
          {
            publicId: SHUTTER_ID,
            channelNumber: SHUTTER,
            fixtureChannelDefinition: { preset: 'ShutterStrobeSlowFast' },
          },
        ],
      },
    },
  ],
};

const strobe = {
  publicId: FUNCTION_ID,
  properties: {
    type: ProjectFunctionType.Sequence,
    sequence: {
      direction: SequenceDirection.Forward,
      runOrder: SequenceRunOrder.Loop,
      steps: [{ fadeIn: 0, hold: 1000, fadeOut: 0, dmxValues: [{ channel: SHUTTER, value: STROBE }] }],
    },
  },
};

describe('Slider with a lower limit on a shutter that a function sets too', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  async function rig() {
    vi.useFakeTimers();
    const emitter = new AppEventEmitter(new EventEmitter2());
    const universe = new DmxUniverseService();
    const projects = {
      findOneByPublicIdWithFixtures: vi.fn().mockResolvedValue(project),
    } as unknown as ProjectRepository;
    new DmxSendService(emitter, universe).onModuleInit();
    const functions = { findOneByPublicId: vi.fn().mockResolvedValue(strobe) };
    const fixtures = { findManyByProjectId: vi.fn().mockResolvedValue([]) };
    new FunctionPlaybackService(
      functions as unknown as ProjectFunctionRepository,
      fixtures as unknown as ProjectFixtureRepository,
      projects,
      universe,
      emitter,
    ).onModuleInit();
    new VirtualConsolePlaybackService(projects, emitter).onModuleInit();
    emitter.emit('project.virtualConsoleUpdated', { projectPublicId: PROJECT_ID });
    await vi.advanceTimersByTimeAsync(0);

    const input = async (controlId: string, value: number) => {
      emitter.emit('virtualConsole.input', { controlId, value });
      await vi.advanceTimersByTimeAsync(0);
    };
    return { input, shutter: () => universe.getFrame()[SHUTTER] };
  }

  it('GIVEN the untouched slider WHEN a flash button is held and released THEN its function shows, then the slider again', async () => {
    const { input, shutter } = await rig();
    expect(shutter()).toBe(OPEN);

    await input('flash', 1);
    expect(shutter()).toBe(STROBE);

    await input('flash', 0);
    expect(shutter()).toBe(OPEN);
  });

  it('GIVEN the function runs WHEN the slider moves up and back down THEN it wins only while it is up', async () => {
    const { input, shutter } = await rig();
    await input('flash', 1);

    await input('slider', 70);
    expect(shutter()).toBe(70);

    await input('slider', OPEN);
    expect(shutter()).toBe(STROBE);
  });
});
