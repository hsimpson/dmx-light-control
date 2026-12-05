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
import { ProjectFixtureRepository } from '@/projects/repositories/project-fixture.repository';
import { ProjectFunctionRepository } from '@/projects/repositories/project-function.repository';
import { EventEmitter2 } from 'eventemitter2';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FunctionPlaybackService } from './function-playback.service';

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
        fadeOut: 0,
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

    it('GIVEN a tap gap WHEN no next tap comes THEN the step holds until the tap is overdue, then free-runs', async () => {
      const { service, functions, universe } = build();
      functions.findOneByPublicId.mockResolvedValue(threeStepRow());
      await service.start(FUNCTION_ID);

      service.tap({ fadeIn: 0, hold: 100, fadeOut: 0 }, 200);
      vi.advanceTimersByTime(275);
      expect(universe.getFrame()[4]).toBe(20);
      vi.advanceTimersByTime(50);
      expect(universe.getFrame()[4]).toBe(30);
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
});
