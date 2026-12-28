import type { DmxValue, ManualDmxValue } from '@/io/dmx/types/dmx.types';
import type { VirtualConsoleChannelBinding, VirtualConsoleControl } from '@/projects/virtual-console';

const DMX_MAX = 255;
const DMX_UNIVERSE_SIZE = 512;

export type VirtualConsoleBoundFixture = {
  publicId: string;
  startAddress: number;
  channelMode: {
    fixtureChannelAssignments: { publicId: string; channelNumber: number }[];
  };
};

export function controlToDmxValue(
  control: Pick<VirtualConsoleControl, 'type' | 'valueType' | 'lowerLimit' | 'upperLimit'>,
  rawValue: number,
): number {
  const lowerLimit = control.lowerLimit ?? 0;
  const upperLimit = control.upperLimit ?? DMX_MAX;
  const scaled =
    control.type === 'slider' && control.valueType === 'percentage'
      ? lowerLimit + (rawValue / 100) * (upperLimit - lowerLimit)
      : rawValue;
  return Math.min(DMX_MAX, Math.max(0, Math.round(scaled)));
}

export function resolveBindingChannel(
  binding: Pick<VirtualConsoleChannelBinding, 'projectFixturePublicId' | 'channelAssignmentPublicId'>,
  fixtures: readonly VirtualConsoleBoundFixture[],
): number | undefined {
  const fixture = fixtures.find(candidate => candidate.publicId === binding.projectFixturePublicId);
  const assignment = fixture?.channelMode.fixtureChannelAssignments.find(
    candidate => candidate.publicId === binding.channelAssignmentPublicId,
  );
  if (!fixture || !assignment) {
    return undefined;
  }
  const channel = fixture.startAddress + assignment.channelNumber - 1;
  return channel >= 1 && channel <= DMX_UNIVERSE_SIZE ? channel : undefined;
}

export function dmxChannelUpdates(
  control: VirtualConsoleControl,
  rawValue: number,
  fixtures: readonly VirtualConsoleBoundFixture[],
): DmxValue[] {
  const value = controlToDmxValue(control, rawValue);
  return (control.channelBindings ?? []).flatMap(binding => {
    const channel = resolveBindingChannel(binding, fixtures);
    return channel === undefined ? [] : [{ channel, value }];
  });
}

/** A level moving from `from` to `to` over `ms`, started `at`. */
export type LevelFade = { from: number; to: number; at: number; ms: number };

export const fadeLevel = ({ from, to, at, ms }: LevelFade, now: number): number =>
  now >= at + ms ? to : Math.round(from + ((to - from) * (now - at)) / ms);

type ChannelContribution = {
  /** The control whose submaster level dims it. */
  controlId: string;
  channels: Set<number>;
  value: number;
  /** A slider at its lowest position. */
  resting?: boolean;
};

/** Remembers each control's level so releasing a button falls back to the highest level still held (HTP). */
export class VirtualConsoleOutput {
  private readonly contributions = new Map<string, ChannelContribution>();
  /** Contribution that wrote a channel directly last; missing when the channel shows the highest held level. */
  private readonly writers = new Map<number, string>();
  private intensity: ReadonlySet<number> = new Set();
  private levels: ReadonlyMap<string, number> = new Map();

  public setIntensityChannels(channels: ReadonlySet<number>): void {
    this.intensity = channels;
  }

  /** Submaster level (0 to 1) per control; returns the channels of lit controls whose level changed. */
  public setLevels(levels: ReadonlyMap<string, number>): ManualDmxValue[] {
    const previous = this.levels;
    this.levels = levels;
    const changed = [...this.contributions.values()].filter(
      ({ controlId, value }) => value > 0 && (previous.get(controlId) ?? 1) !== (levels.get(controlId) ?? 1),
    );
    const channels = new Set(changed.flatMap(contribution => [...contribution.channels]));
    return [...channels].filter(channel => this.intensity.has(channel)).map(channel => this.currentLevel(channel));
  }

  public apply(control: VirtualConsoleControl, rawValue: number, fixtures: readonly VirtualConsoleBoundFixture[]) {
    const updates = dmxChannelUpdates(control, rawValue, fixtures);
    const [first] = updates;
    if (!first) {
      this.contributions.delete(control.id);
      return [];
    }
    const channels = new Set(updates.map(update => update.channel));
    const resting = control.type === 'slider' && first.value <= (control.lowerLimit ?? 0);
    this.contributions.set(control.id, { controlId: control.id, channels, value: first.value, resting });
    const released = control.type === 'button' && first.value === 0;
    return this.write(channels, released ? undefined : control.id);
  }

  /** Highest-takes-precedence level per bound channel after `key` contributes `value` (0 withdraws it). */
  public applyLevel(
    key: string,
    bindings: readonly VirtualConsoleChannelBinding[],
    value: number,
    fixtures: readonly VirtualConsoleBoundFixture[],
    controlId = key,
  ): ManualDmxValue[] {
    const channels = new Set(bindings.flatMap(binding => resolveBindingChannel(binding, fixtures) ?? []));
    if (value > 0 && channels.size > 0) {
      this.contributions.set(key, { controlId, channels, value });
    } else {
      this.contributions.delete(key);
    }
    return this.write(channels);
  }

  private write(channels: ReadonlySet<number>, writer?: string): ManualDmxValue[] {
    return [...channels].map(channel => {
      if (writer === undefined) {
        this.writers.delete(channel);
      } else {
        this.writers.set(channel, writer);
      }
      return this.currentLevel(channel);
    });
  }

  private currentLevel(channel: number): ManualDmxValue {
    const writer = this.contributions.get(this.writers.get(channel) ?? '');
    const shown = writer ? [writer] : [...this.contributions.values()].filter(({ channels }) => channels.has(channel));
    const value = Math.max(0, ...shown.map(contribution => this.scaled(channel, contribution)));
    const top = shown.filter(contribution => this.scaled(channel, contribution) === value);
    const resting = value > 0 && top.every(contribution => contribution.resting);
    return resting ? { channel, value, resting } : { channel, value };
  }

  private scaled(channel: number, { controlId, value }: ChannelContribution): number {
    return this.intensity.has(channel) ? Math.round(value * (this.levels.get(controlId) ?? 1)) : value;
  }
}
