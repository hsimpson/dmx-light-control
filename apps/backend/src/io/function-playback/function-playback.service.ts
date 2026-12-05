import { AppEventEmitter } from '@/events/app-event-emitter';
import { DmxUniverseService } from '@/io/dmx/dmx-universe.service';
import {
  releaseFrame,
  type SequenceChannelValue,
  sequenceFrame,
  type SequenceStart,
  stepDurationAt,
  type StepOverride,
  type StepTiming,
  steppedFrame,
} from '@/io/function-playback/sequence-runner';
import { expandRgbMatrix } from '@/io/function-playback/rgb-matrix-expander';
import {
  ProjectFunctionProperties,
  ProjectFunctionType,
  SequenceProperties,
  SequenceRunOrder,
} from '@/projects/project-function';
import { ProjectFixtureRepository } from '@/projects/repositories/project-fixture.repository';
import { ProjectFunctionRepository } from '@/projects/repositories/project-function.repository';
import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';

const TICK_MS = 25;
/** A tapped step holds this many tap gaps before the sequence free-runs again: a slightly late tap still counts. */
const TAP_OVERDUE_GAPS = 1.5;

type Runner = {
  sequence: SequenceProperties;
  startedAt: number;
  /** Where free-running continues from; moves on when a tapped step hands back. */
  start: SequenceStart;
  /** Set when beats drive the steps instead of their timing. */
  stepped?: { beats: number; beatAt: number; from: SequenceChannelValue[]; timing?: StepOverride };
  /** Set while a tapped step of a free-running sequence plays; its timing runs again `until` then. */
  tapped?: { index: number; at: number; until: number; from: SequenceChannelValue[]; timing?: StepOverride };
  lastValues: SequenceChannelValue[];
  /** Raw index of the step playing now. */
  lastIndex: number;
  /** DMX channels a stop fade takes to 0; loaded only for sequences with a `stopFadeOut`. */
  intensity?: ReadonlySet<number>;
};

/** A stopped function fading its last output out. */
type Release = { from: SequenceChannelValue[]; at: number; ms: number; intensity: ReadonlySet<number> };

type PatchedFixture = {
  startAddress: number;
  fixtureChannelMode: {
    fixtureChannelAssignments: { channelNumber: number; fixtureChannelDefinition: { preset: string } | null }[];
  } | null;
};

@Injectable()
export class FunctionPlaybackService implements OnModuleInit, OnModuleDestroy {
  private readonly runners = new Map<string, Runner>();
  private readonly releases = new Map<string, Release>();
  // A stop that arrives while start awaits the database (quick flash press) must cancel that start.
  private readonly pendingStarts = new Map<string, symbol>();
  // Beats that arrive while a stepped start still loads; a show's clip would otherwise stay one step behind.
  private readonly pendingSteps = new Map<string, number>();
  private timer: ReturnType<typeof setInterval> | undefined;
  /** Global crossfade time; 0 leaves each step its own timing. */
  private fadeMs = 0;

  public constructor(
    private readonly functions: ProjectFunctionRepository,
    private readonly fixtures: ProjectFixtureRepository,
    private readonly universe: DmxUniverseService,
    private readonly eventEmitter: AppEventEmitter,
  ) {}

  public onModuleInit(): void {
    this.eventEmitter.on('function.start', payload => {
      void this.start(payload.functionPublicId, payload.stepped, payload.beats);
    });
    this.eventEmitter.on('function.step', payload => {
      this.step(payload.functionPublicId, payload.timing);
    });
    this.eventEmitter.on('function.tap', payload => {
      this.tap(payload.timing, payload.gapMs);
    });
    this.eventEmitter.on('function.fadeTime', ({ ms }) => {
      this.setFadeTime(ms);
    });
    this.eventEmitter.on('function.stop', payload => {
      this.stop(payload.functionPublicId);
    });
    this.eventEmitter.on('function.deleted', payload => {
      this.stop(payload.functionPublicId, false);
    });
    this.eventEmitter.on('function.state.request', () => {
      this.emitState();
    });
  }

  public onModuleDestroy(): void {
    this.stopTicker();
    for (const functionPublicId of [...this.runners.keys(), ...this.releases.keys()]) {
      this.stop(functionPublicId, false);
    }
  }

  public runningIds(): string[] {
    return [...this.runners.keys()].sort();
  }

  public async start(functionPublicId: string, stepped = false, beats = 0): Promise<void> {
    const startToken = Symbol(functionPublicId);
    this.pendingStarts.set(functionPublicId, startToken);
    const row = await this.functions.findOneByPublicId(functionPublicId);
    const { sequence, intensity } = row ? await this.playable(row) : {};
    if (this.pendingStarts.get(functionPublicId) !== startToken) {
      return;
    }
    this.pendingStarts.delete(functionPublicId);
    if (!sequence) {
      return;
    }
    // Restarting during a stop fade fades in from where the fade is, not from black.
    const from = this.takeRelease(functionPublicId, Date.now());
    this.runners.set(functionPublicId, {
      ...(intensity ? { intensity } : {}),
      sequence,
      startedAt: Date.now(),
      start: { index: 0, from },
      ...(stepped
        ? { stepped: { beats: beats + this.takePendingSteps(functionPublicId), beatAt: Date.now(), from } }
        : {}),
      lastValues: [],
      lastIndex: 0,
    });
    this.ensureTicker();
    this.tick();
    this.emitState();
  }

  /** Plays the next step of a beat-driven function at once, with `timing` instead of the step's own when given. */
  public step(functionPublicId: string, timing?: StepTiming): void {
    const runner = this.runners.get(functionPublicId);
    if (!runner?.stepped) {
      if (this.pendingStarts.has(functionPublicId)) {
        this.pendingSteps.set(functionPublicId, (this.pendingSteps.get(functionPublicId) ?? 0) + 1);
      }
      return;
    }
    const { runOrder, steps } = runner.sequence;
    // Its last step plays out in full: a further beat must not cut it short.
    if (runOrder === SequenceRunOrder.SingleShot && runner.stepped.beats >= steps.length) {
      return;
    }
    // Taken now: a fade time changed during the step must not stretch or cut a step already playing.
    const stepTiming = timing ?? this.crossfade();
    runner.stepped = {
      beats: runner.stepped.beats + 1,
      beatAt: Date.now(),
      from: runner.lastValues,
      timing: stepTiming,
    };
    this.tick();
  }

  /**
   * One tap for every running function: beat-driven ones play their next beat step, free-running ones jump to their
   * next step now and free-run again once the next tap is overdue (`gapMs`) or, with no gap known, the step played out.
   */
  public tap(timing?: StepTiming, gapMs?: number): void {
    const now = Date.now();
    for (const [functionPublicId, runner] of this.runners) {
      if (runner.stepped) {
        this.step(functionPublicId, timing);
        continue;
      }
      const index = runner.lastIndex + 1;
      const { runOrder, steps } = runner.sequence;
      if (runOrder === SequenceRunOrder.SingleShot && index >= steps.length) {
        continue;
      }
      const stepTiming = timing ?? this.crossfade();
      const holdMs =
        gapMs === undefined ? stepDurationAt(runner.sequence, index, stepTiming) : gapMs * TAP_OVERDUE_GAPS;
      runner.tapped = { index, at: now, until: now + holdMs, from: runner.lastValues, timing: stepTiming };
    }
    this.tick();
  }

  /** Free runners replay their current step from the output now, so a turned knob never jumps mid-step. */
  public setFadeTime(ms: number): void {
    if (ms === this.fadeMs) {
      return;
    }
    this.fadeMs = ms;
    const now = Date.now();
    for (const runner of this.runners.values()) {
      if (!runner.stepped && !runner.tapped) {
        runner.start = { index: runner.lastIndex, from: runner.lastValues };
        runner.startedAt = now;
      }
    }
    this.tick();
  }

  /** Stops at once, or with `fade` and a `stopFadeOut` fades the output out after reporting the function stopped. */
  public stop(functionPublicId: string, fade = true): void {
    this.pendingStarts.delete(functionPublicId);
    this.pendingSteps.delete(functionPublicId);
    const runner = this.runners.get(functionPublicId);
    if (runner) {
      this.runners.delete(functionPublicId);
      this.end(functionPublicId, fade ? releaseOf(runner, Date.now()) : undefined);
      this.emitState();
    } else if (!fade && this.releases.delete(functionPublicId)) {
      // A second fading stop (show clip end after a single shot finished) must not cut the fade already running.
      this.end(functionPublicId, undefined);
    }
    this.stopTickerWhenIdle();
  }

  private end(functionPublicId: string, release: Release | undefined): void {
    if (release) {
      this.releases.set(functionPublicId, release);
      return;
    }
    this.applyDeltas(this.universe.clearLayer(functionPublicId));
  }

  private takeRelease(functionPublicId: string, now: number): SequenceChannelValue[] {
    const release = this.releases.get(functionPublicId);
    this.releases.delete(functionPublicId);
    return release ? releaseFrame(release.from, release.intensity, Math.min(1, (now - release.at) / release.ms)) : [];
  }

  private applyDeltas(deltas: SequenceChannelValue[]): void {
    if (deltas.length > 0) {
      this.eventEmitter.emit('dmx.channelValues', deltas);
    }
  }

  /**
   * The steps to play, plus the channels a stop fade takes to 0. A matrix is turned into steps against the patch at
   * start, so address changes apply without re-saving it; the patch is loaded at most once per start.
   */
  private async playable(row: {
    projectId: number;
    properties: ProjectFunctionProperties;
  }): Promise<{ sequence: SequenceProperties; intensity?: ReadonlySet<number> }> {
    const { properties } = row;
    const needsPatch = properties.type === ProjectFunctionType.RgbMatrix || Boolean(properties.sequence.stopFadeOut);
    // shortcut: one fixture query per start that needs the patch; cache per project if starts show up in a profile.
    const fixtures = needsPatch ? await this.fixtures.findManyByProjectId(row.projectId) : [];
    const sequence =
      properties.type === ProjectFunctionType.Sequence
        ? properties.sequence
        : expandRgbMatrix(properties.rgbMatrix, fixtures);
    return { sequence, ...(sequence.stopFadeOut ? { intensity: intensityChannelsOf(fixtures) } : {}) };
  }

  private takePendingSteps(functionPublicId: string): number {
    const steps = this.pendingSteps.get(functionPublicId) ?? 0;
    this.pendingSteps.delete(functionPublicId);
    return steps;
  }

  private tick(): void {
    const now = Date.now();
    let stateChanged = false;
    for (const [functionPublicId, runner] of this.runners) {
      const frame = this.frame(runner, now);
      runner.lastValues = frame.values;
      if (frame.finished) {
        this.runners.delete(functionPublicId);
        this.end(functionPublicId, releaseOf(runner, now));
        stateChanged = true;
        continue;
      }
      this.applyDeltas(this.universe.setLayer(functionPublicId, frame.values));
    }
    this.tickReleases(now);
    if (stateChanged) {
      this.emitState();
    }
    this.stopTickerWhenIdle();
  }

  private tickReleases(now: number): void {
    for (const [functionPublicId, release] of this.releases) {
      const ratio = (now - release.at) / release.ms;
      if (ratio >= 1) {
        this.releases.delete(functionPublicId);
        this.applyDeltas(this.universe.clearLayer(functionPublicId));
        continue;
      }
      this.applyDeltas(this.universe.setLayer(functionPublicId, releaseFrame(release.from, release.intensity, ratio)));
    }
  }

  private stopTickerWhenIdle(): void {
    if (this.runners.size === 0 && this.releases.size === 0) {
      this.stopTicker();
    }
  }

  private frame(runner: Runner, now: number) {
    if (runner.stepped) {
      const { beats, beatAt, from, timing } = runner.stepped;
      return steppedFrame(runner.sequence, beats, now - beatAt, from, timing);
    }
    // A single shot's last tapped step plays out in full: there is no next step to hand back to.
    if (runner.tapped && (now < runner.tapped.until || isLastStep(runner.sequence, runner.tapped.index))) {
      const { index, at, from, timing } = runner.tapped;
      runner.lastIndex = index;
      return steppedFrame(runner.sequence, index + 1, now - at, from, timing);
    }
    if (runner.tapped) {
      runner.start = { index: runner.tapped.index + 1, from: runner.lastValues };
      runner.startedAt = runner.tapped.until;
      runner.tapped = undefined;
    }
    const frame = sequenceFrame(runner.sequence, now - runner.startedAt, runner.start, this.crossfade());
    runner.lastIndex = frame.index;
    return frame;
  }

  private crossfade(): StepOverride | undefined {
    return this.fadeMs > 0 ? { crossfadeMs: this.fadeMs } : undefined;
  }

  private ensureTicker(): void {
    if (this.timer !== undefined) {
      return;
    }
    this.timer = setInterval(() => {
      this.tick();
    }, TICK_MS);
  }

  private stopTicker(): void {
    if (this.timer === undefined) {
      return;
    }
    clearInterval(this.timer);
    this.timer = undefined;
  }

  private emitState(): void {
    this.eventEmitter.emit('function.state', { running: this.runningIds() });
  }
}

function releaseOf(runner: Runner, at: number): Release | undefined {
  const ms = runner.sequence.stopFadeOut ?? 0;
  // Without an intensity channel nothing would fade: holding everything would only delay the stop.
  return ms > 0 && runner.intensity?.size
    ? { from: runner.lastValues, at, ms, intensity: runner.intensity }
    : undefined;
}

/** Absolute DMX channels whose channel definition is an intensity preset (dimmer, red, white, UV, …). */
export function intensityChannelsOf(fixtures: readonly PatchedFixture[]): ReadonlySet<number> {
  return new Set(
    fixtures.flatMap(fixture =>
      (fixture.fixtureChannelMode?.fixtureChannelAssignments ?? [])
        .filter(assignment => assignment.fixtureChannelDefinition?.preset.startsWith('Intensity'))
        .map(assignment => fixture.startAddress + assignment.channelNumber - 1),
    ),
  );
}

const isLastStep = ({ runOrder, steps }: SequenceProperties, index: number) =>
  runOrder === SequenceRunOrder.SingleShot && index + 1 >= steps.length;
