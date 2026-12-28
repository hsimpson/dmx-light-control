import { AppEventEmitter } from '@/events/app-event-emitter';
import { DmxSendService } from '@/io/dmx/dmx-send.service';
import { DmxUniverseService } from '@/io/dmx/dmx-universe.service';
import {
  AlternateAlign,
  AlternateOrientation,
  GradientOrientation,
  GradientPreset,
  ProjectFunctionType,
  RgbMatrixPatternKind,
  SequenceDirection,
  SequenceRunOrder,
} from '@/projects/project-function';
import type { ProjectRepository } from '@/projects/repositories/project.repository';
import { ProjectFixtureRepository } from '@/projects/repositories/project-fixture.repository';
import { ProjectFunctionRepository } from '@/projects/repositories/project-function.repository';
import { EventEmitter2 } from 'eventemitter2';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FunctionPlaybackService, ltpChannelsOf } from './function-playback.service';

const FUNCTION_ID = '11111111-1111-4111-8111-111111111111';

function sequenceRow(runOrder: SequenceRunOrder, hold = 1000) {
  return {
    publicId: FUNCTION_ID,
    type: ProjectFunctionType.Sequence,
    properties: {
      type: ProjectFunctionType.Sequence,
      sequence: {
        direction: SequenceDirection.Forward,
        runOrder,
        steps: [{ fadeIn: 0, hold, fadeOut: 0, dmxValues: [{ channel: 4, value: 80 }] }],
      },
    },
  };
}

const PAR_ID = '22222222-2222-4222-8222-222222222222';

function matrixRow() {
  return {
    publicId: FUNCTION_ID,
    projectId: 7,
    type: ProjectFunctionType.RgbMatrix,
    properties: {
      type: ProjectFunctionType.RgbMatrix,
      rgbMatrix: {
        width: 1,
        height: 1,
        cells: [PAR_ID],
        pattern: RgbMatrixPatternKind.Alternate,
        alternate: {
          orientation: AlternateOrientation.Horizontal,
          align: AlternateAlign.Start,
          blockSize: 1,
          offset: 0,
        },
        gradient: { preset: GradientPreset.Rainbow, size: 1, orientation: GradientOrientation.Horizontal },
        colors: ['#ff0080', '#000000'],
        fadeIn: 0,
        hold: 1000,
        direction: SequenceDirection.Forward,
        runOrder: SequenceRunOrder.Loop,
      },
    },
  };
}

describe('FunctionPlaybackService', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  function build() {
    vi.useFakeTimers();
    const functions = {
      findOneByPublicId: vi.fn(),
    };
    // A fixture at address 1: channel 1 is its dimmer, channel 4 its shutter (LED off below 32).
    const fixtures = {
      findManyByProjectId: vi.fn().mockResolvedValue([
        {
          startAddress: 1,
          fixtureChannelMode: {
            fixtureChannelAssignments: [
              { channelNumber: 1, fixtureChannelDefinition: { preset: 'IntensityMasterDimmer' } },
              { channelNumber: 4, fixtureChannelDefinition: { preset: 'ShutterStrobeSlowFast' } },
            ],
          },
        },
      ]),
    };
    const universe = new DmxUniverseService();
    const listeners = new Map<string, (payload: never) => void>();
    const states: string[][] = [];
    const eventEmitter = {
      on: (event: string, listener: (payload: never) => void) => {
        listeners.set(event, listener);
      },
      emit: (event: string, payload: never) => {
        if (event === 'function.state') {
          states.push((payload as { running: string[] }).running);
        }
        listeners.get(event)?.(payload);
        return true;
      },
    };
    const service = new FunctionPlaybackService(
      functions as unknown as ProjectFunctionRepository,
      fixtures as unknown as ProjectFixtureRepository,
      { findOneByPublicIdWithFixtures: vi.fn() } as unknown as ProjectRepository,
      universe,
      eventEmitter as unknown as AppEventEmitter,
    );
    service.onModuleInit();
    return { service, functions, fixtures, universe, listeners, states };
  }

  function fadingRow(stopFadeOut: number, fadeIn = 0) {
    return {
      ...sequenceRow(SequenceRunOrder.Loop),
      projectId: 7,
      properties: {
        type: ProjectFunctionType.Sequence,
        sequence: {
          direction: SequenceDirection.Forward,
          runOrder: SequenceRunOrder.Loop,
          stopFadeOut,
          steps: [
            {
              fadeIn,
              hold: 1000,
              fadeOut: 0,
              dmxValues: [
                { channel: 1, value: 200 },
                { channel: 4, value: 47 },
              ],
            },
          ],
        },
      },
    };
  }

  describe('rgb matrix', () => {
    it('GIVEN an RGB matrix WHEN started THEN its first step plays on the patched fixture', async () => {
      const { service, functions, fixtures, universe } = build();
      fixtures.findManyByProjectId.mockResolvedValue([
        {
          publicId: PAR_ID,
          startAddress: 20,
          fixtureChannelMode: {
            fixtureChannelAssignments: [
              { channelNumber: 1, fixtureChannelDefinition: { preset: 'IntensityRed' } },
              { channelNumber: 2, fixtureChannelDefinition: { preset: 'IntensityGreen' } },
              { channelNumber: 3, fixtureChannelDefinition: { preset: 'IntensityBlue' } },
            ],
          },
        },
      ]);
      functions.findOneByPublicId.mockResolvedValue(matrixRow());

      await service.start(FUNCTION_ID);

      expect(fixtures.findManyByProjectId).toHaveBeenCalledWith(7);
      expect([...universe.getFrame().slice(20, 23)]).toEqual([255, 0, 128]);
      expect(service.runningIds()).toEqual([FUNCTION_ID]);
      service.stop(FUNCTION_ID, false);
    });
  });

  describe('rgb matrix with a stop fade', () => {
    it('GIVEN a matrix with a stop fade WHEN started THEN the patch is loaded once', async () => {
      const { service, functions, fixtures } = build();
      const row = matrixRow();
      functions.findOneByPublicId.mockResolvedValue({
        ...row,
        properties: { ...row.properties, rgbMatrix: { ...row.properties.rgbMatrix, stopFadeOut: 300 } },
      });

      await service.start(FUNCTION_ID);

      expect(fixtures.findManyByProjectId).toHaveBeenCalledTimes(1);
      service.stop(FUNCTION_ID, false);
    });
  });

  describe('source levels', () => {
    const OTHER_ID = '33333333-3333-4333-8333-333333333333';
    const buildLevels = () => {
      const built = build();
      built.universe.setIntensityChannels([1]);
      const send = (event: string, payload: unknown) => {
        (built.listeners.get(event) as (payload: unknown) => void)(payload);
      };
      const start = async (functionPublicId: string, sourceId?: string) => {
        send('function.start', { functionPublicId, sourceId });
        await vi.advanceTimersByTimeAsync(0);
      };
      const output = () => [built.universe.getFrame()[1], built.universe.getFrame()[4]];
      return { ...built, send, start, output };
    };

    it('GIVEN a dimmed source WHEN its function runs THEN only the dimmer is scaled and follows the level live', async () => {
      const { functions, send, start, output } = buildLevels();
      functions.findOneByPublicId.mockResolvedValue(fadingRow(0));
      send('function.sourceLevels', { levels: { a: 0.5 } });

      await start(FUNCTION_ID, 'a');
      expect(output()).toEqual([100, 47]);

      send('function.sourceLevels', { levels: { a: 1 } });
      expect(output()).toEqual([200, 47]);
    });

    it('GIVEN a lit dimmed stage WHEN another function of the source fades in THEN the light never dips', async () => {
      const { service, functions, send, start, output } = buildLevels();
      send('function.sourceLevels', { levels: { a: 0.5 } });
      functions.findOneByPublicId.mockResolvedValue(fadingRow(0));
      await start(FUNCTION_ID, 'a');
      functions.findOneByPublicId.mockResolvedValue({ ...fadingRow(0, 100), publicId: OTHER_ID });

      await start(OTHER_ID, 'a');
      service.stop(FUNCTION_ID);

      expect(output()[0]).toBe(100);
      vi.advanceTimersByTime(50);
      expect(output()[0]).toBe(100);
    });

    it('GIVEN a stop fade WHEN its source disappears THEN the fade goes on from the dimmed level', async () => {
      const { service, functions, send, start, output } = buildLevels();
      functions.findOneByPublicId.mockResolvedValue(fadingRow(400));
      send('function.sourceLevels', { levels: { a: 0.5 } });
      await start(FUNCTION_ID, 'a');

      service.stop(FUNCTION_ID);
      send('function.sourceLevels', { levels: {} });
      vi.advanceTimersByTime(200);

      expect(output()[0]).toBe(50);
    });

    it('GIVEN a function a dimmed control started WHEN something else starts it THEN it plays at full level', async () => {
      const { functions, send, start, output } = buildLevels();
      functions.findOneByPublicId.mockResolvedValue(fadingRow(0));
      send('function.sourceLevels', { levels: { a: 0.5 } });
      await start(FUNCTION_ID, 'a');

      await start(FUNCTION_ID);

      expect(output()[0]).toBe(200);
    });

    it.each([
      { state: 'running', stopFirst: false },
      { state: 'fading out', stopFirst: true },
    ])(
      'GIVEN a dimmed function $state WHEN something else starts it THEN it fades in from the light on stage',
      async ({ stopFirst }) => {
        const { service, functions, send, start, output } = buildLevels();
        functions.findOneByPublicId.mockResolvedValue(fadingRow(4000, 400));
        send('function.sourceLevels', { levels: { a: 0.1 } });
        await start(FUNCTION_ID, 'a');
        await vi.advanceTimersByTimeAsync(500);
        if (stopFirst) service.stop(FUNCTION_ID);
        expect(output()[0]).toBe(20);

        await start(FUNCTION_ID);

        expect(output()[0]).toBe(20);
        await vi.advanceTimersByTimeAsync(200);
        expect(output()[0]).toBe(110);
        await vi.advanceTimersByTimeAsync(200);
        expect(output()[0]).toBe(200);
        service.stop(FUNCTION_ID, false);
      },
    );

    it('GIVEN a dimmed function WHEN its restart from elsewhere still loads THEN the light does not jump', async () => {
      const { functions, send, start, output } = buildLevels();
      functions.findOneByPublicId.mockResolvedValue(fadingRow(0));
      send('function.sourceLevels', { levels: { a: 0.1 } });
      await start(FUNCTION_ID, 'a');
      functions.findOneByPublicId.mockReturnValue(new Promise(() => undefined));

      await start(FUNCTION_ID);

      expect(output()[0]).toBe(20);
    });

    it('GIVEN a running or loading function WHEN another control takes it over THEN it follows that control', async () => {
      const { functions, send, start, output } = buildLevels();
      functions.findOneByPublicId.mockResolvedValue(fadingRow(0));
      send('function.sourceLevels', { levels: { a: 0.5, b: 1 } });
      const loading = start(FUNCTION_ID, 'a');
      send('function.source', { functionPublicId: FUNCTION_ID, sourceId: 'b' });
      await loading;
      expect(output()[0]).toBe(200);

      send('function.source', { functionPublicId: FUNCTION_ID, sourceId: 'a' });

      expect(output()[0]).toBe(100);
    });
  });

  describe('stop fade', () => {
    it('GIVEN a stop fade WHEN stopped THEN the dimmer fades out while the shutter holds, then both clear', async () => {
      const { service, functions, universe, states } = build();
      functions.findOneByPublicId.mockResolvedValue(fadingRow(400));
      await service.start(FUNCTION_ID);

      service.stop(FUNCTION_ID);
      expect(states.at(-1)).toEqual([]);
      vi.advanceTimersByTime(200);
      expect(universe.getFrame()[1]).toBe(100);
      expect(universe.getFrame()[4]).toBe(47);

      vi.advanceTimersByTime(200);
      expect(universe.getFrame()[1]).toBe(0);
      expect(universe.getFrame()[4]).toBe(0);
    });

    it('GIVEN a fading function WHEN started again THEN it plays at full level', async () => {
      const { service, functions, universe } = build();
      functions.findOneByPublicId.mockResolvedValue(fadingRow(400));
      await service.start(FUNCTION_ID);
      service.stop(FUNCTION_ID);
      vi.advanceTimersByTime(200);

      await service.start(FUNCTION_ID);
      vi.advanceTimersByTime(400);

      expect(universe.getFrame()[1]).toBe(200);
      service.stop(FUNCTION_ID, false);
    });

    it('GIVEN a fading function WHEN it is stopped again THEN the fade keeps running', async () => {
      const { service, functions, universe } = build();
      functions.findOneByPublicId.mockResolvedValue(fadingRow(400));
      await service.start(FUNCTION_ID);
      service.stop(FUNCTION_ID);
      vi.advanceTimersByTime(100);

      service.stop(FUNCTION_ID);
      vi.advanceTimersByTime(100);

      expect(universe.getFrame()[1]).toBe(100);
      expect(universe.getFrame()[4]).toBe(47);
    });

    it('GIVEN a fading function with a fade-in WHEN started again THEN it fades in from the fading level', async () => {
      const { service, functions, universe } = build();
      functions.findOneByPublicId.mockResolvedValue(fadingRow(400, 400));
      await service.start(FUNCTION_ID);
      vi.advanceTimersByTime(500);
      service.stop(FUNCTION_ID);
      vi.advanceTimersByTime(200);

      await service.start(FUNCTION_ID);

      expect(universe.getFrame()[1]).toBe(100);
      service.stop(FUNCTION_ID, false);
    });

    it('GIVEN a stop fade on fixtures without intensity channels WHEN stopped THEN it clears at once', async () => {
      const { service, functions, fixtures, universe } = build();
      fixtures.findManyByProjectId.mockResolvedValue([]);
      functions.findOneByPublicId.mockResolvedValue(fadingRow(400));
      await service.start(FUNCTION_ID);

      service.stop(FUNCTION_ID);

      expect(universe.getFrame()[4]).toBe(0);
    });

    it('GIVEN a fading function WHEN it is deleted THEN its output clears at once', async () => {
      const { service, functions, universe, listeners } = build();
      functions.findOneByPublicId.mockResolvedValue(fadingRow(400));
      await service.start(FUNCTION_ID);
      service.stop(FUNCTION_ID);

      listeners.get('function.deleted')?.({ functionPublicId: FUNCTION_ID } as never);

      expect(universe.getFrame()[1]).toBe(0);
      expect(universe.getFrame()[4]).toBe(0);
    });

    it('GIVEN no stop fade WHEN stopped THEN it clears at once', async () => {
      const { service, functions, universe } = build();
      functions.findOneByPublicId.mockResolvedValue(fadingRow(0));
      await service.start(FUNCTION_ID);

      service.stop(FUNCTION_ID);

      expect(universe.getFrame()[1]).toBe(0);
    });
  });

  function steppedRow(runOrder = SequenceRunOrder.Loop) {
    return {
      ...sequenceRow(runOrder),
      properties: {
        type: ProjectFunctionType.Sequence,
        sequence: {
          direction: SequenceDirection.Forward,
          runOrder,
          steps: [
            { fadeIn: 0, hold: 100, fadeOut: 100, dmxValues: [{ channel: 4, value: 80 }] },
            { fadeIn: 100, hold: 100, fadeOut: 0, dmxValues: [{ channel: 4, value: 200 }] },
          ],
        },
      },
    };
  }

  it('GIVEN a stepped start WHEN no beat came yet THEN it runs dark', async () => {
    const { service, functions, universe } = build();
    functions.findOneByPublicId.mockResolvedValue(steppedRow());

    await service.start(FUNCTION_ID, true);
    vi.advanceTimersByTime(5000);

    expect(service.runningIds()).toEqual([FUNCTION_ID]);
    expect(universe.getFrame()[4]).toBe(0);
  });

  it('GIVEN a stepped start with 2 beats taken WHEN it starts THEN it plays the second step at once', async () => {
    const { service, functions, universe } = build();
    functions.findOneByPublicId.mockResolvedValue(steppedRow());

    await service.start(FUNCTION_ID, true, 2);
    vi.advanceTimersByTime(150);

    expect(universe.getFrame()[4]).toBe(200);
  });

  it('GIVEN a stepped start still loading WHEN a beat arrives THEN the runner starts one step further', async () => {
    const { service, functions, universe } = build();
    functions.findOneByPublicId.mockResolvedValue(steppedRow());

    const starting = service.start(FUNCTION_ID, true, 1);
    service.step(FUNCTION_ID);
    await starting;
    vi.advanceTimersByTime(150);

    expect(universe.getFrame()[4]).toBe(200);
  });

  it('GIVEN a stepped function WHEN beats arrive THEN each plays one step and timing alone never advances', async () => {
    const { service, functions, universe } = build();
    functions.findOneByPublicId.mockResolvedValue(steppedRow());
    await service.start(FUNCTION_ID, true);

    service.step(FUNCTION_ID);
    expect(universe.getFrame()[4]).toBe(80);

    vi.advanceTimersByTime(5000);
    expect(universe.getFrame()[4]).toBe(0);

    service.step(FUNCTION_ID);
    vi.advanceTimersByTime(5000);
    expect(universe.getFrame()[4]).toBe(200);
  });

  it('GIVEN a step event with timing WHEN it plays THEN that beat uses the timing and the next beat its own again', async () => {
    const { service, functions, universe, listeners } = build();
    functions.findOneByPublicId.mockResolvedValue(steppedRow());
    await service.start(FUNCTION_ID, true);
    const step = listeners.get('function.step') as (payload: unknown) => void;

    step({ functionPublicId: FUNCTION_ID, timing: { fadeIn: 0, hold: 1000, fadeOut: 0 } });
    vi.advanceTimersByTime(500);
    expect(universe.getFrame()[4]).toBe(80);

    step({ functionPublicId: FUNCTION_ID });
    vi.advanceTimersByTime(50);
    expect(universe.getFrame()[4]).toBe(140);
  });

  it('GIVEN a beat during a step WHEN the next step fades in THEN it starts from the current output', async () => {
    const { service, functions, universe } = build();
    functions.findOneByPublicId.mockResolvedValue(steppedRow());
    await service.start(FUNCTION_ID, true);
    service.step(FUNCTION_ID);
    vi.advanceTimersByTime(50);

    service.step(FUNCTION_ID);
    expect(universe.getFrame()[4]).toBe(80);

    vi.advanceTimersByTime(50);
    expect(universe.getFrame()[4]).toBe(140);
  });

  it('GIVEN a free-running function WHEN a step arrives THEN it is ignored', async () => {
    const { service, functions, universe } = build();
    functions.findOneByPublicId.mockResolvedValue(steppedRow());
    await service.start(FUNCTION_ID);

    service.step(FUNCTION_ID);

    expect(universe.getFrame()[4]).toBe(80);
    // 50 ms into the second step's fade from 0: its own timing. A step taken would already read 200.
    vi.advanceTimersByTime(250);
    expect(universe.getFrame()[4]).toBe(100);
  });

  it('GIVEN a global fade time WHEN a free-running function plays THEN every step crossfades over it', async () => {
    const { service, functions, universe, listeners } = build();
    functions.findOneByPublicId.mockResolvedValue(steppedRow());
    const fadeTime = listeners.get('function.fadeTime') as (payload: unknown) => void;
    fadeTime({ ms: 1000 });
    await service.start(FUNCTION_ID);

    vi.advanceTimersByTime(500);
    expect(universe.getFrame()[4]).toBe(40);

    vi.advanceTimersByTime(1000);
    expect(universe.getFrame()[4]).toBe(140);
  });

  it('GIVEN a fade time shorter than the steps WHEN a free-running function plays THEN it keeps its own speed', async () => {
    const { service, functions, universe, listeners } = build();
    functions.findOneByPublicId.mockResolvedValue(steppedRow());
    const fadeTime = listeners.get('function.fadeTime') as (payload: unknown) => void;
    fadeTime({ ms: 50 });
    await service.start(FUNCTION_ID);

    vi.advanceTimersByTime(25);
    expect(universe.getFrame()[4]).toBe(40);

    vi.advanceTimersByTime(150);
    expect(universe.getFrame()[4]).toBe(80);

    vi.advanceTimersByTime(50);
    expect(universe.getFrame()[4]).toBe(140);
  });

  it('GIVEN a running function WHEN the fade time changes THEN the current step fades again from the output', async () => {
    const { service, functions, universe, listeners } = build();
    functions.findOneByPublicId.mockResolvedValue(steppedRow());
    const fadeTime = listeners.get('function.fadeTime') as (payload: unknown) => void;
    await service.start(FUNCTION_ID);
    vi.advanceTimersByTime(50);

    fadeTime({ ms: 1000 });
    vi.advanceTimersByTime(500);

    expect(universe.getFrame()[4]).toBe(80);
  });

  it('GIVEN a fade time back at 0 WHEN the function plays THEN its own step timing applies again', async () => {
    const { service, functions, universe, listeners } = build();
    functions.findOneByPublicId.mockResolvedValue(steppedRow());
    const fadeTime = listeners.get('function.fadeTime') as (payload: unknown) => void;
    fadeTime({ ms: 1000 });
    fadeTime({ ms: 0 });
    await service.start(FUNCTION_ID);

    vi.advanceTimersByTime(250);

    expect(universe.getFrame()[4]).toBe(100);
  });

  it('GIVEN a fade time WHEN a beat brings its own timing THEN the beat timing wins', async () => {
    const { service, functions, universe, listeners } = build();
    functions.findOneByPublicId.mockResolvedValue(steppedRow());
    const fadeTime = listeners.get('function.fadeTime') as (payload: unknown) => void;
    fadeTime({ ms: 1000 });
    await service.start(FUNCTION_ID, true);

    service.step(FUNCTION_ID, { fadeIn: 0, hold: 1000, fadeOut: 0 });

    expect(universe.getFrame()[4]).toBe(80);
  });

  it('GIVEN a fade time WHEN a beat has no timing THEN the step crossfades over the fade time', async () => {
    const { service, functions, universe, listeners } = build();
    functions.findOneByPublicId.mockResolvedValue(steppedRow());
    const fadeTime = listeners.get('function.fadeTime') as (payload: unknown) => void;
    fadeTime({ ms: 1000 });
    await service.start(FUNCTION_ID, true);

    service.step(FUNCTION_ID);
    vi.advanceTimersByTime(500);

    expect(universe.getFrame()[4]).toBe(40);
  });

  it('GIVEN a beat step that has faded in WHEN the fade time is raised THEN that step keeps its look', async () => {
    const { service, functions, universe, listeners } = build();
    functions.findOneByPublicId.mockResolvedValue(steppedRow());
    const fadeTime = listeners.get('function.fadeTime') as (payload: unknown) => void;
    fadeTime({ ms: 100 });
    await service.start(FUNCTION_ID, true);
    service.step(FUNCTION_ID);
    vi.advanceTimersByTime(2000);

    fadeTime({ ms: 10_000 });
    vi.advanceTimersByTime(25);

    expect(universe.getFrame()[4]).toBe(80);
  });

  it('GIVEN a function that is not running WHEN a step arrives THEN nothing happens', () => {
    const { service, universe } = build();

    service.step(FUNCTION_ID);

    expect(service.runningIds()).toEqual([]);
    expect(universe.getFrame()[4]).toBe(0);
  });

  it('GIVEN a stepped single shot WHEN its last step played out THEN the function ends', async () => {
    const { service, functions, universe, states } = build();
    functions.findOneByPublicId.mockResolvedValue(steppedRow(SequenceRunOrder.SingleShot));
    await service.start(FUNCTION_ID, true);

    service.step(FUNCTION_ID);
    vi.advanceTimersByTime(1000);
    expect(service.runningIds()).toEqual([FUNCTION_ID]);

    service.step(FUNCTION_ID);
    vi.advanceTimersByTime(1000);

    expect(service.runningIds()).toEqual([]);
    expect(states.at(-1)).toEqual([]);
    expect(universe.getFrame()[4]).toBe(0);
  });

  it('GIVEN a single shot on its last step WHEN an extra beat arrives THEN the step still plays out', async () => {
    const { service, functions, universe } = build();
    functions.findOneByPublicId.mockResolvedValue(steppedRow(SequenceRunOrder.SingleShot));
    await service.start(FUNCTION_ID, true);
    service.step(FUNCTION_ID);
    service.step(FUNCTION_ID);
    vi.advanceTimersByTime(150);
    expect(universe.getFrame()[4]).toBe(200);

    service.step(FUNCTION_ID);

    expect(universe.getFrame()[4]).toBe(200);
    expect(service.runningIds()).toEqual([FUNCTION_ID]);
    vi.advanceTimersByTime(100);
    expect(service.runningIds()).toEqual([]);
  });

  it('GIVEN a beat during a fade out WHEN the next step fades in THEN the output does not jump', async () => {
    const { service, functions, universe } = build();
    functions.findOneByPublicId.mockResolvedValue({
      ...sequenceRow(SequenceRunOrder.Loop),
      properties: {
        type: ProjectFunctionType.Sequence,
        sequence: {
          direction: SequenceDirection.Forward,
          runOrder: SequenceRunOrder.Loop,
          steps: [
            { fadeIn: 0, hold: 0, fadeOut: 100, dmxValues: [{ channel: 4, value: 200 }] },
            { fadeIn: 100, hold: 100, fadeOut: 0, dmxValues: [{ channel: 4, value: 40 }] },
          ],
        },
      },
    });
    await service.start(FUNCTION_ID, true);
    service.step(FUNCTION_ID);
    vi.advanceTimersByTime(50);
    expect(universe.getFrame()[4]).toBe(100);

    service.step(FUNCTION_ID);
    expect(universe.getFrame()[4]).toBe(100);

    vi.advanceTimersByTime(50);
    expect(universe.getFrame()[4]).toBe(70);
  });

  it('GIVEN a free-running function WHEN restarted as stepped THEN it goes dark until a beat', async () => {
    const { service, functions, universe } = build();
    functions.findOneByPublicId.mockResolvedValue(steppedRow());
    await service.start(FUNCTION_ID);
    expect(universe.getFrame()[4]).toBe(80);

    await service.start(FUNCTION_ID, true);

    expect(universe.getFrame()[4]).toBe(0);
  });

  it('GIVEN a stepped function WHEN restarted as free-running THEN later beats are ignored', async () => {
    const { service, functions, universe } = build();
    functions.findOneByPublicId.mockResolvedValue(steppedRow());
    await service.start(FUNCTION_ID, true);

    await service.start(FUNCTION_ID);
    service.step(FUNCTION_ID);
    vi.advanceTimersByTime(250);

    expect(universe.getFrame()[4]).toBe(100);
  });

  it('GIVEN a free-running function beside a stepped one WHEN beats arrive THEN its output keeps its own timing', async () => {
    const { service, functions, universe } = build();
    const otherId = '22222222-2222-4222-8222-222222222222';
    const otherRow = {
      ...sequenceRow(SequenceRunOrder.Loop),
      properties: {
        type: ProjectFunctionType.Sequence,
        sequence: {
          direction: SequenceDirection.Forward,
          runOrder: SequenceRunOrder.Loop,
          steps: [{ fadeIn: 0, hold: 100, fadeOut: 0, dmxValues: [{ channel: 9, value: 255 }] }],
        },
      },
    };
    functions.findOneByPublicId.mockResolvedValueOnce(steppedRow()).mockResolvedValueOnce(otherRow);
    await service.start(FUNCTION_ID);
    await service.start(otherId, true);

    for (let beat = 0; beat < 5; beat++) {
      service.step(otherId);
      vi.advanceTimersByTime(200);
    }
    vi.advanceTimersByTime(50);

    // 1050 ms into a 400 ms cycle: 50 ms into the second step's fade from 0 to 200.
    expect(universe.getFrame()[4]).toBe(100);
    expect(universe.getFrame()[9]).toBe(255);
    service.stop(otherId);
  });

  it('GIVEN a stepped function WHEN stopped THEN its output is released', async () => {
    const { service, functions, universe } = build();
    functions.findOneByPublicId.mockResolvedValue(steppedRow());
    await service.start(FUNCTION_ID, true);
    service.step(FUNCTION_ID);

    service.stop(FUNCTION_ID);

    expect(universe.getFrame()[4]).toBe(0);
  });

  it('GIVEN function events WHEN a stepped start and a step are emitted THEN the function follows them', async () => {
    const { service, functions, universe, listeners, states } = build();
    functions.findOneByPublicId.mockResolvedValue(steppedRow());

    listeners.get('function.start')?.({ functionPublicId: FUNCTION_ID, stepped: true } as never);
    await vi.waitFor(() => {
      expect(states.at(-1)).toEqual([FUNCTION_ID]);
    });
    expect(universe.getFrame()[4]).toBe(0);

    listeners.get('function.step')?.({ functionPublicId: FUNCTION_ID } as never);

    expect(universe.getFrame()[4]).toBe(80);
    service.stop(FUNCTION_ID);
  });

  it('GIVEN a start still loading WHEN stop arrives first (quick flash press) THEN the function does not run', async () => {
    const { service, functions, universe } = build();
    functions.findOneByPublicId.mockResolvedValue(sequenceRow(SequenceRunOrder.Loop));

    const starting = service.start(FUNCTION_ID);
    service.stop(FUNCTION_ID);
    await starting;

    expect(service.runningIds()).toEqual([]);
    expect(universe.getFrame()[4]).toBe(0);
  });

  it('starts, restarts, and stops a sequence', async () => {
    const { service, functions, universe, states } = build();
    functions.findOneByPublicId.mockResolvedValue(sequenceRow(SequenceRunOrder.Loop));

    await service.start(FUNCTION_ID);
    expect(universe.getFrame()[4]).toBe(80);
    expect(service.runningIds()).toEqual([FUNCTION_ID]);

    await service.start(FUNCTION_ID);
    expect(states.at(-1)).toEqual([FUNCTION_ID]);

    service.stop(FUNCTION_ID);
    expect(universe.getFrame()[4]).toBe(0);
    expect(service.runningIds()).toEqual([]);
  });

  it('clears a single shot when it finishes and stops when the function is deleted', async () => {
    const { service, functions, universe, listeners } = build();
    functions.findOneByPublicId.mockResolvedValue(sequenceRow(SequenceRunOrder.SingleShot, 30));
    await service.start(FUNCTION_ID);
    expect(universe.getFrame()[4]).toBe(80);

    await vi.advanceTimersByTimeAsync(80);
    expect(universe.getFrame()[4]).toBe(0);
    expect(service.runningIds()).toEqual([]);

    functions.findOneByPublicId.mockResolvedValue(sequenceRow(SequenceRunOrder.Loop));
    await service.start(FUNCTION_ID);
    listeners.get('function.deleted')?.({ functionPublicId: FUNCTION_ID } as never);
    expect(service.runningIds()).toEqual([]);
    expect(universe.getFrame()[4]).toBe(0);
  });

  it('loops a step that sets a channel back to 0', async () => {
    const { service, functions, universe } = build();
    functions.findOneByPublicId.mockResolvedValue({
      publicId: FUNCTION_ID,
      type: ProjectFunctionType.Sequence,
      properties: {
        type: ProjectFunctionType.Sequence,
        sequence: {
          direction: SequenceDirection.Forward,
          runOrder: SequenceRunOrder.Loop,
          steps: [
            { fadeIn: 0, hold: 55, fadeOut: 0, dmxValues: [{ channel: 3, value: 255 }] },
            { fadeIn: 0, hold: 55, fadeOut: 0, dmxValues: [{ channel: 3, value: 0 }] },
          ],
        },
      },
    });
    await service.start(FUNCTION_ID);
    expect(universe.getFrame()[3]).toBe(255);

    await vi.advanceTimersByTimeAsync(80);
    expect(universe.getFrame()[3]).toBe(0);
    expect(service.runningIds()).toEqual([FUNCTION_ID]);

    await vi.advanceTimersByTimeAsync(50);
    expect(universe.getFrame()[3]).toBe(255);
  });

  it('lets a later step replace the first step when manual updates share the universe', async () => {
    vi.useFakeTimers();
    const functions = { findOneByPublicId: vi.fn() };
    const universe = new DmxUniverseService();
    const eventEmitter = new AppEventEmitter(new EventEmitter2());
    const service = new FunctionPlaybackService(
      functions as unknown as ProjectFunctionRepository,
      { findManyByProjectId: vi.fn() } as unknown as ProjectFixtureRepository,
      { findOneByPublicIdWithFixtures: vi.fn() } as unknown as ProjectRepository,
      universe,
      eventEmitter,
    );
    const manual = new DmxSendService(eventEmitter, universe);
    service.onModuleInit();
    manual.onModuleInit();
    functions.findOneByPublicId.mockResolvedValue({
      publicId: FUNCTION_ID,
      type: ProjectFunctionType.Sequence,
      properties: {
        type: ProjectFunctionType.Sequence,
        sequence: {
          direction: SequenceDirection.Forward,
          runOrder: SequenceRunOrder.Loop,
          steps: [
            {
              fadeIn: 0,
              hold: 55,
              fadeOut: 0,
              dmxValues: [
                { channel: 3, value: 255 },
                { channel: 6, value: 255 },
              ],
            },
            { fadeIn: 0, hold: 55, fadeOut: 0, dmxValues: [{ channel: 3, value: 0 }] },
          ],
        },
      },
    });

    await service.start(FUNCTION_ID);
    expect(universe.getFrame()[3]).toBe(255);
    expect(universe.getFrame()[6]).toBe(255);

    await vi.advanceTimersByTimeAsync(80);
    expect(universe.getFrame()[3]).toBe(0);
    expect(universe.getFrame()[6]).toBe(0);
  });

  it('answers a state request with the running ids', async () => {
    const { functions, listeners, states } = build();
    functions.findOneByPublicId.mockResolvedValue(sequenceRow(SequenceRunOrder.Loop));
    listeners.get('function.start')?.({ functionPublicId: FUNCTION_ID } as never);
    await vi.waitFor(() => {
      expect(states.at(-1)).toEqual([FUNCTION_ID]);
    });
    listeners.get('function.state.request')?.(undefined as never);
    expect(states.at(-1)).toEqual([FUNCTION_ID]);
  });
  describe('tap', () => {
    function threeStepRow(runOrder = SequenceRunOrder.Loop) {
      return {
        ...sequenceRow(runOrder),
        properties: {
          type: ProjectFunctionType.Sequence,
          sequence: {
            direction: SequenceDirection.Forward,
            runOrder,
            steps: [10, 20, 30].map(value => ({
              fadeIn: 0,
              hold: 1000,
              fadeOut: 0,
              dmxValues: [{ channel: 4, value }],
            })),
          },
        },
      };
    }

    it('GIVEN a free-running sequence WHEN tapped THEN it jumps to the next step at once', async () => {
      const { service, functions, universe } = build();
      functions.findOneByPublicId.mockResolvedValue(threeStepRow());
      await service.start(FUNCTION_ID);
      vi.advanceTimersByTime(200);

      service.tap();

      expect(universe.getFrame()[4]).toBe(20);
    });

    it('GIVEN no gap is known WHEN the tapped step played out THEN it free-runs again at its own timing', async () => {
      const { service, functions, universe } = build();
      functions.findOneByPublicId.mockResolvedValue(threeStepRow());
      await service.start(FUNCTION_ID);
      service.tap();

      vi.advanceTimersByTime(1000);
      expect(universe.getFrame()[4]).toBe(30);
      vi.advanceTimersByTime(1000);
      expect(universe.getFrame()[4]).toBe(10);
    });

    it('GIVEN a short fade time and no gap WHEN tapped THEN the tapped step lasts its own length', async () => {
      const { service, functions, universe, listeners } = build();
      functions.findOneByPublicId.mockResolvedValue(threeStepRow());
      const fadeTime = listeners.get('function.fadeTime') as (payload: unknown) => void;
      fadeTime({ ms: 50 });
      await service.start(FUNCTION_ID);
      vi.advanceTimersByTime(100);

      service.tap();
      vi.advanceTimersByTime(900);

      expect(universe.getFrame()[4]).toBe(20);
    });

    const TIMING = { fadeIn: 0, hold: 200, fadeOut: 0 };

    async function startedThreeSteps(runOrder = SequenceRunOrder.Loop) {
      const rig = build();
      rig.functions.findOneByPublicId.mockResolvedValue(threeStepRow(runOrder));
      await rig.service.start(FUNCTION_ID);
      return { ...rig, level: () => rig.universe.getFrame()[4] };
    }

    /** The tempo is tapped before the function starts, `beforeStartMs` into the running beat. */
    async function startedDuringTempo(beforeStartMs: number, ownTempo = false) {
      const rig = build();
      rig.functions.findOneByPublicId.mockResolvedValue(threeStepRow());
      rig.service.tap(TIMING, 200);
      vi.advanceTimersByTime(beforeStartMs);
      await rig.service.start(FUNCTION_ID, false, 0, undefined, ownTempo);
      return { ...rig, level: () => rig.universe.getFrame()[4] };
    }

    it('GIVEN a tap gap WHEN no further tap comes THEN it keeps stepping at the tempo', async () => {
      const { service, level } = await startedThreeSteps();

      service.tap(TIMING, 200);
      expect(level()).toBe(20);
      vi.advanceTimersByTime(200);
      expect(level()).toBe(30);
      vi.advanceTimersByTime(200);
      expect(level()).toBe(10);
    });

    it('GIVEN a held tempo WHEN a tap comes just after an automatic step THEN it only re-times the beat', async () => {
      const { service, level } = await startedThreeSteps();
      service.tap(TIMING, 200);
      vi.advanceTimersByTime(225);

      service.tap(TIMING, 200);
      expect(level()).toBe(30);
      vi.advanceTimersByTime(175);
      expect(level()).toBe(30);
      vi.advanceTimersByTime(25);
      expect(level()).toBe(10);
    });

    it('GIVEN a held tempo WHEN a tap comes just before the beat THEN it steps once', async () => {
      const { service, level } = await startedThreeSteps();
      service.tap(TIMING, 200);
      vi.advanceTimersByTime(175);

      service.tap(TIMING, 200);
      expect(level()).toBe(30);
      vi.advanceTimersByTime(175);
      expect(level()).toBe(30);
      vi.advanceTimersByTime(25);
      expect(level()).toBe(10);
    });

    it('GIVEN a held tempo WHEN the clock jumps over many beats THEN it steps once and stays on the beat', async () => {
      const { service, level } = await startedThreeSteps();
      service.tap(TIMING, 200);

      vi.setSystemTime(Date.now() + 10_000);
      vi.advanceTimersByTime(25);
      expect(level()).toBe(30);
      vi.advanceTimersByTime(25);
      expect(level()).toBe(30);
      vi.advanceTimersByTime(125);
      expect(level()).toBe(30);
      vi.advanceTimersByTime(25);
      expect(level()).toBe(10);
    });

    it('GIVEN a held tempo WHEN a function starts early in a beat THEN it steps on the next beat', async () => {
      const { level } = await startedDuringTempo(50);

      vi.advanceTimersByTime(125);
      expect(level()).toBe(10);
      vi.advanceTimersByTime(25);
      expect(level()).toBe(20);
    });

    it('GIVEN a held tempo WHEN a function starts late in a beat THEN its first step lasts until the beat after', async () => {
      const { level } = await startedDuringTempo(150);

      vi.advanceTimersByTime(225);
      expect(level()).toBe(10);
      vi.advanceTimersByTime(25);
      expect(level()).toBe(20);
    });

    it('GIVEN a held tempo WHEN cleared THEN it goes back to its own timing from the next step', async () => {
      const { service, level, listeners } = await startedThreeSteps();
      service.tap(TIMING, 200);

      listeners.get('function.tapCleared')?.(undefined as never);
      vi.advanceTimersByTime(200);
      expect(level()).toBe(30);
      vi.advanceTimersByTime(975);
      expect(level()).toBe(30);
      vi.advanceTimersByTime(25);
      expect(level()).toBe(10);
    });

    it('GIVEN a function with its own tempo WHEN tapped THEN it hands back once the next tap is overdue', async () => {
      const { service, functions, universe, listeners } = build();
      functions.findOneByPublicId.mockResolvedValue(threeStepRow());
      listeners.get('function.start')?.({ functionPublicId: FUNCTION_ID, ownTempo: true } as never);
      await vi.advanceTimersByTimeAsync(0);

      service.tap(TIMING, 200);
      vi.advanceTimersByTime(275);
      expect(universe.getFrame()[4]).toBe(20);
      vi.advanceTimersByTime(50);
      expect(universe.getFrame()[4]).toBe(30);
      vi.advanceTimersByTime(900);
      expect(universe.getFrame()[4]).toBe(30);
    });

    it('GIVEN a held tempo WHEN a function with its own tempo starts THEN it plays its own timing', async () => {
      const { level } = await startedDuringTempo(50, true);

      vi.advanceTimersByTime(900);

      expect(level()).toBe(10);
    });

    it('GIVEN a held tempo WHEN a beat-driven function runs THEN only real taps step it', async () => {
      const { service, functions, universe } = build();
      functions.findOneByPublicId.mockResolvedValue(threeStepRow());
      await service.start(FUNCTION_ID, true);

      service.tap(TIMING, 200);
      vi.advanceTimersByTime(1000);

      expect(universe.getFrame()[4]).toBe(10);
    });

    it('GIVEN a held tempo without timing WHEN a static look fades in slowly THEN it reaches its value on time', async () => {
      const { service, functions, universe } = build();
      functions.findOneByPublicId.mockResolvedValue(fadingRow(0, 3000));
      service.tap(undefined, 500);
      await service.start(FUNCTION_ID);

      vi.advanceTimersByTime(1500);
      expect(universe.getFrame()[1]).toBe(100);
      vi.advanceTimersByTime(1500);
      expect(universe.getFrame()[1]).toBe(200);
    });

    it('GIVEN a function with its own tempo WHEN a tap only carries the held gap THEN its step plays at its own length', async () => {
      const { service, functions, universe, listeners } = build();
      functions.findOneByPublicId.mockResolvedValue(threeStepRow());
      await service.start(FUNCTION_ID, false, 0, undefined, true);

      listeners.get('function.tap')?.({ gapMs: 200, timing: TIMING, held: true } as never);
      vi.advanceTimersByTime(975);
      expect(universe.getFrame()[4]).toBe(20);
      vi.advanceTimersByTime(25);
      expect(universe.getFrame()[4]).toBe(30);
    });

    it('GIVEN a single shot WHEN the tempo runs it to the end THEN its last step plays out and it stops', async () => {
      const { service, level } = await startedThreeSteps(SequenceRunOrder.SingleShot);

      service.tap(TIMING, 200);
      vi.advanceTimersByTime(375);
      expect(level()).toBe(30);
      vi.advanceTimersByTime(25);

      expect(service.runningIds()).toEqual([]);
    });

    it('GIVEN repeated taps WHEN each arrives THEN each plays the following step', async () => {
      const { service, functions, universe, listeners } = build();
      functions.findOneByPublicId.mockResolvedValue(threeStepRow());
      await service.start(FUNCTION_ID);
      const tap = listeners.get('function.tap') as (payload: unknown) => void;

      tap({ timing: { fadeIn: 0, hold: 100, fadeOut: 0 }, gapMs: 100 });
      vi.advanceTimersByTime(100);
      tap({ timing: { fadeIn: 0, hold: 100, fadeOut: 0 }, gapMs: 100 });

      expect(universe.getFrame()[4]).toBe(30);
    });

    it('GIVEN a beat-driven sequence WHEN tapped THEN it plays its next step and stays beat-driven', async () => {
      const { service, functions, universe } = build();
      functions.findOneByPublicId.mockResolvedValue(steppedRow());
      await service.start(FUNCTION_ID, true);

      service.tap();
      expect(universe.getFrame()[4]).toBe(80);

      vi.advanceTimersByTime(5000);
      expect(universe.getFrame()[4]).toBe(0);
    });

    it('GIVEN a single shot WHEN its last step is tapped with a short gap THEN that step still plays out', async () => {
      const { service, functions, universe } = build();
      functions.findOneByPublicId.mockResolvedValue(threeStepRow(SequenceRunOrder.SingleShot));
      await service.start(FUNCTION_ID);
      vi.advanceTimersByTime(1100);

      service.tap(undefined, 200);
      vi.advanceTimersByTime(500);

      expect(universe.getFrame()[4]).toBe(30);
      expect(service.runningIds()).toEqual([FUNCTION_ID]);
      vi.advanceTimersByTime(600);
      expect(service.runningIds()).toEqual([]);
    });

    it('GIVEN a single shot on its last step WHEN tapped THEN the tap is ignored', async () => {
      const { service, functions, universe } = build();
      functions.findOneByPublicId.mockResolvedValue(threeStepRow(SequenceRunOrder.SingleShot));
      await service.start(FUNCTION_ID);
      vi.advanceTimersByTime(2100);

      service.tap();

      expect(universe.getFrame()[4]).toBe(30);
      vi.advanceTimersByTime(1000);
      expect(service.runningIds()).toEqual([]);
    });
  });

  describe('pause', () => {
    const pause = { functionPublicIds: [FUNCTION_ID] };

    async function started(row: ReturnType<typeof fadingRow> | ReturnType<typeof steppedRow>, stepped = false) {
      const rig = build();
      rig.functions.findOneByPublicId.mockResolvedValue(row);
      await rig.service.start(FUNCTION_ID, stepped);
      const emit = (event: string, payload: object) => rig.listeners.get(event)?.(payload as never);
      const level = (channel: number) => rig.universe.getFrame()[channel];
      return { ...rig, emit, level };
    }

    it('GIVEN a fade-in WHEN paused and resumed THEN the picture freezes and the fade goes on from there', async () => {
      const { service, emit, level } = await started(fadingRow(0, 400));
      vi.advanceTimersByTime(200);

      emit('function.pause', pause);
      vi.advanceTimersByTime(5000);
      expect(level(1)).toBe(100);
      expect(service.runningIds()).toEqual([FUNCTION_ID]);

      emit('function.resume', pause);
      vi.advanceTimersByTime(100);
      expect(level(1)).toBe(150);
      service.stop(FUNCTION_ID, false);
    });

    it('GIVEN a stop fade WHEN paused and resumed THEN it freezes and then ends', async () => {
      const { service, emit, level } = await started(fadingRow(400));
      service.stop(FUNCTION_ID);
      vi.advanceTimersByTime(200);

      emit('function.pause', pause);
      vi.advanceTimersByTime(5000);
      expect(level(1)).toBe(100);

      emit('function.resume', pause);
      vi.advanceTimersByTime(100);
      expect(level(1)).toBe(50);
      vi.advanceTimersByTime(100);
      expect(level(1)).toBe(0);
    });

    it('GIVEN a start still loading WHEN paused THEN it freezes on its first frame', async () => {
      const { service, functions, listeners, universe } = build();
      functions.findOneByPublicId.mockResolvedValue(fadingRow(0, 400));
      const starting = service.start(FUNCTION_ID);
      listeners.get('function.pause')?.(pause as never);
      vi.advanceTimersByTime(100);
      await starting;

      vi.advanceTimersByTime(5000);
      expect(universe.getFrame()[1]).toBe(0);

      listeners.get('function.resume')?.(pause as never);
      vi.advanceTimersByTime(200);
      expect(universe.getFrame()[1]).toBe(100);
      service.stop(FUNCTION_ID, false);
    });

    it('GIVEN a beat-driven function WHEN paused and resumed THEN it keeps its step and the next beat plays the next', async () => {
      const { service, emit, level } = await started(steppedRow(), true);
      service.step(FUNCTION_ID);
      const before = level(4);

      emit('function.pause', pause);
      service.step(FUNCTION_ID);
      vi.advanceTimersByTime(5000);
      expect(level(4)).toBe(before);

      emit('function.resume', pause);
      expect(level(4)).toBe(before);
      service.step(FUNCTION_ID);
      vi.advanceTimersByTime(100);
      expect(level(4)).toBe(200);
      service.stop(FUNCTION_ID, false);
    });

    it('GIVEN a tapped step WHEN paused and resumed THEN the step plays out the rest of its time', async () => {
      const { service, emit, level } = await started(steppedRow());
      service.tap(undefined, 100);
      vi.advanceTimersByTime(50);

      emit('function.pause', pause);
      vi.advanceTimersByTime(5000);
      expect(level(4)).toBe(140);

      emit('function.resume', pause);
      vi.advanceTimersByTime(25);
      expect(level(4)).toBe(170);
      service.stop(FUNCTION_ID, false);
    });

    it('GIVEN a tapped step that went dark WHEN paused THEN it stays dark', async () => {
      const { service, emit, level } = await started(steppedRow());
      service.tap();
      service.tap();
      vi.advanceTimersByTime(25);
      service.tap({ fadeIn: 0, hold: 0, fadeOut: 10 }, 400);
      vi.advanceTimersByTime(50);
      expect(level(4)).toBe(0);

      emit('function.pause', pause);
      vi.advanceTimersByTime(5000);

      expect(level(4)).toBe(0);
      service.stop(FUNCTION_ID, false);
    });

    it('GIVEN a paused function WHEN tapped or the fade time changes THEN its picture stays and goes on without a jump', async () => {
      const { service, emit, level } = await started(fadingRow(0, 400));
      vi.advanceTimersByTime(200);
      emit('function.pause', pause);

      service.tap();
      service.setFadeTime(1000);
      vi.advanceTimersByTime(5000);
      expect(level(1)).toBe(100);

      emit('function.resume', pause);
      vi.advanceTimersByTime(500);
      expect(level(1)).toBe(150);
      service.stop(FUNCTION_ID, false);
    });

    it('GIVEN a paused function WHEN stopped THEN it fades out from the frozen picture', async () => {
      const { service, emit, level } = await started(fadingRow(400));
      emit('function.pause', pause);
      vi.advanceTimersByTime(5000);

      service.stop(FUNCTION_ID);
      vi.advanceTimersByTime(200);

      expect(level(1)).toBe(100);
      vi.advanceTimersByTime(200);
      expect(level(1)).toBe(0);
    });

    it('GIVEN a paused function WHEN started again THEN it runs', async () => {
      const { service, emit, level } = await started(fadingRow(0, 400));
      emit('function.pause', pause);

      await service.start(FUNCTION_ID);
      vi.advanceTimersByTime(400);

      expect(level(1)).toBe(200);
      service.stop(FUNCTION_ID, false);
    });

    it('GIVEN a running function WHEN another one is paused THEN it keeps running', async () => {
      const { service, emit, level } = await started(fadingRow(0, 400));

      emit('function.pause', { functionPublicIds: [PAR_ID] });
      vi.advanceTimersByTime(200);

      expect(level(1)).toBe(100);
      service.stop(FUNCTION_ID, false);
    });
  });

  describe('stop all', () => {
    const OTHER_ID = '33333333-3333-4333-8333-333333333333';

    function buildWithRows() {
      const rig = build();
      rig.functions.findOneByPublicId.mockImplementation(async (publicId: string) =>
        Promise.resolve({ ...fadingRow(0, publicId === FUNCTION_ID ? 400 : 0), publicId }),
      );
      const stopAll = (except: string[]) => rig.listeners.get('function.stopAll')?.({ except } as never);
      const level = () => rig.universe.getFrame()[1];
      return { ...rig, stopAll, level };
    }

    it('GIVEN running functions WHEN all are stopped except one THEN only that one runs and was not restarted', async () => {
      const { service, stopAll, level } = buildWithRows();
      await service.start(FUNCTION_ID);
      vi.advanceTimersByTime(200);
      await service.start(OTHER_ID);

      stopAll([FUNCTION_ID]);

      expect(service.runningIds()).toEqual([FUNCTION_ID]);
      expect(level()).toBe(100);
      service.stop(FUNCTION_ID, false);
    });

    it('GIVEN a function still loading WHEN all are stopped THEN it never runs', async () => {
      const { service, stopAll, level } = buildWithRows();
      const starting = service.start(OTHER_ID);

      stopAll([]);
      await starting;

      expect(service.runningIds()).toEqual([]);
      expect(level()).toBe(0);
    });

    it('GIVEN an excepted function still loading WHEN all are stopped THEN the old output stays until it has loaded', async () => {
      const { service, stopAll, level } = buildWithRows();
      await service.start(OTHER_ID);
      const starting = service.start(FUNCTION_ID);

      stopAll([FUNCTION_ID]);
      expect(level()).toBe(200);
      await starting;

      expect(service.runningIds()).toEqual([FUNCTION_ID]);
      expect(level()).toBe(200);
      service.stop(FUNCTION_ID, false);
    });

    it('GIVEN a paused function WHEN all are stopped THEN its output goes to 0', async () => {
      const { service, listeners, stopAll, level } = buildWithRows();
      await service.start(OTHER_ID);
      listeners.get('function.pause')?.({ functionPublicIds: [OTHER_ID] } as never);

      stopAll([]);

      expect(service.runningIds()).toEqual([]);
      expect(level()).toBe(0);
    });
  });

  describe('LTP channels of the active project', () => {
    const PROJECT_ID = '33333333-3333-4333-8333-333333333333';
    const OTHER_PROJECT_ID = '44444444-4444-4444-8444-444444444444';
    const OLDER_ID = '55555555-5555-4555-8555-555555555555';
    const NEWER_ID = '66666666-6666-4666-8666-666666666666';
    const DIMMER = 1;
    const SHUTTER = 4;
    const patch = [
      {
        startAddress: 1,
        fixtureChannelMode: {
          fixtureChannelAssignments: [
            { channelNumber: DIMMER, fixtureChannelDefinition: { preset: 'IntensityMasterDimmer' } },
            { channelNumber: SHUTTER, fixtureChannelDefinition: { preset: 'ShutterStrobeSlowFast' } },
          ],
        },
      },
    ];

    function row(publicId: string, shutter: number, stopFadeOut = 0, runOrder = SequenceRunOrder.Loop) {
      return {
        publicId,
        projectId: 7,
        type: ProjectFunctionType.Sequence,
        properties: {
          type: ProjectFunctionType.Sequence,
          sequence: {
            direction: SequenceDirection.Forward,
            runOrder,
            stopFadeOut,
            steps: [
              {
                fadeIn: 0,
                hold: 1000,
                fadeOut: 0,
                dmxValues: [
                  { channel: DIMMER, value: 255 },
                  { channel: SHUTTER, value: shutter },
                ],
              },
            ],
          },
        },
      };
    }

    function fadeInRow(publicId: string, shutter: number, fadeIn: number) {
      const base = row(publicId, shutter);
      const steps = base.properties.sequence.steps.map(step => ({ ...step, fadeIn }));
      return { ...base, properties: { ...base.properties, sequence: { ...base.properties.sequence, steps } } };
    }

    const patchedProject = { projectFixtures: patch };

    async function rig(
      rows: ReturnType<typeof row>[],
      findProject = vi
        .fn<(id: string) => Promise<typeof patchedProject | undefined>>()
        .mockResolvedValue(patchedProject),
    ) {
      vi.useFakeTimers();
      const eventEmitter = new AppEventEmitter(new EventEmitter2());
      const universe = new DmxUniverseService();
      const byId = new Map(rows.map(entry => [entry.publicId, entry]));
      const service = new FunctionPlaybackService(
        {
          findOneByPublicId: vi.fn((id: string) => byId.get(id)),
        } as unknown as ProjectFunctionRepository,
        { findManyByProjectId: vi.fn().mockResolvedValue(patch) } as unknown as ProjectFixtureRepository,
        { findOneByPublicIdWithFixtures: findProject } as unknown as ProjectRepository,
        universe,
        eventEmitter,
      );
      const manual = new DmxSendService(eventEmitter, universe);
      service.onModuleInit();
      manual.onModuleInit();
      const activate = async (projectPublicId: string | null) => {
        eventEmitter.emit('project.virtualConsoleUpdated', { projectPublicId });
        await vi.advanceTimersByTimeAsync(0);
      };
      await activate(PROJECT_ID);
      const showStatus = (status: 'playing' | 'paused' | 'stopped') => {
        eventEmitter.emit('show.state', { showPublicId: null, status, positionMs: 0, durationMs: 0 });
      };
      const setManual = (value: number) => {
        eventEmitter.emit('dmx.manualValues', [{ channel: SHUTTER, value }]);
      };
      const level = (channel: number) => universe.getFrame()[channel];
      return { service, eventEmitter, activate, showStatus, setManual, level };
    }

    /** A project lookup that answers only when the test resolves it, oldest call first or in any order. */
    function deferredProjects() {
      const pending: ((project: typeof patchedProject | undefined) => void)[] = [];
      const findProject = vi.fn(
        async (_id: string) =>
          new Promise<typeof patchedProject | undefined>(resolve => {
            pending.push(resolve);
          }),
      );
      return { findProject, pending };
    }

    async function heldRig() {
      const result = await rig([row(OLDER_ID, 47)]);
      await result.service.start(OLDER_ID);
      result.service.stop(OLDER_ID);
      return result;
    }

    it('GIVEN a held shutter WHEN a function with a fade-in starts THEN its shutter fades from the held value, its dimmer from 0', async () => {
      const { service, level } = await rig([row(OLDER_ID, 47), fadeInRow(NEWER_ID, 247, 400)]);
      await service.start(OLDER_ID);
      service.stop(OLDER_ID);

      await service.start(NEWER_ID);
      expect(level(SHUTTER)).toBe(47);
      await vi.advanceTimersByTimeAsync(200);

      expect(level(SHUTTER)).toBe(147);
      expect(level(DIMMER)).toBe(128);
      service.stop(NEWER_ID, false);
    });

    it('GIVEN a clip without stop fade WHEN the next clip with a fade-in takes over THEN the dimmer never dips', async () => {
      const { service, level } = await rig([row(OLDER_ID, 47), fadeInRow(NEWER_ID, 47, 400)]);
      await service.start(OLDER_ID);

      const starting = service.start(NEWER_ID);
      service.stop(OLDER_ID);
      expect(level(DIMMER)).toBe(255);
      await starting;
      expect(level(DIMMER)).toBe(255);
      await vi.advanceTimersByTimeAsync(100);

      expect(level(DIMMER)).toBe(255);
      service.stop(NEWER_ID, false);
    });

    it('GIVEN a clip fading out WHEN the next clip fades in on the same dimmer THEN they crossfade without a dip', async () => {
      const { service, level } = await rig([row(OLDER_ID, 47, 400), fadeInRow(NEWER_ID, 47, 400)]);
      await service.start(OLDER_ID);

      const starting = service.start(NEWER_ID);
      service.stop(OLDER_ID);
      await starting;
      await vi.advanceTimersByTimeAsync(200);

      expect(level(DIMMER)).toBe(255);
      service.stop(NEWER_ID, false);
    });

    it('GIVEN a running function WHEN another starts in the background THEN the running one keeps the shutter until it stops', async () => {
      const { service, eventEmitter, level } = await rig([row(OLDER_ID, 200), row(NEWER_ID, 47)]);
      await service.start(OLDER_ID);

      eventEmitter.emit('function.start', { functionPublicId: NEWER_ID, background: true });
      await vi.advanceTimersByTimeAsync(100);
      const whileRunning = level(SHUTTER);
      service.stop(OLDER_ID);

      expect(service.runningIds()).toEqual([NEWER_ID]);
      expect(whileRunning).toBe(200);
      expect(level(SHUTTER)).toBe(47);
      service.stop(NEWER_ID, false);
    });

    it('GIVEN a running function WHEN stopped THEN its shutter holds while its dimmer goes dark', async () => {
      const { service, level } = await rig([row(OLDER_ID, 47)]);
      await service.start(OLDER_ID);

      service.stop(OLDER_ID);

      expect(level(DIMMER)).toBe(0);
      expect(level(SHUTTER)).toBe(47);
    });

    it('GIVEN a stop fade WHEN it has ended THEN the shutter holds', async () => {
      const { service, level } = await rig([row(OLDER_ID, 47, 100)]);
      await service.start(OLDER_ID);
      service.stop(OLDER_ID);

      await vi.advanceTimersByTimeAsync(150);

      expect(level(DIMMER)).toBe(0);
      expect(level(SHUTTER)).toBe(47);
    });

    it('GIVEN a running function WHEN deleted THEN its shutter does not hold', async () => {
      const { service, eventEmitter, level } = await rig([row(OLDER_ID, 47)]);
      await service.start(OLDER_ID);

      eventEmitter.emit('function.deleted', { functionPublicId: OLDER_ID });

      expect(level(SHUTTER)).toBe(0);
    });

    it('GIVEN a function in its stop fade WHEN deleted THEN its shutter does not hold', async () => {
      const { service, eventEmitter, level } = await rig([row(OLDER_ID, 47, 1000)]);
      await service.start(OLDER_ID);
      service.stop(OLDER_ID);

      eventEmitter.emit('function.deleted', { functionPublicId: OLDER_ID });

      expect(level(SHUTTER)).toBe(0);
    });

    it('GIVEN a running and a fading function WHEN the module shuts down THEN neither shutter holds', async () => {
      const { service, level } = await rig([row(OLDER_ID, 200, 1000), row(NEWER_ID, 47)]);
      await service.start(OLDER_ID);
      service.stop(OLDER_ID);
      await service.start(NEWER_ID);

      service.onModuleDestroy();

      expect(level(SHUTTER)).toBe(0);
    });

    it('GIVEN a single shot WHEN it ends by itself THEN its shutter holds', async () => {
      const { service, level } = await rig([row(OLDER_ID, 47, 0, SequenceRunOrder.SingleShot)]);
      await service.start(OLDER_ID);

      await vi.advanceTimersByTimeAsync(1100);

      expect(service.runningIds()).toEqual([]);
      expect(level(SHUTTER)).toBe(47);
    });

    it('GIVEN two patch loads of the same project WHEN the older one answers last THEN the newer patch stays', async () => {
      const { findProject, pending } = deferredProjects();
      const { service, activate, level } = await rig([row(OLDER_ID, 200), row(NEWER_ID, 47)], findProject);
      await activate(PROJECT_ID);
      pending[1]?.({ projectFixtures: [] });
      await vi.advanceTimersByTimeAsync(0);

      pending[0]?.(patchedProject);
      await vi.advanceTimersByTimeAsync(0);
      await service.start(OLDER_ID);
      await service.start(NEWER_ID);

      expect(level(SHUTTER)).toBe(200);
    });

    it('GIVEN a quick switch to another project and back WHEN the first answers last THEN the latest load wins', async () => {
      const { findProject, pending } = deferredProjects();
      const { service, activate, level } = await rig([row(OLDER_ID, 200), row(NEWER_ID, 47)], findProject);
      await activate(OTHER_PROJECT_ID);
      await activate(PROJECT_ID);
      pending[2]?.({ projectFixtures: [] });
      await vi.advanceTimersByTimeAsync(0);

      pending[0]?.(patchedProject);
      pending[1]?.(patchedProject);
      await vi.advanceTimersByTimeAsync(0);
      await service.start(OLDER_ID);
      await service.start(NEWER_ID);

      expect(level(SHUTTER)).toBe(200);
    });

    it('GIVEN a fixture without channel mode and a channel without definition WHEN listing LTP channels THEN only the undefined channel counts', () => {
      const channels = ltpChannelsOf([
        { startAddress: 1, fixtureChannelMode: null },
        {
          startAddress: 10,
          fixtureChannelMode: {
            fixtureChannelAssignments: [
              { channelNumber: 1, fixtureChannelDefinition: null },
              { channelNumber: 2, fixtureChannelDefinition: { preset: 'IntensityRed' } },
            ],
          },
        },
      ]);

      expect(channels).toEqual([10]);
    });

    it('GIVEN an active patch WHEN reloading it fails THEN the LTP channels stay', async () => {
      const findProject = vi
        .fn<(id: string) => Promise<typeof patchedProject | undefined>>()
        .mockResolvedValueOnce(patchedProject)
        .mockRejectedValueOnce(new Error('database gone'));
      const { service, activate, level } = await rig([row(OLDER_ID, 200), row(NEWER_ID, 47)], findProject);

      await activate(PROJECT_ID);
      await service.start(OLDER_ID);
      await service.start(NEWER_ID);

      expect(level(SHUTTER)).toBe(47);
    });

    it('GIVEN a held shutter WHEN a playing show stops THEN it is released', async () => {
      const { showStatus, level } = await heldRig();
      showStatus('playing');

      showStatus('stopped');

      expect(level(SHUTTER)).toBe(0);
    });

    it('GIVEN a held shutter WHEN a playing show pauses THEN it holds', async () => {
      const { showStatus, level } = await heldRig();
      showStatus('playing');

      showStatus('paused');

      expect(level(SHUTTER)).toBe(47);
    });

    it('GIVEN a held shutter WHEN a stopped show reports stopped again THEN it holds', async () => {
      const { showStatus, level } = await heldRig();

      showStatus('stopped');

      expect(level(SHUTTER)).toBe(47);
    });

    it('GIVEN the show stopped during a stop fade WHEN the fade ends THEN nothing holds', async () => {
      const { service, showStatus, level } = await rig([row(OLDER_ID, 47, 100)]);
      showStatus('playing');
      await service.start(OLDER_ID);
      service.stop(OLDER_ID);
      showStatus('stopped');

      await vi.advanceTimersByTimeAsync(150);

      expect(level(SHUTTER)).toBe(0);
    });

    it('GIVEN a held shutter WHEN the same project is activated again THEN it holds', async () => {
      const { activate, level } = await heldRig();

      await activate(PROJECT_ID);

      expect(level(SHUTTER)).toBe(47);
    });

    it('GIVEN a held shutter WHEN another project is activated THEN it is released', async () => {
      const { activate, level } = await heldRig();

      await activate(OTHER_PROJECT_ID);

      expect(level(SHUTTER)).toBe(0);
    });

    it('GIVEN a held shutter WHEN no project is active any more THEN it is released', async () => {
      const { activate, level } = await heldRig();

      await activate(null);

      expect(level(SHUTTER)).toBe(0);
    });

    it('GIVEN a running function WHEN a manual value above 0 arrives THEN the manual value wins', async () => {
      const { service, setManual, level } = await rig([row(OLDER_ID, 200)]);
      await service.start(OLDER_ID);

      setManual(50);

      expect(level(SHUTTER)).toBe(50);
    });

    it('GIVEN a manual value over a function WHEN it goes to 0 THEN the function shows again', async () => {
      const { service, setManual, level } = await rig([row(OLDER_ID, 200)]);
      await service.start(OLDER_ID);
      setManual(50);

      setManual(0);

      expect(level(SHUTTER)).toBe(200);
    });

    it('GIVEN a running function WHEN a second one starts THEN the later one wins even with a lower value', async () => {
      const { service, level } = await rig([row(OLDER_ID, 200), row(NEWER_ID, 47)]);
      await service.start(OLDER_ID);

      await service.start(NEWER_ID);

      expect(level(SHUTTER)).toBe(47);
    });

    it('GIVEN a function in its stop fade WHEN restarted THEN it wins again', async () => {
      const { service, level } = await rig([row(OLDER_ID, 200, 1000), row(NEWER_ID, 47)]);
      await service.start(OLDER_ID);
      await service.start(NEWER_ID);
      service.stop(OLDER_ID);

      await service.start(OLDER_ID);

      expect(level(SHUTTER)).toBe(200);
    });

    it('GIVEN no active patch WHEN two functions set the shutter THEN the highest value wins', async () => {
      const { service, activate, level } = await rig([row(OLDER_ID, 200), row(NEWER_ID, 47)]);
      await activate(null);
      await service.start(OLDER_ID);

      await service.start(NEWER_ID);

      expect(level(SHUTTER)).toBe(200);
    });
  });
});
