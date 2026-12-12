import { SequenceDirection, SequenceProperties, SequenceRunOrder, SequenceStep } from '@/projects/project-function';

export type SequenceChannelValue = {
  channel: number;
  value: number;
};

export type SequenceFrame = {
  values: SequenceChannelValue[];
  finished: boolean;
};

export type StepTiming = Pick<SequenceStep, 'fadeIn' | 'hold' | 'fadeOut'>;

/** Replaces a step's own timing: a fixed timing, or a crossfade that never makes the step shorter than its own. */
export type StepOverride = StepTiming | { crossfadeMs: number };

type LevelMap = Map<number, number>;

function targetMap(step: SequenceStep): LevelMap {
  return new Map(step.dmxValues.map(entry => [entry.channel, entry.value]));
}

function stepDuration(step: SequenceStep): number {
  return step.fadeIn + step.hold + step.fadeOut;
}

function timed(step: SequenceStep, override?: StepOverride): SequenceStep {
  if (override === undefined) {
    return step;
  }
  if ('crossfadeMs' in override) {
    const fadeIn = override.crossfadeMs;
    return { ...step, fadeIn, hold: Math.max(0, stepDuration(step) - fadeIn), fadeOut: 0 };
  }
  return { ...step, ...override };
}

function orderedSteps(sequence: SequenceProperties): SequenceStep[] {
  const steps = [...sequence.steps];
  return sequence.direction === SequenceDirection.Backward ? steps.reverse() : steps;
}

function playIndex(index: number, count: number, runOrder: SequenceRunOrder): number {
  if (count <= 1) {
    return 0;
  }
  if (runOrder === SequenceRunOrder.PingPong) {
    const cycle = 2 * (count - 1);
    const position = index % cycle;
    return position < count ? position : cycle - position;
  }
  return index % count;
}

function lerp(from: LevelMap, to: LevelMap, ratio: number): LevelMap {
  const channels = new Set<number>([...from.keys(), ...to.keys()]);
  const result: LevelMap = new Map();
  for (const channel of channels) {
    const start = from.get(channel) ?? 0;
    const end = to.get(channel) ?? 0;
    const value = Math.round(start + (end - start) * ratio);
    result.set(channel, Math.min(255, Math.max(0, value)));
  }
  return result;
}

function endState(step: SequenceStep): LevelMap {
  if (step.fadeOut > 0) {
    return new Map();
  }
  return targetMap(step);
}

function sample(step: SequenceStep, from: LevelMap, elapsed: number): LevelMap {
  const target = targetMap(step);
  if (elapsed < step.fadeIn) {
    return lerp(from, target, step.fadeIn === 0 ? 1 : elapsed / step.fadeIn);
  }
  if (elapsed < step.fadeIn + step.hold) {
    return target;
  }
  const fadeElapsed = elapsed - step.fadeIn - step.hold;
  return lerp(target, new Map(), step.fadeOut === 0 ? 1 : fadeElapsed / step.fadeOut);
}

function toList(levels: LevelMap): SequenceChannelValue[] {
  return [...levels.entries()]
    .sort((left, right) => left[0] - right[0])
    .map(([channel, value]) => ({ channel, value }));
}

/**
 * Output `ratio` (0–1) into a stop fade: `intensity` channels fade from `from` to 0, every other channel holds, so a
 * shutter or macro channel never sweeps through other modes (e.g. "LED off" partway through the fade).
 */
export function releaseFrame(
  from: readonly SequenceChannelValue[],
  intensity: ReadonlySet<number>,
  ratio: number,
): SequenceChannelValue[] {
  return from.map(({ channel, value }) => ({
    channel,
    value: intensity.has(channel) ? Math.round(value * (1 - ratio)) : value,
  }));
}

/** Duration of the step a raw `index` plays, with `timing` instead of its own when given. */
export function stepDurationAt(sequence: SequenceProperties, index: number, timing?: StepOverride): number {
  const steps = orderedSteps(sequence);
  const step = steps[playIndex(index, steps.length, sequence.runOrder)];
  return step ? stepDuration(timed(step, timing)) : 0;
}

/** Channels the step a raw `index` plays writes. */
export function stepChannelsAt(sequence: SequenceProperties, index: number): number[] {
  const steps = orderedSteps(sequence);
  return steps[playIndex(index, steps.length, sequence.runOrder)]?.dmxValues.map(entry => entry.channel) ?? [];
}

/**
 * Output of a beat-driven sequence: `beats` is how many beats arrived so far, each one plays the next step once
 * with its own timing, or with `timing` when given. `from` is the output at the last beat, which that step fades in from.
 */
export function steppedFrame(
  sequence: SequenceProperties,
  beats: number,
  elapsedMs: number,
  from: readonly SequenceChannelValue[],
  timing?: StepOverride,
): SequenceFrame {
  const steps = orderedSteps(sequence);
  const singleShot = sequence.runOrder === SequenceRunOrder.SingleShot;
  if (steps.length === 0) {
    return { values: [], finished: true };
  }
  const played = beats > 0 ? steps[playIndex(beats - 1, steps.length, sequence.runOrder)] : undefined;
  if (played === undefined) {
    return { values: [], finished: false };
  }
  const step = timed(played, timing);
  const playedOut = elapsedMs >= stepDuration(step);
  const levels = playedOut
    ? endState(step)
    : sample(step, new Map(from.map(({ channel, value }) => [channel, value])), elapsedMs);
  return { values: toList(levels), finished: singleShot && playedOut && beats === steps.length };
}

/** Where a free-running sequence starts: the raw step `index` (before wrapping) and the output it fades in from. */
export type SequenceStart = { index: number; from: readonly SequenceChannelValue[] };

/**
 * Output of a free-running sequence `elapsedMs` after `start`, with the raw index of the step playing now;
 * `timing` replaces every step's own when given.
 */
export function sequenceFrame(
  sequence: SequenceProperties,
  elapsedMs: number,
  start: SequenceStart = { index: 0, from: [] },
  timing?: StepOverride,
): SequenceFrame & { index: number } {
  const steps = orderedSteps(sequence);
  let index = start.index;
  if (steps.length === 0) {
    return { values: [], finished: true, index };
  }

  let remaining = Math.max(0, elapsedMs);
  let from: LevelMap = new Map(start.from.map(({ channel, value }) => [channel, value]));
  let zeroSteps = 0;

  for (let guard = 0; guard <= elapsedMs + steps.length + 1; guard += 1) {
    if (sequence.runOrder === SequenceRunOrder.SingleShot && index >= steps.length) {
      return { values: toList(from), finished: true, index };
    }
    const played = steps[playIndex(index, steps.length, sequence.runOrder)] ?? steps[0];
    if (played === undefined) {
      return { values: toList(from), finished: true, index };
    }
    const step = timed(played, timing);
    const duration = stepDuration(step);
    if (duration === 0) {
      from = endState(step);
      index += 1;
      zeroSteps += 1;
      if (zeroSteps > steps.length) {
        return { values: toList(from), finished: sequence.runOrder === SequenceRunOrder.SingleShot, index };
      }
      continue;
    }
    zeroSteps = 0;
    if (remaining < duration) {
      return { values: toList(sample(step, from, remaining)), finished: false, index };
    }
    remaining -= duration;
    from = endState(step);
    index += 1;
  }
  return { values: toList(from), finished: true, index };
}
