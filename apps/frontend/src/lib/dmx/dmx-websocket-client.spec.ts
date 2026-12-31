import { afterEach, describe, expect, it, vi } from 'vitest';
import { createDmxStore } from './dmx-store';
import { DmxWebsocketClient } from './dmx-websocket-client';

class FakeWebSocket extends EventTarget {
  public static instances: FakeWebSocket[] = [];
  public readyState = 0;
  public sent: string[] = [];

  public constructor(public readonly url: string) {
    super();
    FakeWebSocket.instances.push(this);
  }

  public send(data: string): void {
    this.sent.push(data);
  }

  public close(): void {
    this.readyState = 3;
    this.dispatchEvent(new Event('close'));
  }

  public open(): void {
    this.readyState = 1;
    this.dispatchEvent(new Event('open'));
  }

  public receive(payload: unknown): void {
    this.dispatchEvent(new MessageEvent('message', { data: JSON.stringify(payload) }));
  }
}

describe('DmxWebsocketClient', () => {
  afterEach(() => {
    vi.useRealTimers();
    FakeWebSocket.instances = [];
  });

  it('applies snapshot and delta into the store', () => {
    const store = createDmxStore();
    const client = new DmxWebsocketClient(store, 'ws://localhost/dmx', FakeWebSocket);
    client.connect();
    const socket = FakeWebSocket.instances[0];
    expect(socket).toBeDefined();
    socket?.open();
    expect(store.getState().status).toBe('open');

    const channels = Array.from({ length: 512 }, (_, index) => (index === 0 ? 10 : 0));
    socket?.receive({ type: 'snapshot', channels });
    expect(store.getState().channels[0]).toBe(10);

    socket?.receive({ type: 'delta', values: [{ channel: 2, value: 99 }] });
    expect(store.getState().channels[1]).toBe(99);

    socket?.receive({ type: 'functionState', running: ['fn-1'] });
    expect(store.getState().runningFunctionIds).toEqual(['fn-1']);
    socket?.receive({ type: 'midiInput', portName: 'APC', message: [0x90, 0x64, 0x7f] });
    expect(store.getState().lastMidiInput).toEqual({ portName: 'APC', message: [0x90, 0x64, 0x7f] });
    socket?.receive({ type: 'controlState', values: { slider: 40, broken: 'x' } });
    expect(store.getState().controlValues).toEqual({ slider: 40 });
    socket?.receive({ type: 'soundLevel', levels: [0.5, 1.4, 'x', -0.1] });
    expect(store.getState().soundLevels).toEqual([0.5, 1, 0]);
    socket?.receive({ type: 'audioLevels', levels: { audio: [0.5, 2, 'x'], broken: 'x' } });
    expect(store.getState().audioLevels).toEqual({ audio: [0.5, 1] });
    client.sendControlValue('slider', 41);
    expect(socket?.sent).toEqual([JSON.stringify({ type: 'controlValue', controlId: 'slider', value: 41 })]);
  });

  it('GIVEN audio levels with a tempo WHEN received THEN valid BPM values are stored', () => {
    const store = createDmxStore();
    const client = new DmxWebsocketClient(store, 'ws://localhost/dmx', FakeWebSocket);
    client.connect();
    const socket = FakeWebSocket.instances[0];
    socket?.open();

    socket?.receive({ type: 'audioLevels', levels: {}, bpm: { a: 120, b: 'x', c: -5, d: 0, e: null } });

    expect(store.getState().audioBpm).toEqual({ a: 120 });
    client.disconnect();
  });

  it.each([
    [128, 128],
    [null, null],
    ['x', null],
    [-1, null],
  ])('GIVEN a tap tempo WHEN %s is received THEN %s is stored', (bpm, stored) => {
    const store = createDmxStore();
    store.getState().setTapBpm(90);
    const client = new DmxWebsocketClient(store, 'ws://localhost/dmx', FakeWebSocket);
    client.connect();
    FakeWebSocket.instances[0]?.open();

    FakeWebSocket.instances[0]?.receive({ type: 'tapTempo', bpm });

    expect(store.getState().tapBpm).toBe(stored);
    client.disconnect();
  });

  it('GIVEN a stored tempo WHEN no audio levels come for 2.5 s THEN it is cleared, as the input may have stopped', () => {
    vi.useFakeTimers();
    const store = createDmxStore();
    const client = new DmxWebsocketClient(store, 'ws://localhost/dmx', FakeWebSocket);
    client.connect();
    const socket = FakeWebSocket.instances[0];
    socket?.open();
    socket?.receive({ type: 'audioLevels', levels: {}, bpm: { a: 120 } });

    vi.advanceTimersByTime(2400);
    socket?.receive({ type: 'audioLevels', levels: {}, bpm: { a: 121 } });
    vi.advanceTimersByTime(2400);
    const kept = store.getState().audioBpm;
    vi.advanceTimersByTime(200);

    expect([kept, store.getState().audioBpm]).toEqual([{ a: 121 }, {}]);
    client.disconnect();
    vi.useRealTimers();
  });

  it('GIVEN a stored tempo WHEN the client disconnects THEN the stale timer no longer touches the store', () => {
    vi.useFakeTimers();
    const store = createDmxStore();
    const client = new DmxWebsocketClient(store, 'ws://localhost/dmx', FakeWebSocket);
    client.connect();
    FakeWebSocket.instances[0]?.open();
    FakeWebSocket.instances[0]?.receive({ type: 'audioLevels', levels: {}, bpm: { a: 120 } });

    client.disconnect();
    vi.advanceTimersByTime(3000);

    expect(store.getState().audioBpm).toEqual({ a: 120 });
    vi.useRealTimers();
  });

  it('GIVEN a show WHEN the transport is used and state arrives THEN messages go out and valid state is stored', () => {
    const store = createDmxStore();
    const client = new DmxWebsocketClient(store, 'ws://test/dmx', FakeWebSocket);
    client.connect();
    const socket = FakeWebSocket.instances[0];
    socket?.open();

    client.playShow('show-1', 1500);
    client.pauseShow();
    client.stopShow();
    socket?.receive({
      type: 'showState',
      showPublicId: 'show-1',
      status: 'playing',
      positionMs: 1500,
      durationMs: 9000,
    });
    socket?.receive({ type: 'showState', showPublicId: 'show-1', status: 'exploded', positionMs: 0, durationMs: 0 });

    expect(socket?.sent.map((raw): unknown => JSON.parse(raw))).toEqual([
      { type: 'showPlay', showPublicId: 'show-1', fromMs: 1500 },
      { type: 'showPause' },
      { type: 'showStop' },
    ]);
    expect(store.getState().showPlayback).toEqual({
      showPublicId: 'show-1',
      status: 'playing',
      positionMs: 1500,
      durationMs: 9000,
    });
    client.disconnect();
  });

  it('GIVEN an open socket WHEN a track is soloed THEN it is sent and the state of all tracks is kept', () => {
    const store = createDmxStore();
    const client = new DmxWebsocketClient(store, 'ws://localhost/dmx', FakeWebSocket);
    client.connect();
    const socket = FakeWebSocket.instances[0];
    socket?.open();

    client.setShowTrack('track-1', { solo: true, muted: false });
    socket?.receive({ type: 'showTracks', solo: ['track-1', 7], muted: ['track-2'] });
    socket?.receive({ type: 'showTracks', solo: 'broken', muted: [] });

    expect(socket?.sent.map((raw): unknown => JSON.parse(raw))).toEqual([
      { type: 'showTrack', trackId: 'track-1', solo: true, muted: false },
    ]);
    expect(store.getState().showTracks).toEqual({ solo: ['track-1'], muted: ['track-2'] });
    client.disconnect();
  });

  it('GIVEN an open socket WHEN an LED animation is started and stopped THEN it is sent and its state is stored', () => {
    const store = createDmxStore();
    const client = new DmxWebsocketClient(store, 'ws://localhost/dmx', FakeWebSocket);
    client.connect();
    const socket = FakeWebSocket.instances[0];
    socket?.open();

    client.startMidiAnimation('Marquee');
    client.stopMidiAnimation();
    socket?.receive({ type: 'midiAnimationState', name: 'Marquee' });

    expect(socket?.sent.map((raw): unknown => JSON.parse(raw))).toEqual([
      { type: 'midiAnimationStart', name: 'Marquee' },
      { type: 'midiAnimationStop' },
    ]);
    expect(store.getState().midiAnimation).toBe('Marquee');

    socket?.receive({ type: 'midiAnimationState', name: null });
    socket?.receive({ type: 'midiAnimationState', name: 7 });

    expect(store.getState().midiAnimation).toBeNull();
    client.disconnect();
  });

  it('queues set until a snapshot arrives, then flushes automatically', () => {
    const store = createDmxStore();
    const client = new DmxWebsocketClient(store, 'ws://localhost/dmx', FakeWebSocket);
    client.connect();
    const socket = FakeWebSocket.instances[0];
    socket?.open();
    client.setChannels([{ channel: 1, value: 1 }]);
    expect(socket?.sent).toEqual([]);

    socket?.receive({ type: 'snapshot', channels: Array.from({ length: 512 }, () => 0) });
    expect(socket?.sent).toEqual([JSON.stringify({ type: 'set', values: [{ channel: 1, value: 1 }] })]);
    expect(store.getState().channels[0]).toBe(1);
  });

  it('replaces local channels on reconnect snapshot and does not push 1-512', () => {
    vi.useFakeTimers();
    const store = createDmxStore();
    const client = new DmxWebsocketClient(store, 'ws://localhost/dmx', FakeWebSocket);
    client.connect();
    const first = FakeWebSocket.instances[0];
    first?.open();
    const live = Array.from({ length: 512 }, (_, index) => (index === 0 ? 255 : 0));
    first?.receive({ type: 'snapshot', channels: live });
    expect(store.getState().channels[0]).toBe(255);

    first?.close();
    expect(store.getState().status).toBe('connecting');
    vi.advanceTimersByTime(500);
    const second = FakeWebSocket.instances[1];
    expect(second).toBeDefined();
    second?.open();
    second?.receive({ type: 'snapshot', channels: Array.from({ length: 512 }, () => 0) });
    expect(store.getState().channels[0]).toBe(0);
    expect(second?.sent).toEqual([]);
    client.disconnect();
  });
});
