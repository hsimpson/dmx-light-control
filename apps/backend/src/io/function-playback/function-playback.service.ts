import { AppEventEmitter } from '@/events/app-event-emitter';
import { DmxUniverseService } from '@/io/dmx/dmx-universe.service';
import {
  releaseFrame,
  type SequenceChannelValue,
  sequenceFrame,
  type SequenceStart,
  stepChannelsAt,
  stepDurationAt,
  type StepOverride,
  type StepTiming,
  steppedFrame,
} from '@/io/function-playback/sequence-runner';
import { expandRgbMatrix } from '@/io/function-playback/rgb-matrix-expander';
import type { ShowPlaybackStatus } from '@/io/show-playback/show-events';
import {
  ProjectFunctionProperties,
  ProjectFunctionType,
  SequenceProperties,
  SequenceRunOrder,
} from '@/projects/project-function';
import { ProjectFixtureRepository } from '@/projects/repositories/project-fixture.repository';
import { ProjectFunctionRepository } from '@/projects/repositories/project-function.repository';
import { ProjectRepository } from '@/projects/repositories/project.repository';
import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';

const TICK_MS = 25;
/** With `ownTempo`, a tapped step holds this many gaps before free-running again: a slightly late tap still counts. */
const TAP_OVERDUE_GAPS = 1.5;

type TappedStep = {
  index: number;
  at: number;
  until: number;
  from: SequenceChannelValue[];
  timing?: StepOverride;
  /** Played by the held tempo rather than by a tap. */
  automatic: boolean;
};

/** The tempo held after tapping; `beatAt` is any one of its beats. */
type TapTempo = { gapMs: number; beatAt: number; timing?: StepTiming };

type Runner = {
  sequence: SequenceProperties;
  startedAt: number;
  /** Where free-running continues from; moves on when a tapped step hands back. */
  start: SequenceStart;
  /** Set when beats drive the steps instead of their timing. */
  stepped?: { beats: number; beatAt: number; from: SequenceChannelValue[]; timing?: StepOverride };
  /** Set while a step of the tap tempo plays; `until` then the next one follows, or its own timing without a tempo. */
  tapped?: TappedStep;
  /** Ignores the held tap tempo: only real taps step it. */
  ownTempo: boolean;
  lastValues: SequenceChannelValue[];
  /** Raw index of the step playing now. */
  lastIndex: number;
  /** DMX channels a stop fade takes to 0; loaded only for sequences with a `stopFadeOut`. */
  intensity?: ReadonlySet<number>;
};

/** A stopped function fading its last output out; `hold` keeps its LTP values once the fade ends. */
type Release = { from: SequenceChannelValue[]; at: number; ms: number; intensity: ReadonlySet<number>; hold: boolean };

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
  // Stopped without a fade while a start loads; their layers clear once no start is pending.
  private readonly handovers = new Set<string>();
  /** Functions frozen by a paused show, with the fade time their picture was made with. */
  private readonly paused = new Map<string, { at: number; fadeMs: number }>();
  /** Console control that last started a function; kept after the stop, as its fade still follows the control. */
  private readonly sources = new Map<string, string>();
  private sourceLevels: ReadonlyMap<string, number> = new Map();
  private timer: ReturnType<typeof setInterval> | undefined;
  /** Global crossfade time; 0 leaves each step its own timing. */
  private fadeMs = 0;
  /** Project whose patch sets the LTP channels; held values belong to it. */
  private projectPublicId: string | null = null;
  private patchLoads = 0;
  private tapTempo: TapTempo | undefined;
  private showStatus: ShowPlaybackStatus = 'stopped';
  private readonly logger = new Logger(FunctionPlaybackService.name);

  public constructor(
    private readonly functions: ProjectFunctionRepository,
    private readonly fixtures: ProjectFixtureRepository,
    private readonly projects: ProjectRepository,
    private readonly universe: DmxUniverseService,
    private readonly eventEmitter: AppEventEmitter,
  ) {}

  public onModuleInit(): void {
    this.eventEmitter.on('function.start', payload => {
      void this.start(
        payload.functionPublicId,
        payload.stepped,
        payload.beats,
        payload.sourceId,
        payload.ownTempo,
        payload.background,
      );
    });
    this.eventEmitter.on('function.source', ({ functionPublicId, sourceId }) => {
      this.setSource(functionPublicId, sourceId);
      if (!this.pendingStarts.has(functionPublicId)) {
        this.applyDeltas(this.universe.setLayerLevel(functionPublicId, this.sourceLevel(functionPublicId)));
      }
    });
    this.eventEmitter.on('function.sourceLevels', ({ levels }) => {
      this.setSourceLevels(levels);
    });
    this.eventEmitter.on('function.step', payload => {
      this.step(payload.functionPublicId, payload.timing);
    });
    this.eventEmitter.on('function.tap', payload => {
      this.tap(payload.timing, payload.gapMs, payload.held);
    });
    this.eventEmitter.on('function.tapCleared', () => {
      this.clearTempo();
    });
    this.eventEmitter.on('function.fadeTime', ({ ms }) => {
      this.setFadeTime(ms);
    });
    this.eventEmitter.on('function.stop', payload => {
      this.stop(payload.functionPublicId);
    });
    this.eventEmitter.on('function.stopAll', ({ except }) => {
      this.stopAll(except);
    });
    this.eventEmitter.on('function.pause', ({ functionPublicIds }) => {
      this.pause(functionPublicIds);
    });
    this.eventEmitter.on('function.resume', ({ functionPublicIds }) => {
      this.resume(functionPublicIds);
    });
    this.eventEmitter.on('function.deleted', payload => {
      this.stop(payload.functionPublicId, false);
    });
    this.eventEmitter.on('function.state.request', () => {
      this.emitState();
    });
    this.eventEmitter.on('project.virtualConsoleUpdated', ({ projectPublicId }) => {
      // A failed load keeps the channels of the last patch rather than crash the process.
      this.loadPatch(projectPublicId).catch((err: unknown) => {
        this.logger.warn(
          `Patch of project ${projectPublicId ?? 'none'} not loaded: ${err instanceof Error ? err.message : String(err)}`,
        );
      });
    });
    this.eventEmitter.on('show.state', ({ status }) => {
      this.onShowStatus(status);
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

  public async start(
    functionPublicId: string,
    stepped = false,
    beats = 0,
    sourceId?: string,
    ownTempo = false,
    background = false,
  ): Promise<void> {
    this.resume([functionPublicId]);
    const startToken = Symbol(functionPublicId);
    this.pendingStarts.set(functionPublicId, startToken);
    this.handovers.delete(functionPublicId);
    this.setSource(functionPublicId, sourceId);
    // Taken before loading: a clip ending in the same show tick must still count as the output it fades in from.
    const stage = this.universe.stage();
    const row = await this.functions.findOneByPublicId(functionPublicId);
    const { sequence, intensity } = row ? await this.playable(row) : {};
    if (this.pendingStarts.get(functionPublicId) !== startToken) {
      this.settleHandovers();
      return;
    }
    this.pendingStarts.delete(functionPublicId);
    if (!sequence) {
      this.settleHandovers();
      return;
    }
    const stepBeats = beats + (stepped ? this.takePendingSteps(functionPublicId) : 0);
    const from = this.startFrom(functionPublicId, sequence, stepped ? Math.max(0, stepBeats - 1) : 0, stage);
    // Not sent: the old values at the new level would flash before the tick below replaces them.
    this.universe.setLayerLevel(functionPublicId, this.sourceLevel(functionPublicId));
    // A (re)start is the newest writer on LTP channels, also when its stop fade still holds the layer.
    this.applyDeltas(
      background ? this.universe.moveLayerToBottom(functionPublicId) : this.universe.moveLayerToTop(functionPublicId),
    );
    this.runners.set(functionPublicId, {
      ...(intensity ? { intensity } : {}),
      sequence,
      startedAt: Date.now(),
      start: { index: 0, from },
      ownTempo,
      ...(stepped
        ? { stepped: { beats: stepBeats, beatAt: Date.now(), from } }
        : { tapped: this.followsTempo(sequence, ownTempo) ? this.firstTempoStep(from) : undefined }),
      lastValues: [],
      lastIndex: 0,
    });
    // Paused while it loaded: it shows its first frame and stands still from there on.
    const pausedWhileLoading = this.paused.delete(functionPublicId);
    this.ensureTicker();
    this.tick();
    if (pausedWhileLoading) {
      this.pause([functionPublicId]);
    }
    this.settleHandovers();
    this.emitState();
  }

  /** Plays the next step of a beat-driven function at once, with `timing` instead of the step's own when given. */
  public step(functionPublicId: string, timing?: StepTiming): void {
    const runner = this.runners.get(functionPublicId);
    if (runner && this.paused.has(functionPublicId)) {
      return;
    }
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
   * next step now. A known gap (`gapMs`) then keeps stepping the free-running ones until the tempo is cleared.
   */
  public tap(timing?: StepTiming, gapMs?: number, held = false): void {
    const now = Date.now();
    // Functions that ignore the held tempo must not be timed by it either.
    const measured = held ? {} : { timing, gapMs };
    if (gapMs !== undefined) {
      this.tapTempo = { gapMs, beatAt: now, timing };
    }
    for (const [functionPublicId, runner] of this.runners) {
      if (this.paused.has(functionPublicId)) {
        continue;
      }
      if (runner.stepped) {
        this.step(functionPublicId, measured.timing);
      } else if (runner.ownTempo) {
        this.tapFreeRunner(runner, now, measured.timing, measured.gapMs);
      } else {
        this.tapFreeRunner(runner, now, timing, gapMs);
      }
    }
    this.tick();
  }

  public clearTempo(): void {
    this.tapTempo = undefined;
  }

  /** Free runners replay their current step from the output now, so a turned knob never jumps mid-step. */
  public setFadeTime(ms: number): void {
    if (ms === this.fadeMs) {
      return;
    }
    this.fadeMs = ms;
    const now = Date.now();
    for (const [functionPublicId, runner] of this.runners) {
      if (!this.paused.has(functionPublicId)) {
        replayStep(runner, now);
      }
    }
    this.tick();
  }

  /** Freezes the output of these functions and of their stop fades; a start still loading freezes on its first frame. */
  public pause(functionPublicIds: readonly string[]): void {
    for (const functionPublicId of functionPublicIds) {
      this.paused.set(functionPublicId, { at: Date.now(), fadeMs: this.fadeMs });
    }
  }

  /** Goes on from the frozen output, as if no time had passed. */
  public resume(functionPublicIds: readonly string[]): void {
    const now = Date.now();
    for (const functionPublicId of functionPublicIds) {
      const paused = this.paused.get(functionPublicId);
      if (!paused) {
        continue;
      }
      this.paused.delete(functionPublicId);
      const release = this.releases.get(functionPublicId);
      if (release) {
        release.at += now - paused.at;
      }
      const runner = this.runners.get(functionPublicId);
      if (runner) {
        shiftTime(runner, now - paused.at);
        if (paused.fadeMs !== this.fadeMs) {
          replayStep(runner, now);
        }
      }
    }
  }

  /**
   * Stops at once, or with `fade` and a `stopFadeOut` fades the output out after reporting the function stopped. A
   * stop with `fade` leaves its LTP values held; without (deleted function) its current values are not held.
   */
  public stop(functionPublicId: string, fade = true): void {
    this.resume([functionPublicId]);
    const cancelled = this.pendingStarts.delete(functionPublicId);
    this.pendingSteps.delete(functionPublicId);
    const runner = this.runners.get(functionPublicId);
    // A show already counts its loading start functions as running and must learn that this one never will.
    if (cancelled && !runner) this.emitState();
    if (runner) {
      this.runners.delete(functionPublicId);
      const release = fade ? releaseOf(runner, Date.now()) : undefined;
      if (fade && !release && this.pendingStarts.size > 0) {
        // Its output stays until the starting clip runs: clearing now would black out while that clip loads.
        this.handovers.add(functionPublicId);
      } else {
        this.end(functionPublicId, release, fade);
      }
      this.emitState();
    } else if (!fade && this.releases.delete(functionPublicId)) {
      // A second fading stop (show clip end after a single shot finished) must not cut the fade already running.
      this.end(functionPublicId, undefined, false);
    }
    if (!fade && this.handovers.delete(functionPublicId)) {
      this.end(functionPublicId, undefined, false);
    }
    this.settleHandovers();
    this.stopTickerWhenIdle();
  }

  /** Stop fades already running end on their own. */
  public stopAll(except: string[]): void {
    for (const functionPublicId of new Set([...this.runners.keys(), ...this.pendingStarts.keys()])) {
      if (!except.includes(functionPublicId)) this.stop(functionPublicId);
    }
  }

  private tapFreeRunner(runner: Runner, now: number, timing?: StepTiming, gapMs?: number): void {
    const index = runner.lastIndex + 1;
    if (isLastStep(runner.sequence, runner.lastIndex)) {
      return;
    }
    // The held tempo was just ahead of this tap: a second step for the same beat would skip one.
    if (gapMs !== undefined && runner.tapped?.automatic && now - runner.tapped.at < gapMs / 2) {
      runner.tapped.until = now + gapMs;
      return;
    }
    const stepTiming = timing ?? this.crossfade();
    const ownMs = stepDurationAt(runner.sequence, index, stepTiming);
    const tapMs = gapMs === undefined ? ownMs : gapMs * (runner.ownTempo ? TAP_OVERDUE_GAPS : 1);
    runner.tapped = {
      index,
      at: now,
      until: now + tapMs,
      from: runner.lastValues,
      timing: stepTiming,
      automatic: false,
    };
  }

  /** Without tempo timing, a one-step look has nothing to step: each beat would only restart its fade. */
  private followsTempo(sequence: SequenceProperties, ownTempo: boolean): boolean {
    return !ownTempo && (sequence.steps.length > 1 || this.tapTempo?.timing !== undefined);
  }

  /** A function started during a held tempo joins its beat; with less than half a gap left, the one after. */
  private firstTempoStep(from: SequenceChannelValue[]): TappedStep | undefined {
    if (!this.tapTempo) {
      return undefined;
    }
    const { gapMs, beatAt, timing } = this.tapTempo;
    const now = Date.now();
    const leftMs = gapMs - ((now - beatAt) % gapMs);
    const until = now + (leftMs < gapMs / 2 ? leftMs + gapMs : leftMs);
    return { index: 0, at: now, until, from, timing: timing ?? this.crossfade(), automatic: true };
  }

  /** Moves on from a tap tempo step that is over: to the next beat's step, or back to the sequence's own timing. */
  private endTappedStep(runner: Runner, { index, until }: TappedStep, now: number): void {
    if (this.tapTempo && this.followsTempo(runner.sequence, runner.ownTempo)) {
      const { gapMs, timing } = this.tapTempo;
      // The latest beat, not now: the ticker's delay would add up. Beats missed by a stalled process are skipped.
      const at = until + Math.floor((now - until) / gapMs) * gapMs;
      runner.tapped = {
        index: index + 1,
        at,
        until: at + gapMs,
        from: runner.lastValues,
        timing: timing ?? this.crossfade(),
        automatic: true,
      };
      return;
    }
    runner.start = { index: index + 1, from: runner.lastValues };
    runner.startedAt = until;
    runner.tapped = undefined;
  }

  /** Makes the function follow that control's level, or play at full level without one. A start applies it once loaded. */
  private setSource(functionPublicId: string, sourceId: string | undefined): void {
    if (sourceId === undefined) {
      this.sources.delete(functionPublicId);
    } else {
      this.sources.set(functionPublicId, sourceId);
    }
  }

  private sourceLevel(functionPublicId: string): number {
    return this.sourceLevels.get(this.sources.get(functionPublicId) ?? '') ?? 1;
  }

  private setSourceLevels(levels: Record<string, number>): void {
    this.sourceLevels = new Map(Object.entries(levels));
    this.applyDeltas(
      [...this.sources].flatMap(([functionPublicId, sourceId]) => {
        const level = this.sourceLevels.get(sourceId);
        return level === undefined || this.pendingStarts.has(functionPublicId)
          ? []
          : this.universe.setLayerLevel(functionPublicId, level);
      }),
    );
  }

  /** Clears the layers of stopped clips once no start is loading any more. */
  private settleHandovers(): void {
    if (this.pendingStarts.size > 0) {
      return;
    }
    for (const functionPublicId of this.handovers) {
      this.end(functionPublicId, undefined);
    }
    this.handovers.clear();
  }

  private end(functionPublicId: string, release: Release | undefined, hold = true): void {
    if (release) {
      this.releases.set(functionPublicId, release);
      return;
    }
    this.applyDeltas(this.universe.clearLayer(functionPublicId, hold));
  }

  /** Every patch reload sets the LTP channels; only switching to another project drops the held values. */
  private async loadPatch(projectPublicId: string | null): Promise<void> {
    if (projectPublicId !== this.projectPublicId) {
      this.releaseHeld();
    }
    this.projectPublicId = projectPublicId;
    // Patch edits re-send the same project: only the latest load may set the channels, whatever answers last.
    const load = ++this.patchLoads;
    const project = projectPublicId ? await this.projects.findOneByPublicIdWithFixtures(projectPublicId) : undefined;
    if (load !== this.patchLoads) {
      return;
    }
    const fixtures = project?.projectFixtures ?? [];
    this.applyDeltas(this.universe.setIntensityChannels(intensityChannelsOf(fixtures)));
    this.applyDeltas(this.universe.setLtpChannels(ltpChannelsOf(fixtures)));
  }

  /** Only the change to stopped counts: every DMX client connect asks for the state and gets `stopped` again. */
  private onShowStatus(status: ShowPlaybackStatus): void {
    const stopped = status === 'stopped' && this.showStatus !== 'stopped';
    this.showStatus = status;
    if (stopped) {
      this.releaseHeld();
    }
  }

  /** Fades still running end without holding, or they would bring back what was just released. */
  private releaseHeld(): void {
    for (const release of this.releases.values()) {
      release.hold = false;
    }
    this.applyDeltas(this.universe.releaseHeld());
  }

  /**
   * Restarting during a stop fade fades in from where the fade is. Otherwise every channel of the first step fades in
   * from the `stage` output, as in QLC+: a held shutter never sweeps through "LED off" and a dimmer taken over from an
   * ending clip never dips.
   */
  private startFrom(
    functionPublicId: string,
    sequence: SequenceProperties,
    firstIndex: number,
    stage: readonly number[],
  ): SequenceChannelValue[] {
    const level = this.sourceLevel(functionPublicId);
    const fading = this.takeRelease(functionPublicId, Date.now());
    if (fading.length > 0) {
      return this.universe.rescale(fading, this.universe.layerLevel(functionPublicId), level);
    }
    const values = [...new Set(stepChannelsAt(sequence, firstIndex))].map(channel => ({
      channel,
      value: stage[channel - 1] ?? 0,
    }));
    return this.universe.rescale(values, 1, level);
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
      if (this.paused.has(functionPublicId)) {
        continue;
      }
      const frame = this.frame(runner, now);
      runner.lastValues = frame.values;
      if (frame.finished) {
        this.runners.delete(functionPublicId);
        this.end(functionPublicId, releaseOf(runner, now), true);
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
      if (this.paused.has(functionPublicId)) {
        continue;
      }
      const ratio = (now - release.at) / release.ms;
      if (ratio >= 1) {
        this.releases.delete(functionPublicId);
        this.applyDeltas(this.universe.clearLayer(functionPublicId, release.hold));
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
    if (runner.tapped && now >= runner.tapped.until && !isLastStep(runner.sequence, runner.tapped.index)) {
      this.endTappedStep(runner, runner.tapped, now);
    }
    if (runner.tapped) {
      const { index, at, from, timing } = runner.tapped;
      runner.lastIndex = index;
      return steppedFrame(runner.sequence, index + 1, now - at, from, timing);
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

/** Free runners play their current step again from the output now; beats and taps took their fade time already. */
function replayStep(runner: Runner, now: number): void {
  if (!runner.stepped && !runner.tapped) {
    runner.start = { index: runner.lastIndex, from: runner.lastValues };
    runner.startedAt = now;
  }
}

function shiftTime(runner: Runner, ms: number): void {
  runner.startedAt += ms;
  if (runner.stepped) {
    runner.stepped.beatAt += ms;
  }
  if (runner.tapped) {
    runner.tapped.at += ms;
    runner.tapped.until += ms;
  }
}

function releaseOf(runner: Runner, at: number): Release | undefined {
  const ms = runner.sequence.stopFadeOut ?? 0;
  // Without an intensity channel nothing would fade: holding everything would only delay the stop.
  return ms > 0 && runner.intensity?.size
    ? { from: runner.lastValues, at, ms, intensity: runner.intensity, hold: true }
    : undefined;
}

/** Patched channels that are not intensity: they merge latest takes precedence. */
export function ltpChannelsOf(fixtures: readonly PatchedFixture[]): number[] {
  const intensity = intensityChannelsOf(fixtures);
  return fixtures
    .flatMap(fixture =>
      (fixture.fixtureChannelMode?.fixtureChannelAssignments ?? []).map(
        assignment => fixture.startAddress + assignment.channelNumber - 1,
      ),
    )
    .filter(channel => !intensity.has(channel));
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
