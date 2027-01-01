import { createDmxStore, type DmxChannelUpdate, type ShowPlaybackState } from './dmx-store';

type DmxStoreApi = ReturnType<typeof createDmxStore>;

type SocketLike = {
  readyState: number;
  send: (data: string) => void;
  close: () => void;
  addEventListener: (type: string, listener: (event: Event) => void) => void;
};

type SocketCtor = new (url: string) => SocketLike;

const OPEN = 1;
/** A little longer than the backend's 2 s beat timeout, so it only catches a stopped stream. */
const STALE_BPM_MS = 2500;

export class DmxWebsocketClient {
  private socket: SocketLike | undefined;
  private reconnectTimer: ReturnType<typeof setTimeout> | undefined;
  private staleBpmTimer: ReturnType<typeof setTimeout> | undefined;
  private reconnectAttempt = 0;
  private sawSnapshot = false;
  private stopped = true;
  private pendingByChannel = new Map<number, number>();

  public constructor(
    private readonly store: DmxStoreApi,
    private readonly url: string,
    private readonly socketCtor: SocketCtor,
  ) {}

  public connect(): void {
    this.stopped = false;
    this.openSocket();
  }

  public disconnect(): void {
    this.stopped = true;
    this.clearReconnect();
    clearTimeout(this.staleBpmTimer);
    this.sawSnapshot = false;
    this.pendingByChannel.clear();
    if (this.socket?.readyState === OPEN) {
      this.socket.close();
    }
    this.socket = undefined;
    this.store.getState().setStatus('idle');
  }

  /** Buttons send 1 on press and 0 on release; sliders send their raw value. The backend owns the result. */
  public sendControlValue(controlId: string, value: number): void {
    this.send({ type: 'controlValue', controlId, value });
  }

  /** Plays the show from `fromMs`; without it a paused show resumes and any other starts at the beginning. */
  public playShow(showPublicId: string, fromMs?: number): void {
    this.send({ type: 'showPlay', showPublicId, fromMs });
  }

  public pauseShow(): void {
    this.send({ type: 'showPause' });
  }

  public stopShow(): void {
    this.send({ type: 'showStop' });
  }

  /** Solo and mute of one light track; the backend applies it at once and tells every window. */
  public setShowTrack(trackId: string, state: { solo: boolean; muted: boolean }): void {
    this.send({ type: 'showTrack', trackId, ...state });
  }

  /** Plays the active project's LED animation of this name once on its MIDI controllers. */
  public startMidiAnimation(name: string): void {
    this.send({ type: 'midiAnimationStart', name });
  }

  public stopMidiAnimation(): void {
    this.send({ type: 'midiAnimationStop' });
  }

  public setChannels(values: DmxChannelUpdate[]): void {
    if (values.length === 0) {
      return;
    }
    for (const update of values) {
      this.pendingByChannel.set(update.channel, update.value);
    }
    this.flushPendingSets();
  }

  private flushPendingSets(): void {
    if (!this.sawSnapshot || this.socket?.readyState !== OPEN || this.pendingByChannel.size === 0) {
      return;
    }
    const values = Array.from(this.pendingByChannel.entries()).map(([channel, value]) => ({ channel, value }));
    this.pendingByChannel.clear();
    this.store.getState().applyDelta(values);
    this.socket.send(JSON.stringify({ type: 'set', values }));
  }

  private openSocket(): void {
    this.sawSnapshot = false;
    this.store.getState().setStatus('connecting');
    const socket = new this.socketCtor(this.url);
    this.socket = socket;
    socket.addEventListener('open', () => {
      if (this.stopped) {
        socket.close();
        return;
      }
      this.reconnectAttempt = 0;
      this.store.getState().setStatus('open');
    });
    socket.addEventListener('message', event => {
      this.onMessage(String((event as MessageEvent).data));
    });
    socket.addEventListener('close', () => {
      this.onDisconnected();
    });
    socket.addEventListener('error', () => {
      this.store.getState().setStatus('error');
    });
  }

  private onMessage(raw: string): void {
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw) as unknown;
    } catch {
      return;
    }
    if (typeof parsed !== 'object' || parsed === null) {
      return;
    }
    const message = parsed as {
      type?: unknown;
      channels?: unknown;
      values?: unknown;
      running?: unknown;
      portName?: unknown;
      message?: unknown;
      levels?: unknown;
      bpm?: unknown;
      solo?: unknown;
      muted?: unknown;
      name?: unknown;
    };
    if (message.type === 'midiAnimationState' && (typeof message.name === 'string' || message.name === null)) {
      this.store.getState().setMidiAnimation(message.name);
      return;
    }
    if (message.type === 'snapshot' && Array.isArray(message.channels)) {
      this.store.getState().applySnapshot(message.channels as number[]);
      this.sawSnapshot = true;
      this.flushPendingSets();
      return;
    }
    if (message.type === 'delta' && Array.isArray(message.values)) {
      this.store.getState().applyDelta(message.values as DmxChannelUpdate[]);
      return;
    }
    if (message.type === 'midiInput' && typeof message.portName === 'string' && Array.isArray(message.message)) {
      this.store.getState().setLastMidiInput({
        portName: message.portName,
        message: message.message.filter((byte): byte is number => typeof byte === 'number'),
      });
      return;
    }
    if (message.type === 'audioLevels' && typeof message.levels === 'object' && message.levels !== null) {
      this.store.getState().setAudioLevels(parseAudioLevels(message.levels));
      this.setAudioBpm(message.bpm);
      return;
    }
    if (message.type === 'tapTempo') {
      this.store.getState().setTapBpm(isBpm(message.bpm) ? message.bpm : null);
      return;
    }
    if (message.type === 'soundLevel' && Array.isArray(message.levels)) {
      this.store
        .getState()
        .setSoundLevels(
          message.levels.flatMap(level => (typeof level === 'number' ? [Math.min(1, Math.max(0, level))] : [])),
        );
      return;
    }
    if (message.type === 'showState') {
      const state = parseShowState(parsed);
      if (state) this.store.getState().setShowPlayback(state);
      return;
    }
    if (message.type === 'showTracks' && Array.isArray(message.solo) && Array.isArray(message.muted)) {
      this.store.getState().setShowTracks({ solo: onlyStrings(message.solo), muted: onlyStrings(message.muted) });
      return;
    }
    if (message.type === 'functionState' && Array.isArray(message.running)) {
      this.store.getState().setRunningFunctionIds(onlyStrings(message.running));
      return;
    }
    if (message.type === 'controlState' && typeof message.values === 'object' && message.values !== null) {
      const values = Object.entries(message.values).flatMap(([controlId, value]) =>
        typeof value === 'number' ? [[controlId, value] as const] : [],
      );
      this.store.getState().setControlValues(Object.fromEntries(values));
    }
  }

  private send(payload: unknown): void {
    if (this.socket?.readyState !== OPEN) {
      return;
    }
    this.socket.send(JSON.stringify(payload));
  }

  private onDisconnected(): void {
    this.sawSnapshot = false;
    this.socket = undefined;
    if (this.stopped) {
      return;
    }
    this.store.getState().setStatus('connecting');
    const delayMs = Math.min(8000, 500 * 2 ** this.reconnectAttempt);
    this.reconnectAttempt += 1;
    this.reconnectTimer = setTimeout(() => {
      this.openSocket();
    }, delayMs);
  }

  /** Levels stop arriving when the sound input stops; a tempo shown from then on would look live. */
  private setAudioBpm(bpm: unknown): void {
    this.store.getState().setAudioBpm(parseAudioBpm(bpm));
    clearTimeout(this.staleBpmTimer);
    this.staleBpmTimer = setTimeout(() => {
      this.store.getState().setAudioBpm({});
    }, STALE_BPM_MS);
  }

  private clearReconnect(): void {
    if (this.reconnectTimer !== undefined) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = undefined;
    }
  }
}

function onlyStrings(values: unknown[]): string[] {
  return values.filter((value): value is string => typeof value === 'string');
}

function isBpm(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

function parseAudioBpm(bpm: unknown): Record<string, number> {
  if (typeof bpm !== 'object' || bpm === null) return {};
  return Object.fromEntries(Object.entries(bpm).filter((entry): entry is [string, number] => isBpm(entry[1])));
}

function parseAudioLevels(levels: object): Record<string, number[]> {
  return Object.fromEntries(
    Object.entries(levels).flatMap(([controlId, bars]) =>
      Array.isArray(bars)
        ? [[controlId, bars.flatMap(level => (typeof level === 'number' ? [Math.min(1, Math.max(0, level))] : []))]]
        : [],
    ),
  );
}

const SHOW_STATUSES: readonly ShowPlaybackState['status'][] = ['playing', 'paused', 'stopped'];

function parseShowState(message: object): ShowPlaybackState | undefined {
  const fields = new Map<string, unknown>(Object.entries(message));
  const showPublicId = fields.get('showPublicId');
  const status = SHOW_STATUSES.find(candidate => candidate === fields.get('status'));
  const positionMs = fields.get('positionMs');
  const durationMs = fields.get('durationMs');
  if (!status || typeof positionMs !== 'number' || typeof durationMs !== 'number') return undefined;
  if (showPublicId !== null && typeof showPublicId !== 'string') return undefined;
  return { showPublicId, status, positionMs, durationMs };
}
