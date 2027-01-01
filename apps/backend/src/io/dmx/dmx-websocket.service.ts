import { AppEventEmitter } from '@/events/app-event-emitter';
import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { DmxUniverseService } from './dmx-universe.service';
import { type DmxWsSocket, setDmxWebsocketConnectionHandler } from './dmx-websocket.connection';
import {
  dmxWsAudioLevelsMessage,
  dmxWsControlStateMessage,
  dmxWsDeltaMessage,
  dmxWsFunctionStateMessage,
  dmxWsMidiAnimationStateMessage,
  dmxWsMidiInputMessage,
  dmxWsShowStateMessage,
  dmxWsShowTracksMessage,
  dmxWsSnapshotMessage,
  dmxWsSoundLevelMessage,
  dmxWsTapTempoMessage,
  parseDmxWsClientMessage,
} from './dmx-ws.protocol';

function rawDataToString(raw: Buffer | string): string {
  return typeof raw === 'string' ? raw : raw.toString('utf8');
}

@Injectable()
export class DmxWebsocketService implements OnModuleInit, OnModuleDestroy {
  private readonly sockets = new Set<DmxWsSocket>();

  public constructor(
    private readonly universe: DmxUniverseService,
    private readonly eventEmitter: AppEventEmitter,
  ) {}

  public onModuleInit(): void {
    setDmxWebsocketConnectionHandler(socket => {
      this.addClient(socket);
    });
    this.eventEmitter.on('dmx.channelValues', values => {
      this.broadcastDelta(values);
    });
    this.eventEmitter.on('function.state', payload => {
      this.broadcast(JSON.stringify(dmxWsFunctionStateMessage(payload.running)));
    });
    this.eventEmitter.on('virtualConsole.state', ({ values }) => {
      this.broadcast(JSON.stringify(dmxWsControlStateMessage(values)));
    });
    // Raw MIDI input lets the mapping editor learn a control's address.
    this.eventEmitter.on('midi.inputMessage', ({ portName, message }) => {
      this.broadcast(JSON.stringify(dmxWsMidiInputMessage(portName, message)));
    });
    this.eventEmitter.on('virtualConsole.audioLevels', ({ levels, bpm }) => {
      this.broadcast(JSON.stringify(dmxWsAudioLevelsMessage(levels, bpm)));
    });
    this.eventEmitter.on('virtualConsole.tapTempo', ({ bpm }) => {
      this.broadcast(JSON.stringify(dmxWsTapTempoMessage(bpm)));
    });
    this.eventEmitter.on('show.state', state => {
      this.broadcast(JSON.stringify(dmxWsShowStateMessage(state)));
    });
    this.eventEmitter.on('show.tracks', state => {
      this.broadcast(JSON.stringify(dmxWsShowTracksMessage(state)));
    });
    this.eventEmitter.on('midiAnimation.state', ({ name }) => {
      this.broadcast(JSON.stringify(dmxWsMidiAnimationStateMessage(name)));
    });
    this.eventEmitter.on('soundInput.level', ({ levels }) => {
      this.broadcast(JSON.stringify(dmxWsSoundLevelMessage(levels)));
    });
  }

  public onModuleDestroy(): void {
    setDmxWebsocketConnectionHandler(undefined);
    for (const socket of this.sockets) {
      socket.close();
    }
    this.sockets.clear();
  }

  private addClient(socket: DmxWsSocket): void {
    this.sockets.add(socket);
    socket.send(JSON.stringify(dmxWsSnapshotMessage(this.universe.snapshot())));
    this.eventEmitter.emit('function.state.request');
    this.eventEmitter.emit('virtualConsole.state.request');
    this.eventEmitter.emit('show.state.request');
    this.eventEmitter.emit('midiAnimation.state.request');
    // Controls this client holds (last value > 0); released when it disconnects so flash buttons don't stick.
    const held = new Set<string>();
    socket.on('message', raw => {
      this.onSocketMessage(raw, held);
    });
    socket.on('close', () => {
      this.sockets.delete(socket);
      if (held.size > 0) {
        this.eventEmitter.emit('virtualConsole.inputsReleased', { controlIds: [...held] });
      }
    });
  }

  private onSocketMessage(raw: Buffer | string, held: Set<string>): void {
    const parsed = parseDmxWsClientMessage(rawDataToString(raw));
    if (!parsed) {
      return;
    }
    switch (parsed.type) {
      case 'functionStart':
      case 'functionStop':
        this.eventEmitter.emit(parsed.type === 'functionStart' ? 'function.start' : 'function.stop', {
          functionPublicId: parsed.functionPublicId,
        });
        return;
      case 'showPlay':
        this.eventEmitter.emit('show.play', { showPublicId: parsed.showPublicId, fromMs: parsed.fromMs });
        return;
      case 'midiAnimationStart':
        this.eventEmitter.emit('midiAnimation.start', { name: parsed.name });
        return;
      case 'midiAnimationStop':
        this.eventEmitter.emit('midiAnimation.stop');
        return;
      case 'showPause':
        this.eventEmitter.emit('show.pause');
        return;
      case 'showStop':
        this.eventEmitter.emit('show.stop');
        return;
      case 'showTrack':
        this.eventEmitter.emit('show.track', { trackId: parsed.trackId, solo: parsed.solo, muted: parsed.muted });
        return;
      case 'controlValue':
        if (parsed.value > 0) {
          held.add(parsed.controlId);
        } else {
          held.delete(parsed.controlId);
        }
        this.eventEmitter.emit('virtualConsole.input', { controlId: parsed.controlId, value: parsed.value });
        return;
      case 'set': {
        const applied = this.universe.apply(parsed.values);
        this.eventEmitter.emit('dmx.channelValues', applied);
        return;
      }
    }
  }

  private broadcastDelta(values: { channel: number; value: number }[]): void {
    if (values.length === 0) {
      return;
    }
    this.broadcast(JSON.stringify(dmxWsDeltaMessage(values)));
  }

  private broadcast(payload: string): void {
    for (const socket of this.sockets) {
      if (socket.readyState === socket.OPEN) {
        socket.send(payload);
      }
    }
  }
}
