import { Injectable, Logger } from '@nestjs/common';
import { DmxValue, ManualDmxValue } from './types/dmx.types';

const MANUAL_LAYER = 'manual';

@Injectable()
export class DmxUniverseService {
  public static readonly CHANNEL_COUNT = 512;

  private readonly logger = new Logger(DmxUniverseService.name);
  /** What is sent: the merged values after the grandmaster. */
  private readonly dmxFrame = new Uint8Array(513);
  private readonly merged = new Uint8Array(513);
  /** Insertion order is start order: an LTP channel takes the newest function layer that sets it. */
  private readonly layers = new Map<string, Map<number, number>>();
  /** Latest takes precedence channels (non-intensity presets of the active patch); all others merge highest value. */
  private ltp: ReadonlySet<number> = new Set();
  /** Channels whose manual value is only a slider's lowest position. */
  private readonly resting = new Set<number>();
  /** LTP values a cleared function left behind; a stopped function does not reset them. */
  private readonly held = new Map<number, number>();
  /** The channels master levels scale; all others keep their value. */
  private intensity: ReadonlySet<number> = new Set();
  private grandMaster = 1;
  /** Function layers a submaster dims; kept when a layer is cleared, as its function may be restarting. */
  private readonly layerLevels = new Map<string, number>();

  public constructor() {
    this.dmxFrame.fill(0);
    this.layers.set(MANUAL_LAYER, new Map());
  }

  public snapshot(): number[] {
    return Array.from(this.dmxFrame.subarray(1));
  }

  public getFrame(): Uint8Array {
    return this.dmxFrame;
  }

  public apply(values: ManualDmxValue[]): DmxValue[] {
    const manual = this.layers.get(MANUAL_LAYER) ?? new Map<number, number>();
    const touched: number[] = [];
    for (const { channel, value, resting } of values) {
      if (!this.isValid(channel, value)) {
        continue;
      }
      manual.set(channel, value);
      if (resting) {
        this.resting.add(channel);
      } else {
        this.resting.delete(channel);
      }
      touched.push(channel);
    }
    this.layers.set(MANUAL_LAYER, manual);
    return this.recompute(touched);
  }

  public setLayer(layerId: string, values: DmxValue[]): DmxValue[] {
    const previous = this.layers.get(layerId);
    const next = new Map<number, number>();
    for (const { channel, value } of values) {
      if (!this.isValid(channel, value)) {
        continue;
      }
      next.set(channel, value);
      // A newer writer replaces what was held, so a later hard stop goes dark instead of back to an old value.
      this.held.delete(channel);
    }
    this.layers.set(layerId, next);
    return this.recompute([...(previous?.keys() ?? []), ...next.keys()]);
  }

  /** Removes a function layer; with `hold`, the LTP values it was the newest writer of stay on their channels. */
  public clearLayer(layerId: string, hold = true): DmxValue[] {
    if (layerId === MANUAL_LAYER) {
      return [];
    }
    const previous = this.layers.get(layerId);
    if (!previous) {
      return [];
    }
    if (hold) {
      this.holdTopValues(layerId, previous);
    }
    this.layers.delete(layerId);
    return this.recompute([...previous.keys()]);
  }

  /** Makes a layer the newest one, as if its function started now. */
  public moveLayerToTop(layerId: string): DmxValue[] {
    const layer = this.layers.get(layerId);
    if (!layer || layerId === MANUAL_LAYER) {
      return [];
    }
    this.layers.delete(layerId);
    this.layers.set(layerId, layer);
    return this.recompute([...layer.keys()]);
  }

  /** Makes a layer the oldest one; it need not exist yet, as its function may only just be starting. */
  public moveLayerToBottom(layerId: string): DmxValue[] {
    if (layerId === MANUAL_LAYER) {
      return [];
    }
    const layer = this.layers.get(layerId) ?? new Map<number, number>();
    const others = [...this.layers].filter(([id]) => id !== layerId);
    this.layers.clear();
    this.layers.set(layerId, layer);
    for (const [id, other] of others) {
      this.layers.set(id, other);
    }
    return this.recompute(layer.keys());
  }

  public setLtpChannels(channels: Iterable<number>): DmxValue[] {
    const previous = this.ltp;
    this.ltp = new Set(channels);
    for (const channel of this.held.keys()) {
      if (!this.ltp.has(channel)) {
        this.held.delete(channel);
      }
    }
    return this.recompute([...previous, ...this.ltp]);
  }

  public setIntensityChannels(channels: Iterable<number>): DmxValue[] {
    const previous = this.intensity;
    this.intensity = new Set(channels);
    return this.recompute([...previous, ...this.intensity]);
  }

  public setGrandMaster(level: number): DmxValue[] {
    this.grandMaster = level;
    return this.recompute(this.intensity);
  }

  public setLayerLevel(layerId: string, level: number): DmxValue[] {
    if (level === 1) {
      this.layerLevels.delete(layerId);
    } else {
      this.layerLevels.set(layerId, level);
    }
    return this.recompute(this.layers.get(layerId)?.keys() ?? []);
  }

  public layerLevel(layerId: string): number {
    return this.layerLevels.get(layerId) ?? 1;
  }

  /** The light on stage before the grandmaster, which comes on top of every layer again. */
  public stage(): number[] {
    return Array.from(this.merged.subarray(1));
  }

  /** Values that look the same in a layer of level `to` as these do at level `from`. */
  public rescale(values: readonly DmxValue[], from: number, to: number): DmxValue[] {
    return values.map(({ channel, value }) => ({
      channel,
      value: to > 0 && this.intensity.has(channel) ? Math.min(255, Math.round((value * from) / to)) : value,
    }));
  }

  public releaseHeld(): DmxValue[] {
    const channels = [...this.held.keys()];
    this.held.clear();
    return this.recompute(channels);
  }

  private holdTopValues(layerId: string, layer: ReadonlyMap<number, number>): void {
    for (const [channel, value] of layer) {
      if (this.ltp.has(channel) && this.topFunctionWriter(channel)?.layerId === layerId) {
        this.held.set(channel, value);
      }
    }
  }

  private topFunctionWriter(channel: number): { layerId: string; value: number } | undefined {
    let top: { layerId: string; value: number } | undefined;
    for (const [layerId, layer] of this.layers) {
      const value = layer.get(channel);
      if (layerId !== MANUAL_LAYER && value !== undefined) {
        top = { layerId, value };
      }
    }
    return top;
  }

  private isValid(channel: number, value: number): boolean {
    if (channel < 1 || channel > DmxUniverseService.CHANNEL_COUNT) {
      this.logger.warn(`Invalid DMX channel: ${channel}. Must be between 1 and 512.`);
      return false;
    }
    if (value < 0 || value > 255) {
      this.logger.warn(`Invalid DMX value: ${value}. Must be between 0 and 255.`);
      return false;
    }
    return true;
  }

  private recompute(channels: Iterable<number>): DmxValue[] {
    const applied: DmxValue[] = [];
    const seen = new Set<number>();
    for (const channel of channels) {
      if (seen.has(channel) || channel < 1 || channel > DmxUniverseService.CHANNEL_COUNT) {
        continue;
      }
      seen.add(channel);
      const merged = this.ltp.has(channel) ? this.ltpLevel(channel) : this.htpLevel(channel);
      this.merged[channel] = merged;
      const level = this.scaled(channel, merged, this.grandMaster);
      if (this.dmxFrame[channel] !== level) {
        this.dmxFrame[channel] = level;
        applied.push({ channel, value: level });
      }
    }
    return applied;
  }

  private htpLevel(channel: number): number {
    let level = 0;
    for (const [layerId, layer] of this.layers) {
      const value = this.scaled(channel, layer.get(channel) ?? 0, this.layerLevel(layerId));
      level = Math.max(level, value);
    }
    return level;
  }

  private scaled(channel: number, value: number, level: number): number {
    return this.intensity.has(channel) ? Math.round(value * level) : value;
  }

  /**
   * A manual value above 0 (0 is how every manual writer releases), else the newest function, else a resting manual
   * value, else the held value.
   */
  private ltpLevel(channel: number): number {
    const manual = this.layers.get(MANUAL_LAYER)?.get(channel) ?? 0;
    if (manual > 0 && !this.resting.has(channel)) {
      return manual;
    }
    return this.topFunctionWriter(channel)?.value ?? (manual > 0 ? manual : (this.held.get(channel) ?? 0));
  }
}
