import { AppEventEmitter } from '@/events/app-event-emitter';
import { EventEmitter2 } from 'eventemitter2';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DmxUniverseService } from './dmx-universe.service';
import { handleDmxWebsocketConnection, type DmxWsSocket } from './dmx-websocket.connection';
import { DmxWebsocketService } from './dmx-websocket.service';

class FakeSocket implements DmxWsSocket {
  public readonly OPEN = 1;
  public readyState = 1;
  public readonly sent: string[] = [];
  private readonly listeners = new Map<string, (raw: Buffer | string) => void>();

  public send(data: string): void {
    this.sent.push(data);
  }

  public on(event: 'message' | 'close', listener: (raw: Buffer | string) => void): void {
    this.listeners.set(event, listener);
  }

  public emit(event: 'message' | 'close', raw?: Buffer | string): void {
    this.listeners.get(event)?.(raw ?? Buffer.from(''));
  }

  public close(): void {
    this.readyState = 3;
    this.emit('close');
  }
}

describe('DmxWebsocketService', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('sends a snapshot and broadcasts applied deltas to all clients', () => {
    const universe = new DmxUniverseService();
    const listeners = new Map<string, (payload: unknown) => void>();
    const eventEmitter = {
      on: (event: string, listener: (payload: unknown) => void) => {
        listeners.set(event, listener);
      },
      emit: (event: string, payload: unknown) => {
        listeners.get(event)?.(payload);
        return true;
      },
    };
    const service = new DmxWebsocketService(universe, eventEmitter as unknown as AppEventEmitter);
    service.onModuleInit();

    const clientA = new FakeSocket();
    const clientB = new FakeSocket();
    handleDmxWebsocketConnection(clientA);
    handleDmxWebsocketConnection(clientB);

    const snapshot = JSON.parse(clientA.sent[0] ?? '{}') as { type: string; channels: number[] };
    expect(snapshot.type).toBe('snapshot');
    expect(snapshot.channels).toHaveLength(512);
    expect(snapshot.channels.every(value => value === 0)).toBe(true);

    clientA.sent.length = 0;
    clientB.sent.length = 0;
    clientA.emit('message', Buffer.from(JSON.stringify({ type: 'set', values: [{ channel: 3, value: 200 }] })));

    expect(universe.getFrame()[3]).toBe(200);
    expect(clientA.sent).toEqual([JSON.stringify({ type: 'delta', values: [{ channel: 3, value: 200 }] })]);
    expect(clientB.sent).toEqual([JSON.stringify({ type: 'delta', values: [{ channel: 3, value: 200 }] })]);

    const clientC = new FakeSocket();
    handleDmxWebsocketConnection(clientC);
    const later = JSON.parse(clientC.sent[0] ?? '{}') as { channels: number[] };
    expect(later.channels[2]).toBe(200);

    service.onModuleDestroy();
  });

  it('ignores invalid websocket payloads and skips empty delta broadcasts', () => {
    const universe = new DmxUniverseService();
    const listeners = new Map<string, (payload: unknown) => void>();
    const eventEmitter = {
      on: (event: string, listener: (payload: unknown) => void) => {
        listeners.set(event, listener);
      },
      emit: (event: string, payload: unknown) => {
        listeners.get(event)?.(payload);
        return true;
      },
    };
    const service = new DmxWebsocketService(universe, eventEmitter as unknown as AppEventEmitter);
    service.onModuleInit();

    const client = new FakeSocket();
    handleDmxWebsocketConnection(client);
    client.sent.length = 0;

    client.emit('message', 'not-json');
    expect(universe.getFrame().every(value => value === 0)).toBe(true);
    expect(client.sent).toEqual([]);

    listeners.get('dmx.channelValues')?.([]);
    expect(client.sent).toEqual([]);

    client.readyState = 3;
    listeners.get('dmx.channelValues')?.([{ channel: 1, value: 10 }]);
    expect(client.sent).toEqual([]);

    service.onModuleDestroy();
  });

  it('GIVEN a connected client WHEN MIDI input arrives THEN broadcasts it for MIDI learn', () => {
    const listeners = new Map<string, (payload: unknown) => void>();
    const eventEmitter = {
      on: (event: string, listener: (payload: unknown) => void) => {
        listeners.set(event, listener);
      },
      emit: () => true,
    };
    const service = new DmxWebsocketService(new DmxUniverseService(), eventEmitter as unknown as AppEventEmitter);
    service.onModuleInit();
    const client = new FakeSocket();
    handleDmxWebsocketConnection(client);
    client.sent.length = 0;

    listeners.get('midi.inputMessage')?.({ portName: 'APC mini mk2', message: [0x90, 0x64, 0x7f] });

    expect(client.sent).toEqual([
      JSON.stringify({ type: 'midiInput', portName: 'APC mini mk2', message: [0x90, 0x64, 0x7f] }),
    ]);
    service.onModuleDestroy();
  });

  it('GIVEN a connected client WHEN a sound level arrives THEN broadcasts it for the meter', () => {
    const listeners = new Map<string, (payload: unknown) => void>();
    const eventEmitter = {
      on: (event: string, listener: (payload: unknown) => void) => {
        listeners.set(event, listener);
      },
      emit: () => true,
    };
    const service = new DmxWebsocketService(new DmxUniverseService(), eventEmitter as unknown as AppEventEmitter);
    service.onModuleInit();
    const client = new FakeSocket();
    handleDmxWebsocketConnection(client);
    client.sent.length = 0;

    listeners.get('soundInput.level')?.({ levels: [0.5, 0.25] });

    expect(client.sent).toEqual([JSON.stringify({ type: 'soundLevel', levels: [0.5, 0.25] })]);
    service.onModuleDestroy();
  });

  it('GIVEN a connected client WHEN audio trigger levels arrive THEN broadcasts them for the console', () => {
    const listeners = new Map<string, (payload: unknown) => void>();
    const eventEmitter = {
      on: (event: string, listener: (payload: unknown) => void) => {
        listeners.set(event, listener);
      },
      emit: () => true,
    };
    const service = new DmxWebsocketService(new DmxUniverseService(), eventEmitter as unknown as AppEventEmitter);
    service.onModuleInit();
    const client = new FakeSocket();
    handleDmxWebsocketConnection(client);
    client.sent.length = 0;

    listeners.get('virtualConsole.audioLevels')?.({ levels: { audio: [0.5, 1] }, bpm: { audio: 120 } });

    expect(client.sent).toEqual([
      JSON.stringify({ type: 'audioLevels', levels: { audio: [0.5, 1] }, bpm: { audio: 120 } }),
    ]);
    service.onModuleDestroy();
  });

  it.each([128, null])('GIVEN a client WHEN the tap tempo is %s THEN it is broadcast', bpm => {
    const eventEmitter = new AppEventEmitter(new EventEmitter2());
    const service = new DmxWebsocketService(new DmxUniverseService(), eventEmitter);
    service.onModuleInit();
    const client = new FakeSocket();
    handleDmxWebsocketConnection(client);
    client.sent.length = 0;

    eventEmitter.emit('virtualConsole.tapTempo', { bpm });

    expect(client.sent).toEqual([JSON.stringify({ type: 'tapTempo', bpm })]);
    service.onModuleDestroy();
  });

  it('GIVEN clients WHEN control input and state flow THEN input is forwarded, state broadcast and held buttons released on close', () => {
    const listeners = new Map<string, (payload: unknown) => void>();
    const emitted: [string, unknown][] = [];
    const eventEmitter = {
      on: (event: string, listener: (payload: unknown) => void) => {
        listeners.set(event, listener);
      },
      emit: (event: string, payload: unknown) => {
        emitted.push([event, payload]);
        return true;
      },
    };
    const service = new DmxWebsocketService(new DmxUniverseService(), eventEmitter as unknown as AppEventEmitter);
    service.onModuleInit();
    const client = new FakeSocket();
    handleDmxWebsocketConnection(client);
    client.sent.length = 0;

    client.emit('message', JSON.stringify({ type: 'controlValue', controlId: 'held', value: 1 }));
    client.emit('message', JSON.stringify({ type: 'controlValue', controlId: 'let-go', value: 1 }));
    client.emit('message', JSON.stringify({ type: 'controlValue', controlId: 'let-go', value: 0 }));
    listeners.get('virtualConsole.state')?.({ values: { held: 255 } });
    client.close();

    expect(emitted).toContainEqual(['virtualConsole.state.request', undefined]);
    expect(emitted).toContainEqual(['virtualConsole.input', { controlId: 'held', value: 1 }]);
    expect(emitted.at(-1)).toEqual(['virtualConsole.inputsReleased', { controlIds: ['held'] }]);
    expect(client.sent).toEqual([JSON.stringify({ type: 'controlState', values: { held: 255 } })]);
    service.onModuleDestroy();
  });

  it('GIVEN a client WHEN it drives a show THEN transport becomes events and the show state is broadcast', () => {
    const eventEmitter = new AppEventEmitter(new EventEmitter2());
    const emitted: string[] = [];
    eventEmitter.on('show.state.request', () => {
      emitted.push('show.state.request');
    });
    eventEmitter.on('show.play', payload => {
      emitted.push(`show.play ${JSON.stringify(payload)}`);
    });
    eventEmitter.on('show.pause', () => {
      emitted.push('show.pause');
    });
    eventEmitter.on('show.stop', () => {
      emitted.push('show.stop');
    });
    const service = new DmxWebsocketService(new DmxUniverseService(), eventEmitter);
    service.onModuleInit();
    const client = new FakeSocket();
    handleDmxWebsocketConnection(client);
    client.sent.length = 0;

    client.emit(
      'message',
      JSON.stringify({ type: 'showPlay', showPublicId: '5f0c1a2b-3c4d-4e5f-8a9b-0c1d2e3f4a5b', fromMs: 250 }),
    );
    client.emit('message', JSON.stringify({ type: 'showPause' }));
    client.emit('message', JSON.stringify({ type: 'showStop' }));
    eventEmitter.emit('show.state', {
      showPublicId: '5f0c1a2b-3c4d-4e5f-8a9b-0c1d2e3f4a5b',
      status: 'playing',
      positionMs: 250,
      durationMs: 9000,
    });

    expect(emitted).toEqual([
      'show.state.request',
      'show.play {"showPublicId":"5f0c1a2b-3c4d-4e5f-8a9b-0c1d2e3f4a5b","fromMs":250}',
      'show.pause',
      'show.stop',
    ]);
    expect(client.sent).toEqual([
      JSON.stringify({
        type: 'showState',
        showPublicId: '5f0c1a2b-3c4d-4e5f-8a9b-0c1d2e3f4a5b',
        status: 'playing',
        positionMs: 250,
        durationMs: 9000,
      }),
    ]);
    service.onModuleDestroy();
  });

  it('GIVEN a client WHEN it solos a show track THEN that becomes an event and the new state is broadcast', () => {
    const eventEmitter = new AppEventEmitter(new EventEmitter2());
    const received: unknown[] = [];
    eventEmitter.on('show.track', payload => {
      received.push(payload);
    });
    const service = new DmxWebsocketService(new DmxUniverseService(), eventEmitter);
    service.onModuleInit();
    const client = new FakeSocket();
    handleDmxWebsocketConnection(client);
    client.sent.length = 0;

    client.emit('message', JSON.stringify({ type: 'showTrack', trackId: 'track-1', solo: true, muted: false }));
    eventEmitter.emit('show.tracks', { solo: ['track-1'], muted: [] });

    expect(received).toEqual([{ trackId: 'track-1', solo: true, muted: false }]);
    expect(client.sent).toEqual([JSON.stringify({ type: 'showTracks', solo: ['track-1'], muted: [] })]);
    service.onModuleDestroy();
  });

  it('GIVEN a client WHEN it starts and stops an LED animation THEN those become events and the state is broadcast', () => {
    const eventEmitter = new AppEventEmitter(new EventEmitter2());
    const emitted: string[] = [];
    eventEmitter.on('midiAnimation.state.request', () => {
      emitted.push('midiAnimation.state.request');
    });
    eventEmitter.on('midiAnimation.start', payload => {
      emitted.push(`midiAnimation.start ${JSON.stringify(payload)}`);
    });
    eventEmitter.on('midiAnimation.stop', () => {
      emitted.push('midiAnimation.stop');
    });
    const service = new DmxWebsocketService(new DmxUniverseService(), eventEmitter);
    service.onModuleInit();
    const client = new FakeSocket();
    handleDmxWebsocketConnection(client);
    client.sent.length = 0;

    client.emit('message', JSON.stringify({ type: 'midiAnimationStart', name: 'Marquee' }));
    client.emit('message', JSON.stringify({ type: 'midiAnimationStop' }));
    eventEmitter.emit('midiAnimation.state', { name: 'Marquee' });

    expect(emitted).toEqual([
      'midiAnimation.state.request',
      'midiAnimation.start {"name":"Marquee"}',
      'midiAnimation.stop',
    ]);
    expect(client.sent).toEqual([JSON.stringify({ type: 'midiAnimationState', name: 'Marquee' })]);
    service.onModuleDestroy();
  });
});
