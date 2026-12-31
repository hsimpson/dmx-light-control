import { AppEventEmitter } from '@/events/app-event-emitter';
import {
  AUDIO_OUTPUT_QUEUED_BUFFERS,
  AudioOutputService,
  type AudioOutputSource,
} from '@/io/audio-output/audio-output.service';
import { DmxUniverseService } from '@/io/dmx/dmx-universe.service';
import { FunctionPlaybackService } from '@/io/function-playback/function-playback.service';
import type { ShowPlaybackState } from '@/io/show-playback/show-events';
import { ProjectFixtureRepository } from '@/projects/repositories/project-fixture.repository';
import { ProjectFunctionRepository } from '@/projects/repositories/project-function.repository';
import { createE2eApp } from '@/testhelpers/e2e-app';
import { graphqlQuery } from '@/testhelpers/graphql-test-client';
import { kickTrackWav } from '@/testhelpers/wav';
import { NestFastifyApplication } from '@nestjs/platform-fastify';
import gql from 'graphql-tag';
import { randomUUID } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

/** Every test function plays on this DMX channel. */
const CHANNEL = 7;

type Emitted = {
  event: string;
  functionPublicId?: string;
  sourceId?: string;
  stepped?: boolean;
  beats?: number;
  ownTempo?: boolean;
  background?: boolean;
};

/** Stands in for the sound card: the test pulls buffers the way the device would. */
type FakeOutput = Pick<AudioOutputService, 'openHandle' | 'setSource' | 'listOutputs' | 'sync' | 'onModuleDestroy'> & {
  handle: string | null;
  source: AudioOutputSource | null;
};

const output: FakeOutput = {
  handle: null,
  source: null,
  openHandle(): string | null {
    return this.handle;
  },
  setSource(source: AudioOutputSource | null): void {
    this.source = source;
  },
  listOutputs: () => [],
  sync: () => undefined,
  onModuleDestroy: () => undefined,
};

describe('Show playback', () => {
  let app: NestFastifyApplication;
  let assetsRoot: string;
  let events: AppEventEmitter;
  let projectPublicId: string;
  let emitted: Emitted[];
  let states: ShowPlaybackState[];

  const server = () => app.getHttpAdapter().getInstance().server;

  async function mutate<T>(query: ReturnType<typeof gql>, variables: Record<string, unknown>): Promise<T> {
    const result = await graphqlQuery<T>(server(), query, { variables });
    expect(result.errors).toBeUndefined();
    if (!result.data) throw new Error('no data');
    return result.data;
  }

  async function addFunction(name: string, stopFadeOut = 0, values = [100, 200]): Promise<string> {
    const data = await mutate<{ addProjectFunction: { publicId: string } }>(
      gql`
        mutation ($input: AddProjectFunctionInput!) {
          addProjectFunction(input: $input) {
            publicId
          }
        }
      `,
      {
        input: {
          projectPublicId,
          name,
          type: 'Sequence',
          sequence: {
            direction: 'Forward',
            runOrder: 'Loop',
            stopFadeOut,
            steps: values.map(value => ({
              fadeIn: 0,
              hold: 100,
              fadeOut: 0,
              dmxValues: [{ channel: CHANNEL, value }],
            })),
          },
        },
      },
    );
    return data.addProjectFunction.publicId;
  }

  type ClipInput = { functionPublicId: string; startMs: number; durationMs: number; followBeat?: boolean };

  /** A show with a 3 s kick track (beats at 0, 500, … 2500 ms) and the clips on track `t1`, then `t2`, … */
  async function addShow(...tracks: ClipInput[][]) {
    const created = await mutate<{ addShow: { publicId: string } }>(
      gql`
        mutation ($input: AddShowInput!) {
          addShow(input: $input) {
            publicId
          }
        }
      `,
      { input: { projectPublicId, name: `Show ${Date.now()} ${Math.random()}` } },
    );
    const showPublicId = created.addShow.publicId;
    const boundary = '----showPlaybackBoundary';
    const upload = await app
      .getHttpAdapter()
      .getInstance()
      .inject({
        method: 'POST',
        url: `/shows/${showPublicId}/audio`,
        headers: { 'content-type': `multipart/form-data; boundary=${boundary}` },
        payload: Buffer.concat([
          Buffer.from(
            `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="kicks.wav"\r\nContent-Type: audio/wav\r\n\r\n`,
          ),
          kickTrackWav(48000, 3000, 500, 0),
          Buffer.from(`\r\n--${boundary}--\r\n`),
        ]),
      });
    expect(upload.statusCode).toBe(201);
    const updated = await mutate<{ updateShow: { beatsMs: number[] } }>(
      gql`
        mutation ($input: UpdateShowInput!) {
          updateShow(input: $input) {
            beatsMs
          }
        }
      `,
      {
        input: {
          publicId: showPublicId,
          lightTracks: tracks.map((clips, track) => ({
            id: `t${track + 1}`,
            name: `Track ${track + 1}`,
            clips: clips.map((clip, index) => ({ id: `t${track + 1}-c${index}`, followBeat: true, ...clip })),
          })),
        },
      },
    );
    return { showPublicId, beatsMs: updated.updateShow.beatsMs };
  }

  async function configureShow(showPublicId: string, options: Record<string, unknown>): Promise<void> {
    await mutate(
      gql`
        mutation ($input: UpdateShowInput!) {
          updateShow(input: $input) {
            publicId
          }
        }
      `,
      { input: { publicId: showPublicId, ...options } },
    );
  }

  const stoppedIds = () => ofKind('function.stop').map(entry => entry.functionPublicId);

  // Real time, not faked: playback and function playback load from the database in between.
  const settle = async () => new Promise(resolve => setTimeout(resolve, 5));

  /** Advances show time tick by tick. */
  async function run(ms: number): Promise<void> {
    for (let elapsed = 0; elapsed < ms; elapsed += 25) {
      vi.advanceTimersByTime(25);
      await settle();
    }
  }

  async function play(showPublicId: string, fromMs?: number): Promise<void> {
    const before = states.length;
    events.emit('show.play', { showPublicId, fromMs });
    while (!states.slice(before).some(state => state.status === 'playing')) await settle();
  }

  const level = () => app.get(DmxUniverseService).getFrame()[CHANNEL] ?? 0;

  const beatsUpTo = (beatsMs: number[], ms: number) => beatsMs.filter(beat => beat <= ms).length;

  const ofKind = (event: string) => emitted.filter(entry => entry.event === event);

  beforeAll(async () => {
    assetsRoot = await mkdtemp(join(tmpdir(), 'show-playback-e2e-'));
    process.env.FIXTURE_ASSETS_ROOT = assetsRoot;
    app = await createE2eApp(builder => builder.overrideProvider(AudioOutputService).useValue(output));
    events = app.get(AppEventEmitter);
    for (const event of ['function.start', 'function.step', 'function.stop'] as const) {
      events.on(event, payload => {
        emitted.push({ event, ...payload });
      });
    }
    events.on('show.state', state => {
      states.push(state);
    });
    const created = await mutate<{ createProject: { publicId: string } }>(
      gql`
        mutation ($input: CreateProjectInput!) {
          createProject(input: $input) {
            publicId
          }
        }
      `,
      { input: { name: `Show playback ${Date.now()}` } },
    );
    projectPublicId = created.createProject.publicId;
  });

  beforeEach(() => {
    emitted = [];
    states = [];
    output.handle = null;
    output.source = null;
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
  });

  afterEach(() => {
    events.emit('show.stop');
    for (const trackId of ['t1', 't2']) events.emit('show.track', { trackId, solo: false, muted: false });
    vi.useRealTimers();
  });

  afterAll(async () => {
    await app.close();
    await rm(assetsRoot, { recursive: true, force: true });
    delete process.env.FIXTURE_ASSETS_ROOT;
  });

  it('GIVEN a follow-beat clip WHEN the show plays without audio output THEN it starts stepped and steps per beat', async () => {
    const chase = await addFunction(`Chase ${Date.now()}`);
    const { showPublicId: show, beatsMs } = await addShow([{ functionPublicId: chase, startMs: 0, durationMs: 3000 }]);

    await play(show);
    await run(1100);

    expect(ofKind('function.start').map(({ functionPublicId, stepped }) => [functionPublicId, stepped])).toEqual([
      [chase, true],
    ]);
    const startBeats = ofKind('function.start')[0]?.beats ?? 0;
    // Kicks every 500 ms: whatever the start did not count, steps deliver.
    expect(beatsMs.length).toBeGreaterThanOrEqual(4);
    expect(startBeats + ofKind('function.step').length).toBe(beatsUpTo(beatsMs, 1100));
    expect(states.at(-1)).toMatchObject({ showPublicId: show, status: 'playing', durationMs: 3000 });
  });

  it('GIVEN a playing show WHEN paused and resumed THEN the light freezes and its functions go on without a restart', async () => {
    const chase = await addFunction(`Pause ${Date.now()}`);
    const { showPublicId: show, beatsMs } = await addShow([{ functionPublicId: chase, startMs: 0, durationMs: 3000 }]);
    await play(show);
    await run(1300);

    const before = level();
    events.emit('show.pause');
    const paused = states.at(-1);
    await run(500);

    expect(before).toBeGreaterThan(0);
    expect(level()).toBe(before);
    expect(paused).toMatchObject({ status: 'paused' });
    expect(paused?.positionMs).toBeGreaterThanOrEqual(1250);
    expect(states.at(-1)?.positionMs).toBe(paused?.positionMs);

    await play(show);
    await run(600);

    expect(ofKind('function.stop')).toEqual([]);
    expect(ofKind('function.start')).toHaveLength(1);
    const beats = (ofKind('function.start')[0]?.beats ?? 0) + ofKind('function.step').length;
    expect(beats).toBe(beatsUpTo(beatsMs, states.at(-1)?.positionMs ?? 0));
  });

  it('GIVEN a paused show WHEN stopped THEN its light goes out', async () => {
    const chase = await addFunction(`Pause stop ${Date.now()}`);
    const { showPublicId: show } = await addShow([{ functionPublicId: chase, startMs: 0, durationMs: 3000 }]);
    await play(show);
    await run(1300);
    events.emit('show.pause');
    await run(100);

    events.emit('show.stop');

    expect(level()).toBe(0);
    expect(ofKind('function.stop').map(entry => entry.functionPublicId)).toEqual([chase]);
    expect(states.at(-1)).toMatchObject({ status: 'stopped' });
  });

  it('GIVEN a paused show WHEN it jumps behind the clip THEN the frozen light goes out', async () => {
    const chase = await addFunction(`Pause jump ${Date.now()}`);
    const { showPublicId: show } = await addShow([{ functionPublicId: chase, startMs: 0, durationMs: 1500 }]);
    await play(show);
    await run(1300);
    events.emit('show.pause');
    await run(100);

    await play(show, 2000);

    expect(level()).toBe(0);
    expect(states.map(state => state.status)).not.toContain('stopped');
  });

  it('GIVEN an ended clip still fading out WHEN paused THEN the fade freezes, and a stop lets it end', async () => {
    // Only intensity channels fade on stop: patch a dimmer on the channel.
    const patch = vi.spyOn(app.get(ProjectFixtureRepository), 'findManyByProjectId').mockResolvedValue([
      {
        startAddress: CHANNEL,
        fixtureChannelMode: {
          fixtureChannelAssignments: [
            { channelNumber: 1, fixtureChannelDefinition: { preset: 'IntensityMasterDimmer' } },
          ],
        },
      },
    ] as never);
    const wash = await addFunction(`Pause fade ${Date.now()}`, 1000);
    const { showPublicId: show } = await addShow([{ functionPublicId: wash, startMs: 0, durationMs: 1000 }]);
    await play(show);
    await run(1500);

    const before = level();
    events.emit('show.pause');
    await run(2000);
    expect(before).toBeGreaterThan(0);
    expect(before).toBeLessThan(200);
    expect(level()).toBe(before);

    events.emit('show.stop');
    await run(1000);
    expect(level()).toBe(0);
    patch.mockRestore();
  });

  it('GIVEN a function the console runs WHEN the show pauses THEN that function keeps playing', async () => {
    const chase = await addFunction(`Pause console ${Date.now()}`);
    const { showPublicId: show } = await addShow([{ functionPublicId: chase, startMs: 0, durationMs: 3000 }]);
    events.emit('function.start', { functionPublicId: chase });
    await run(25);
    await play(show);
    await run(100);

    events.emit('show.pause');
    const levels = new Set<number>();
    for (let tick = 0; tick < 12; tick++) {
      await run(25);
      levels.add(level());
    }

    expect([...levels].sort()).toEqual([100, 200]);
    events.emit('function.stop', { functionPublicId: chase });
  });

  it('GIVEN a paused show WHEN the console stops its function THEN Play starts it again for its clip', async () => {
    const chase = await addFunction(`Pause flash ${Date.now()}`);
    const { showPublicId: show } = await addShow([{ functionPublicId: chase, startMs: 0, durationMs: 3000 }]);
    await play(show);
    await run(1300);
    events.emit('show.pause');
    events.emit('function.stop', { functionPublicId: chase });
    expect(level()).toBe(0);

    await play(show);
    await run(100);

    expect(level()).toBeGreaterThan(0);
  });

  it('GIVEN a paused show WHEN the console takes over its function THEN the show no longer stops it', async () => {
    const chase = await addFunction(`Pause takeover ${Date.now()}`);
    const { showPublicId: show } = await addShow([{ functionPublicId: chase, startMs: 0, durationMs: 3000 }]);
    await play(show);
    await run(1300);
    events.emit('show.pause');
    events.emit('function.stop', { functionPublicId: chase });
    events.emit('function.start', { functionPublicId: chase });
    await run(50);

    await play(show);
    await run(100);
    events.emit('show.stop');

    expect(level()).toBeGreaterThan(0);
    events.emit('function.stop', { functionPublicId: chase });
  });

  it('GIVEN a paused show WHEN another show plays THEN the frozen light goes out', async () => {
    const chase = await addFunction(`Pause other ${Date.now()}`);
    const { showPublicId: show } = await addShow([{ functionPublicId: chase, startMs: 0, durationMs: 3000 }]);
    const { showPublicId: other } = await addShow([]);
    await play(show);
    await run(1300);
    events.emit('show.pause');

    await play(other);

    expect(level()).toBe(0);
  });

  async function pausedShow(name: string): Promise<string> {
    const chase = await addFunction(`${name} ${Date.now()}`);
    const { showPublicId } = await addShow([{ functionPublicId: chase, startMs: 0, durationMs: 3000 }]);
    await play(showPublicId);
    await run(1300);
    events.emit('show.pause');
    expect(level()).toBeGreaterThan(0);
    return showPublicId;
  }

  async function deleteShow(publicId: string): Promise<void> {
    await mutate(
      gql`
        mutation ($publicId: UUID!) {
          deleteShow(publicId: $publicId) {
            deleted
          }
        }
      `,
      { publicId },
    );
  }

  async function activateProject(publicId: string): Promise<void> {
    await mutate(
      gql`
        mutation ($publicId: UUID!) {
          activateProject(publicId: $publicId) {
            publicId
          }
        }
      `,
      { publicId },
    );
  }

  it('GIVEN a paused show WHEN it is deleted THEN it stops and its light goes out', async () => {
    const show = await pausedShow('Delete paused');

    await deleteShow(show);

    expect(level()).toBe(0);
    expect(states.at(-1)).toMatchObject({ showPublicId: null, status: 'stopped' });
  });

  it('GIVEN a paused show WHEN a project import removes it THEN it stops and its light goes out', async () => {
    const show = await pausedShow('Import removes');

    events.emit('shows.removed', { showPublicIds: [show] });

    expect(level()).toBe(0);
    expect(states.at(-1)).toMatchObject({ status: 'stopped' });
  });

  it('GIVEN a paused show WHEN another show is deleted THEN it stays paused', async () => {
    const { showPublicId: other } = await addShow([]);
    await pausedShow('Delete other');
    const before = level();

    await deleteShow(other);

    expect(level()).toBe(before);
    expect(states.at(-1)).toMatchObject({ status: 'paused' });
  });

  it('GIVEN a paused show WHEN its project is activated again THEN it stays paused, and another project stops it', async () => {
    const other = await mutate<{ createProject: { publicId: string } }>(
      gql`
        mutation ($input: CreateProjectInput!) {
          createProject(input: $input) {
            publicId
          }
        }
      `,
      { input: { name: `Other project ${Date.now()}` } },
    );
    await activateProject(projectPublicId);
    await pausedShow('Switch project');
    const before = level();

    await activateProject(projectPublicId);
    expect(level()).toBe(before);
    expect(states.at(-1)).toMatchObject({ status: 'paused' });

    await activateProject(other.createProject.publicId);
    expect(level()).toBe(0);
    expect(states.at(-1)).toMatchObject({ status: 'stopped' });
  });

  it('GIVEN back-to-back clips of a function WHEN the show plays to the end THEN it restarts once and the show stops', async () => {
    const chase = await addFunction(`Back ${Date.now()}`);
    const { showPublicId: show } = await addShow([
      { functionPublicId: chase, startMs: 0, durationMs: 1000 },
      { functionPublicId: chase, startMs: 1000, durationMs: 1000 },
    ]);

    await play(show);
    await run(3100);

    expect(ofKind('function.start')).toHaveLength(2);
    expect(ofKind('function.stop')).toHaveLength(2);
    expect(states.at(-1)).toMatchObject({ showPublicId: null, status: 'stopped' });
  });

  it('GIVEN a clip that ends where another function starts WHEN the show plays THEN the new clip starts before the old one stops', async () => {
    const first = await addFunction(`Hand A ${Date.now()}`);
    const second = await addFunction(`Hand B ${Date.now()}`);
    const { showPublicId: show } = await addShow([
      { functionPublicId: first, startMs: 0, durationMs: 1000 },
      { functionPublicId: second, startMs: 1000, durationMs: 1000 },
    ]);

    await play(show);
    await run(1200);

    const handover = emitted.filter(
      entry =>
        (entry.event === 'function.start' && entry.functionPublicId === second) ||
        (entry.event === 'function.stop' && entry.functionPublicId === first),
    );
    expect(handover.map(entry => entry.event)).toEqual(['function.start', 'function.stop']);
  });

  it('GIVEN a playing show WHEN it jumps to another position THEN it never reports stopped in between', async () => {
    const chase = await addFunction(`Jump ${Date.now()}`);
    const { showPublicId: show } = await addShow([{ functionPublicId: chase, startMs: 0, durationMs: 3000 }]);
    await play(show);
    await run(300);
    const before = states.length;

    await play(show, 2000);

    expect(states.slice(before).map(state => state.status)).not.toContain('stopped');
  });

  it('GIVEN a show still loading WHEN stop arrives THEN it never starts', async () => {
    const chase = await addFunction(`Race ${Date.now()}`);
    const { showPublicId: show } = await addShow([{ functionPublicId: chase, startMs: 0, durationMs: 3000 }]);

    events.emit('show.play', { showPublicId: show });
    events.emit('show.stop');
    await run(500);

    expect(states.some(state => state.status === 'playing')).toBe(false);
    expect(ofKind('function.start')).toEqual([]);
  });

  it('GIVEN a function the console already runs WHEN a show clip covers it THEN the show leaves it alone', async () => {
    const chase = await addFunction(`Console ${Date.now()}`);
    const { showPublicId: show } = await addShow([{ functionPublicId: chase, startMs: 0, durationMs: 500 }]);
    events.emit('function.start', { functionPublicId: chase });
    await run(25);
    emitted = [];

    await play(show);
    await run(1000);

    expect(emitted).toEqual([]);
    events.emit('function.stop', { functionPublicId: chase });
  });

  const runningIds = () => app.get(FunctionPlaybackService).runningIds();

  it('GIVEN a show that stops running functions WHEN it starts THEN the console functions stop and its clip plays', async () => {
    const chase = await addFunction(`Taken over ${Date.now()}`);
    const wash = await addFunction(`Leftover ${Date.now()}`);
    const { showPublicId: show } = await addShow([{ functionPublicId: chase, startMs: 0, durationMs: 3000 }]);
    await configureShow(show, { stopRunningFunctions: true });
    events.emit('function.start', { functionPublicId: chase });
    events.emit('function.start', { functionPublicId: wash });
    await run(100);
    emitted = [];

    await play(show);
    await run(100);

    expect(ofKind('function.start')).toMatchObject([{ functionPublicId: chase, stepped: true }]);
    expect(runningIds()).toEqual([chase]);
  });

  it('GIVEN a show without the option WHEN it starts THEN running functions keep playing', async () => {
    const wash = await addFunction(`Kept ${Date.now()}`);
    const { showPublicId: show } = await addShow([]);
    events.emit('function.start', { functionPublicId: wash });
    await run(100);

    await play(show);
    await run(100);

    expect(stoppedIds()).toEqual([]);
    expect(runningIds()).toEqual([wash]);
    events.emit('function.stop', { functionPublicId: wash });
  });

  it('GIVEN a function started during such a show WHEN it jumps or resumes THEN the function keeps playing', async () => {
    const wash = await addFunction(`Mid show ${Date.now()}`);
    const { showPublicId: show } = await addShow([]);
    await configureShow(show, { stopRunningFunctions: true });
    await play(show);
    events.emit('function.start', { functionPublicId: wash });
    await run(100);

    // Twice in a row: the second jump arrives while the first still loads.
    events.emit('show.play', { showPublicId: show, fromMs: 500 });
    await play(show, 1000);
    events.emit('show.pause');
    await play(show);
    events.emit('show.pause');
    await play(show, 1500);
    await run(100);

    expect(stoppedIds()).toEqual([]);
    expect(runningIds()).toEqual([wash]);
    events.emit('function.stop', { functionPublicId: wash });
  });

  it('GIVEN another show playing WHEN such a show starts, or starts again after a stop THEN running functions stop', async () => {
    const wash = await addFunction(`Switch ${Date.now()}`);
    const { showPublicId: first } = await addShow([]);
    const { showPublicId: second } = await addShow([]);
    await configureShow(second, { stopRunningFunctions: true });
    await play(first);
    events.emit('function.start', { functionPublicId: wash });
    await run(100);

    await play(second);
    expect(runningIds()).toEqual([]);

    events.emit('show.stop');
    events.emit('function.start', { functionPublicId: wash });
    await run(100);
    await play(second);
    expect(runningIds()).toEqual([]);
  });

  it('GIVEN end functions WHEN the show plays to its end THEN they take over without a dark moment', async () => {
    const chase = await addFunction(`Show light ${Date.now()}`);
    const wash = await addFunction(`Base ${Date.now()}`);
    const { showPublicId: show } = await addShow([{ functionPublicId: chase, startMs: 0, durationMs: 3000 }]);
    await configureShow(show, { endFunctionPublicIds: [wash] });
    await play(show, 2800);
    await run(100);

    const levels: number[] = [];
    for (let tick = 0; tick < 12; tick++) {
      vi.advanceTimersByTime(25);
      levels.push(level());
      await settle();
      levels.push(level());
    }

    expect(states.at(-1)).toMatchObject({ status: 'stopped' });
    expect(Math.min(...levels)).toBeGreaterThan(0);
    expect(runningIds()).toEqual([wash]);
    events.emit('function.stop', { functionPublicId: wash });
  });

  it.each(['playing', 'paused'])('GIVEN a %s show WHEN stopped THEN its end functions start once', async status => {
    const chase = await addFunction(`Stop light ${Date.now()}`);
    const wash = await addFunction(`Stop base ${Date.now()}`);
    const { showPublicId: show } = await addShow([{ functionPublicId: chase, startMs: 0, durationMs: 3000 }]);
    await configureShow(show, { endFunctionPublicIds: [wash] });
    await play(show);
    await run(100);
    if (status === 'paused') events.emit('show.pause');

    events.emit('show.stop');
    events.emit('show.stop');
    await run(50);

    // Only the show's own clips are exempt from a tapped tempo.
    expect(ofKind('function.start').map(entry => [entry.functionPublicId, entry.ownTempo])).toEqual([
      [chase, true],
      [wash, undefined],
    ]);
    expect(runningIds()).toEqual([wash]);
    events.emit('function.stop', { functionPublicId: wash });
  });

  it('GIVEN an end function the show steps by beat WHEN the show ends THEN it runs free from its first step', async () => {
    const chase = await addFunction(`Both ${Date.now()}`);
    const { showPublicId: show } = await addShow([{ functionPublicId: chase, startMs: 0, durationMs: 3000 }]);
    await configureShow(show, { endFunctionPublicIds: [chase] });
    await play(show);
    await run(100);

    events.emit('show.stop');
    const levels = new Set<number>();
    for (let tick = 0; tick < 12; tick++) {
      await run(25);
      levels.add(level());
    }

    expect(runningIds()).toEqual([chase]);
    expect([...levels].sort()).toEqual([100, 200]);
    events.emit('function.stop', { functionPublicId: chase });
  });

  it('GIVEN an end function the console already runs WHEN the show stops THEN it is not restarted', async () => {
    const wash = await addFunction(`Console base ${Date.now()}`);
    const { showPublicId: show } = await addShow([]);
    await configureShow(show, { endFunctionPublicIds: [wash] });
    events.emit('function.start', { functionPublicId: wash });
    await run(50);
    await play(show);

    events.emit('show.stop');
    await run(50);

    expect(ofKind('function.start')).toHaveLength(1);
    expect(runningIds()).toEqual([wash]);
    events.emit('function.stop', { functionPublicId: wash });
  });

  it('GIVEN end functions WHEN the show jumps, gives way to another show or is deleted THEN they do not start', async () => {
    const wash = await addFunction(`Not ended ${Date.now()}`);
    const { showPublicId: first } = await addShow([]);
    const { showPublicId: second } = await addShow([]);
    await configureShow(first, { endFunctionPublicIds: [wash] });
    await configureShow(second, { endFunctionPublicIds: [wash] });

    await play(first);
    await play(first, 1000);
    await play(second);
    events.emit('show.deleted', { showPublicId: second });
    await run(50);

    expect(states.at(-1)).toMatchObject({ status: 'stopped' });
    expect(ofKind('function.start')).toEqual([]);
  });

  describe('start functions', () => {
    const BASE = 47;
    const addBase = async () => addFunction(`Start base ${Date.now()} ${Math.random()}`, 0, [BASE]);
    const startsOf = (id: string) => ofKind('function.start').filter(entry => entry.functionPublicId === id);

    /** The function loads only once the returned callback runs. */
    function holdLoading(slow: string): () => void {
      const functions = app.get(ProjectFunctionRepository);
      const load = functions.findOneByPublicId.bind(functions);
      let release = (): void => undefined;
      const gate = new Promise<void>(resolve => {
        release = resolve;
      });
      const spy = vi.spyOn(functions, 'findOneByPublicId').mockImplementation(async id => {
        if (id === slow) await gate;
        return load(id);
      });
      return () => {
        release();
        spy.mockRestore();
      };
    }

    afterEach(() => {
      events.emit('function.stopAll', { except: [] });
    });

    it('GIVEN start functions WHEN the show starts, resumes and jumps THEN they start once and run free in the background', async () => {
      const base = await addBase();
      const { showPublicId: show } = await addShow([]);
      await configureShow(show, { startFunctionPublicIds: [base] });

      await play(show);
      await run(50);
      events.emit('show.pause');
      await play(show);
      await play(show, 1500);
      await run(50);

      expect(ofKind('function.start')).toEqual([{ event: 'function.start', functionPublicId: base, background: true }]);
      expect(runningIds()).toEqual([base]);
    });

    it('GIVEN a start function the user stopped WHEN the show jumps THEN it stays off', async () => {
      const base = await addBase();
      const { showPublicId: show } = await addShow([]);
      await configureShow(show, { startFunctionPublicIds: [base] });
      await play(show);
      await run(50);

      events.emit('function.stop', { functionPublicId: base });
      await play(show, 1500);
      await run(50);

      expect(runningIds()).toEqual([]);
    });

    it('GIVEN a show that stops running functions WHEN a start function already runs THEN only it carries on, without a restart', async () => {
      const base = await addBase();
      const wash = await addFunction(`Start wash ${Date.now()}`);
      const { showPublicId: show } = await addShow([]);
      await configureShow(show, { startFunctionPublicIds: [base], stopRunningFunctions: true });
      events.emit('function.start', { functionPublicId: base });
      events.emit('function.start', { functionPublicId: wash });
      await run(50);

      await play(show);
      await run(50);

      expect(runningIds()).toEqual([base]);
      expect(startsOf(base)).toHaveLength(1);
    });

    it('GIVEN a show that stops running functions WHEN its start function is not running THEN it takes over without a dark moment', async () => {
      const base = await addBase();
      const wash = await addFunction(`Start leftover ${Date.now()}`);
      const { showPublicId: show } = await addShow([]);
      await configureShow(show, { startFunctionPublicIds: [base], stopRunningFunctions: true });
      events.emit('function.start', { functionPublicId: wash });
      await run(50);

      const levels: number[] = [];
      events.on('dmx.channelValues', () => {
        levels.push(level());
      });
      await play(show);
      await run(50);

      expect(runningIds()).toEqual([base]);
      expect(level()).toBe(BASE);
      expect(levels).not.toContain(0);
    });

    it('GIVEN a show that stops running functions but has no start functions WHEN a clip starts at 0 ms THEN it takes over without a dark moment', async () => {
      const wash = await addBase();
      const chase = await addFunction(`Opening clip ${Date.now()}`, 0, [80]);
      const { showPublicId: show } = await addShow([
        { functionPublicId: chase, startMs: 0, durationMs: 3000, followBeat: false },
      ]);
      await configureShow(show, { stopRunningFunctions: true });
      events.emit('function.start', { functionPublicId: wash });
      await run(50);

      const levels: number[] = [];
      events.on('dmx.channelValues', () => {
        levels.push(level());
      });
      await play(show);
      await run(50);

      expect(runningIds()).toEqual([chase]);
      expect(level()).toBe(80);
      expect(levels).not.toContain(0);
    });

    it('GIVEN a clip at 0 ms on a function the console runs WHEN a show that stops running functions starts THEN the clip restarts it', async () => {
      const chase = await addFunction(`Console clip ${Date.now()}`, 0, [80]);
      const { showPublicId: show } = await addShow([
        { functionPublicId: chase, startMs: 0, durationMs: 3000, followBeat: false },
      ]);
      await configureShow(show, { stopRunningFunctions: true });
      events.emit('function.start', { functionPublicId: chase });
      await run(50);

      await play(show);
      await run(50);

      expect(runningIds()).toEqual([chase]);
      expect(startsOf(chase)).toHaveLength(2);
      expect(stoppedIds()).toEqual([]);
    });

    it('GIVEN a running start function WHEN the show pauses and stops THEN it is neither frozen nor stopped', async () => {
      const base = await addBase();
      const paused: string[][] = [];
      events.on('function.pause', ({ functionPublicIds }) => {
        paused.push(functionPublicIds);
      });
      const { showPublicId: show } = await addShow([]);
      await configureShow(show, { startFunctionPublicIds: [base] });
      await play(show);
      await run(50);

      events.emit('show.pause');
      events.emit('show.stop');
      await run(50);

      expect(paused).toEqual([[]]);
      expect(runningIds()).toEqual([base]);
    });

    it('GIVEN a running start function WHEN the show plays to its end THEN it keeps running', async () => {
      const base = await addBase();
      const { showPublicId: show } = await addShow([]);
      await configureShow(show, { startFunctionPublicIds: [base] });

      await play(show, 2900);
      await run(200);

      expect(states.at(-1)).toMatchObject({ status: 'stopped' });
      expect(runningIds()).toEqual([base]);
    });

    it.each([true, false])(
      'GIVEN a start function of the last show WHEN a show that stops running functions follows (listed there: %s) THEN only a listed one stays, without a restart',
      async listed => {
        const base = await addBase();
        const { showPublicId: first } = await addShow([]);
        const { showPublicId: second } = await addShow([]);
        await configureShow(first, { startFunctionPublicIds: [base] });
        await configureShow(second, {
          startFunctionPublicIds: listed ? [base] : [],
          stopRunningFunctions: true,
        });
        await play(first);
        await run(50);

        await play(second);
        await run(50);

        expect(runningIds()).toEqual(listed ? [base] : []);
        expect(startsOf(base)).toHaveLength(1);
      },
    );

    it('GIVEN start functions still loading WHEN another show that stops running functions starts THEN only its own run', async () => {
      const slow = await addBase();
      const base = await addBase();
      const { showPublicId: first } = await addShow([]);
      const { showPublicId: second } = await addShow([]);
      await configureShow(first, { startFunctionPublicIds: [slow] });
      await configureShow(second, { startFunctionPublicIds: [base], stopRunningFunctions: true });
      const release = holdLoading(slow);

      await play(first);
      await play(second);
      release();
      await run(100);

      expect(runningIds()).toEqual([base]);
    });

    it('GIVEN a start function cancelled while it loads WHEN the next show has a clip on it THEN the clip plays', async () => {
      const slow = await addBase();
      const { showPublicId: first } = await addShow([]);
      const { showPublicId: second } = await addShow([{ functionPublicId: slow, startMs: 0, durationMs: 3000 }]);
      await configureShow(first, { startFunctionPublicIds: [slow] });
      await configureShow(second, { stopRunningFunctions: true });
      const release = holdLoading(slow);

      await play(first);
      await play(second);
      release();
      await run(100);

      expect(runningIds()).toEqual([slow]);
    });

    it('GIVEN a running start function WHEN stop all aborts the show THEN it stops too', async () => {
      const base = await addBase();
      const { showPublicId: show } = await addShow([]);
      await configureShow(show, { startFunctionPublicIds: [base] });
      await play(show);
      await run(50);

      events.emit('show.abort', { takeOver: [], sourceId: 'stop-all' });
      events.emit('function.stopAll', { except: [] });

      expect(runningIds()).toEqual([]);
    });

    it('GIVEN a clip at 0 ms on a start function WHEN the show plays THEN it starts once and outlasts the clip', async () => {
      const base = await addBase();
      const { showPublicId: show } = await addShow([{ functionPublicId: base, startMs: 0, durationMs: 200 }]);
      await configureShow(show, { startFunctionPublicIds: [base], stopRunningFunctions: true });

      await play(show);
      await run(400);

      expect(startsOf(base)).toHaveLength(1);
      expect(runningIds()).toEqual([base]);
    });

    it.each([0, 300])(
      'GIVEN a strobe clip at %i ms WHEN it ends THEN the strobe channel returns to the start function',
      async startMs => {
        const universe = app.get(DmxUniverseService);
        universe.setLtpChannels([CHANNEL]);
        const base = await addBase();
        const strobe = await addFunction(`Strobe ${Date.now()}`, 0, [200]);
        const { showPublicId: show } = await addShow([
          { functionPublicId: strobe, startMs, durationMs: 300, followBeat: false },
        ]);
        await configureShow(show, { startFunctionPublicIds: [base], stopRunningFunctions: true });

        await play(show);
        await run(startMs + 150);
        const during = level();
        await run(300);
        const after = level();
        universe.setLtpChannels([]);

        expect(during).toBe(200);
        expect(after).toBe(BASE);
      },
    );
  });

  describe('abort', () => {
    const abort = (takeOver: string[] = []) => {
      events.emit('show.abort', { takeOver, sourceId: 'stop-all' });
    };

    it.each(['playing', 'paused'])(
      'GIVEN a %s show with end functions WHEN aborted THEN it stops and they do not start',
      async status => {
        const chase = await addFunction(`Abort light ${Date.now()}`);
        const wash = await addFunction(`Abort base ${Date.now()}`);
        const { showPublicId: show } = await addShow([{ functionPublicId: chase, startMs: 0, durationMs: 3000 }]);
        await configureShow(show, { endFunctionPublicIds: [wash] });
        await play(show);
        await run(100);
        if (status === 'paused') events.emit('show.pause');

        abort();
        await run(50);

        expect(states.at(-1)).toMatchObject({ status: 'stopped' });
        expect(ofKind('function.start').map(entry => entry.functionPublicId)).toEqual([chase]);
        expect(runningIds()).toEqual([]);
        expect(level()).toBe(0);
      },
    );

    it('GIVEN a show still loading WHEN aborted THEN it never starts', async () => {
      const chase = await addFunction(`Abort race ${Date.now()}`);
      const { showPublicId: show } = await addShow([{ functionPublicId: chase, startMs: 0, durationMs: 3000 }]);

      events.emit('show.play', { showPublicId: show });
      abort();
      await run(500);

      expect(states).toEqual([]);
      expect(ofKind('function.start')).toEqual([]);
    });

    it.each(['playing', 'paused'])(
      'GIVEN a function a %s show steps by beat WHEN aborted with it taken over THEN it runs free for the new source',
      async status => {
        const chase = await addFunction(`Abort both ${Date.now()}`);
        const { showPublicId: show } = await addShow([{ functionPublicId: chase, startMs: 0, durationMs: 3000 }]);
        await play(show);
        await run(100);
        if (status === 'paused') events.emit('show.pause');
        emitted = [];

        abort([chase]);
        const levels = new Set<number>();
        for (let tick = 0; tick < 12; tick++) {
          await run(25);
          levels.add(level());
        }

        expect(emitted).toEqual([{ event: 'function.start', functionPublicId: chase, sourceId: 'stop-all' }]);
        expect(runningIds()).toEqual([chase]);
        expect([...levels].sort()).toEqual([100, 200]);
        events.emit('function.stop', { functionPublicId: chase });
      },
    );

    it('GIVEN a function the show does not run WHEN aborted with it taken over THEN the show leaves it alone', async () => {
      const wash = await addFunction(`Abort other ${Date.now()}`);
      const { showPublicId: show } = await addShow([]);
      await play(show);

      abort([wash]);
      await run(50);

      expect(emitted).toEqual([]);
    });

    it('GIVEN no show WHEN aborted THEN nothing happens', async () => {
      abort();
      await run(50);

      expect(states).toEqual([]);
      expect(emitted).toEqual([]);
    });
  });

  it('GIVEN a muted track WHEN the show plays THEN its functions neither start nor step, until it is unmuted', async () => {
    const front = await addFunction(`Muted ${Date.now()}`);
    const back = await addFunction(`Audible ${Date.now()}`);
    const { showPublicId: show, beatsMs } = await addShow(
      [{ functionPublicId: front, startMs: 0, durationMs: 3000 }],
      [{ functionPublicId: back, startMs: 0, durationMs: 3000 }],
    );
    const of = (id: string) => emitted.filter(entry => entry.functionPublicId === id);

    events.emit('show.track', { trackId: 't1', solo: false, muted: true });
    await play(show);
    await run(1300);

    expect(of(front)).toEqual([]);
    expect(of(back).map(entry => entry.event)).toContain('function.step');

    events.emit('show.track', { trackId: 't1', solo: false, muted: false });
    await run(50);

    // Starts on the step it would have reached by now.
    expect(of(front)).toEqual([
      expect.objectContaining({ event: 'function.start', stepped: true, beats: beatsUpTo(beatsMs, 1350) }),
    ]);
  });

  it('GIVEN a playing show WHEN a track is soloed THEN the functions of the other tracks stop at once', async () => {
    const front = await addFunction(`Solo ${Date.now()}`);
    const back = await addFunction(`Others ${Date.now()}`);
    const { showPublicId: show } = await addShow(
      [{ functionPublicId: front, startMs: 0, durationMs: 3000 }],
      [{ functionPublicId: back, startMs: 0, durationMs: 3000 }],
    );
    await play(show);
    await run(300);

    events.emit('show.track', { trackId: 't1', solo: true, muted: false });
    await run(25);

    expect(ofKind('function.stop').map(entry => entry.functionPublicId)).toEqual([back]);
    expect(states.at(-1)?.status).toBe('playing');
  });

  it('GIVEN a function on two tracks WHEN one of them is muted THEN it keeps running', async () => {
    const chase = await addFunction(`Shared ${Date.now()}`);
    const clip = { functionPublicId: chase, startMs: 0, durationMs: 3000 };
    const { showPublicId: show } = await addShow([clip], [clip]);
    await play(show);
    await run(300);

    events.emit('show.track', { trackId: 't1', solo: false, muted: true });
    await run(300);

    expect(ofKind('function.start')).toHaveLength(1);
    expect(ofKind('function.stop')).toEqual([]);
  });

  it('GIVEN a paused show WHEN its track is muted THEN the light stays frozen until Play', async () => {
    const chase = await addFunction(`Pause mute ${Date.now()}`);
    const { showPublicId: show } = await addShow([{ functionPublicId: chase, startMs: 0, durationMs: 3000 }]);
    await play(show);
    await run(1300);
    events.emit('show.pause');
    const frozen = level();

    events.emit('show.track', { trackId: 't1', solo: false, muted: true });
    await run(100);
    expect(frozen).toBeGreaterThan(0);
    expect(level()).toBe(frozen);

    await play(show);
    await run(100);
    expect(level()).toBe(0);
  });

  it('GIVEN soloed and muted tracks WHEN a window connects or the project changes THEN it gets the state, then an empty one', () => {
    const tracks: { solo: string[]; muted: string[] }[] = [];
    events.on('show.tracks', state => {
      tracks.push(state);
    });
    events.emit('show.track', { trackId: 't1', solo: true, muted: false });
    events.emit('show.track', { trackId: 't2', solo: true, muted: true });
    events.emit('show.track', { trackId: 't1', solo: false, muted: false });
    tracks.length = 0;

    events.emit('show.state.request');
    events.emit('project.virtualConsoleUpdated', { projectPublicId: randomUUID() });

    expect(tracks).toEqual([
      { solo: ['t2'], muted: ['t2'] },
      { solo: [], muted: [] },
    ]);
  });

  it('GIVEN an audio output WHEN the device pulls buffers THEN it gets the show audio and the clock follows it', async () => {
    const { showPublicId: show } = await addShow([]);
    output.handle = 'Speakers';

    await play(show);
    const buffers = Array.from({ length: AUDIO_OUTPUT_QUEUED_BUFFERS + 10 }, () => output.source?.());
    await run(25);

    expect(buffers.every(buffer => buffer?.length === 4096)).toBe(true);
    expect(buffers.some(buffer => buffer?.some(byte => byte !== 0))).toBe(true);
    // Without the ones still queued, 10 buffers of 1024 frames were played.
    expect(states.at(-1)?.positionMs).toBeGreaterThanOrEqual(Math.floor((10 * 1024 * 1000) / 48000));

    events.emit('show.stop');
    expect(output.source).toBeNull();
  });
});
