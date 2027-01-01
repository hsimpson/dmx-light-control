import { AppEventEmitter } from '@/events/app-event-emitter';
import { IoDeviceManagerService } from '@/io/devices/io-device-manager.service';
import type { ProjectIoDevice } from '@/io/devices/match-io-devices';
import { listensToDevice, type VirtualConsoleFeedback } from '@/io/virtual-console-playback/virtual-console-events';
import { MidiMessageType, type MidiFeedback } from '@/midi-mappings/midi-mapping';
import { MidiMappingRepository, type LoadedMidiMapping } from '@/midi-mappings/repositories/midi-mapping.repository';
import type { MidiAnimation } from '@/projects/midi-animation';
import { ProjectRepository } from '@/projects/repositories/project.repository';
import { Injectable, OnModuleInit } from '@nestjs/common';
import { MidiMessage } from 'midi';
import { animationPorts, renderMidiAnimationFrame, type AnimationPort, type LedMessage } from './midi-animation-frame';

const NOTE_OFF = 0x80;
const NOTE_ON = 0x90;
const CONTROL_CHANGE = 0xb0;

type MidiMappingEntry = LoadedMidiMapping['midiMappingEntries'][number];

type RunningAnimation = {
  animation: MidiAnimation;
  ports: AnimationPort[];
  /** Last LED message the animation sent per port and note, so frames send only changes. */
  sent: Map<string, Map<number, string>>;
  timer?: ReturnType<typeof setTimeout>;
};

/** Translates MIDI bytes of the active project's controllers to mapping entries, and LED feedback back to bytes. */
@Injectable()
export class IoBridgeService implements OnModuleInit {
  private readonly mappings = new Map<string, Promise<LoadedMidiMapping | undefined>>();
  private feedback: VirtualConsoleFeedback[] = [];
  /** Last LED message per port and note, so only changes are sent. */
  private readonly sentLeds = new Map<string, Map<number, string>>();
  private activeProjectPublicId: string | null = null;
  private running: RunningAnimation | undefined;
  /** Bumped by every start, stop and project switch, so a start that is still loading knows it was overtaken. */
  private animationRequest = 0;

  public constructor(
    private readonly eventEmitter: AppEventEmitter,
    private readonly devices: IoDeviceManagerService,
    private readonly mappingRepository: MidiMappingRepository,
    private readonly projectRepository: ProjectRepository,
  ) {}

  public onModuleInit(): void {
    this.eventEmitter.on('midi.inputMessage', async ({ portName, message }) => {
      await this.handleInput(portName, message);
    });
    this.eventEmitter.on('virtualConsole.feedback', async ({ entries }) => {
      this.feedback = entries;
      await this.syncLeds();
    });
    this.eventEmitter.on('midi.outputOpened', async ({ portName }) => {
      this.sentLeds.delete(portName);
      await this.syncLeds();
    });
    this.eventEmitter.on('midiMapping.changed', async () => {
      this.mappings.clear();
      await this.syncLeds();
    });
    this.eventEmitter.on('project.virtualConsoleUpdated', async ({ projectPublicId }) => {
      if (projectPublicId !== this.activeProjectPublicId) {
        this.activeProjectPublicId = projectPublicId;
        this.animationRequest++;
        await this.stopAnimation();
      }
    });
    this.eventEmitter.on('midiAnimation.start', async ({ name }) => {
      await this.startAnimation(name);
    });
    this.eventEmitter.on('midiAnimation.stop', async () => {
      this.animationRequest++;
      await this.stopAnimation();
    });
    this.eventEmitter.on('midiAnimation.state.request', () => {
      this.eventEmitter.emit('midiAnimation.state', { name: this.running?.animation.name ?? null });
    });
  }

  private async handleInput(portName: string, message: MidiMessage): Promise<void> {
    const device = this.connectedDevices().get(portName);
    const mapping = await this.mappingFor(device);
    const [status, number, value] = message;
    const kind = status & 0xf0;
    const messageType = kind === CONTROL_CHANGE ? MidiMessageType.ControlChange : MidiMessageType.Note;
    if (kind !== NOTE_ON && kind !== NOTE_OFF && kind !== CONTROL_CHANGE) {
      return;
    }
    const entry = mapping?.midiMappingEntries.find(
      candidate =>
        candidate.messageType === messageType && candidate.channel === (status & 0x0f) && candidate.number === number,
    );
    if (entry?.publicId) {
      this.eventEmitter.emit('virtualConsole.midiInput', {
        entryPublicId: entry.publicId,
        value: kind === NOTE_OFF ? 0 : value,
        deviceSerial: device?.serial ?? null,
      });
    }
  }

  // shortcut: assigning another mapping to an already open controller shows its LEDs on the next state change or reconnect.
  private async syncLeds(): Promise<void> {
    for (const [portName, device] of this.connectedDevices()) {
      if (this.running?.ports.some(port => port.portName === portName)) {
        continue;
      }
      const mapping = await this.mappingFor(device);
      const sent = this.sentLeds.get(portName) ?? new Map<number, string>();
      this.sentLeds.set(portName, sent);
      for (const entry of mapping?.midiMappingEntries ?? []) {
        const message = this.ledMessage(entry, device);
        if (message && sent.get(entry.number) !== message.join()) {
          sent.set(entry.number, message.join());
          this.eventEmitter.emit('midi.sendMessage', { portName, message });
        }
      }
    }
  }

  private async startAnimation(name: string): Promise<void> {
    const request = ++this.animationRequest;
    const projectPublicId = this.activeProjectPublicId;
    const project = projectPublicId ? await this.projectRepository.findOneByPublicId(projectPublicId) : undefined;
    const animation = project?.midiAnimations.find(candidate => candidate.name === name);
    if (!animation || request !== this.animationRequest) {
      return;
    }
    await this.stopAnimation();
    if (request !== this.animationRequest) {
      return;
    }
    const devices = this.connectedDevices();
    const ports = animationPorts(
      animation,
      [...devices].map(([portName, device]) => ({ portName, customName: device.customName })),
    );
    const running: RunningAnimation = { animation, ports, sent: new Map() };
    this.running = running;
    this.eventEmitter.emit('midiAnimation.state', { name });
    const mappingNotesOff = await Promise.all(
      ports.map(async ({ portName }) => {
        const mapping = await this.mappingFor(devices.get(portName));
        return (mapping?.midiMappingEntries ?? [])
          .filter(entry => entry.messageType === MidiMessageType.Note)
          .map(entry => ({ portName, note: entry.number, message: [NOTE_ON, entry.number, 0] satisfies MidiMessage }));
      }),
    );
    if (this.running !== running) {
      return;
    }
    this.sendAnimated(running, [...renderMidiAnimationFrame(animation, undefined, ports), ...mappingNotesOff.flat()]);
    this.showFrame(running, 0);
  }

  private showFrame(running: RunningAnimation, index: number): void {
    if (this.running !== running) {
      return;
    }
    const frame = running.animation.frames[index];
    if (!frame) {
      void this.stopAnimation();
      return;
    }
    this.sendAnimated(running, renderMidiAnimationFrame(running.animation, frame, running.ports));
    running.timer = setTimeout(() => {
      this.showFrame(running, index + 1);
    }, running.animation.frameMs);
  }

  /** Darkens the animation's pads, then hands its ports back to the console feedback. */
  private async stopAnimation(): Promise<void> {
    const running = this.running;
    if (!running) {
      return;
    }
    clearTimeout(running.timer);
    this.sendAnimated(running, renderMidiAnimationFrame(running.animation, undefined, running.ports));
    this.running = undefined;
    for (const { portName } of running.ports) {
      this.sentLeds.delete(portName);
    }
    this.eventEmitter.emit('midiAnimation.state', { name: null });
    await this.syncLeds();
  }

  private sendAnimated(running: RunningAnimation, messages: LedMessage[]): void {
    for (const { portName, note, message } of messages) {
      const sent = running.sent.get(portName) ?? new Map<number, string>();
      running.sent.set(portName, sent);
      if (sent.get(note) !== message.join()) {
        sent.set(note, message.join());
        this.eventEmitter.emit('midi.sendMessage', { portName, message });
      }
    }
  }

  /** Unbound entries show their default `off` state; `monitor` falls back to `on`. */
  private ledMessage(entry: MidiMappingEntry, device: ProjectIoDevice): MidiMessage | undefined {
    const item = this.feedback.findLast(
      candidate =>
        candidate.entryPublicId === entry.publicId && listensToDevice(candidate.deviceSerials, device.serial),
    );
    const feedback: MidiFeedback | null | undefined = item?.feedback ?? entry.feedback;
    if (entry.messageType !== MidiMessageType.Note || !feedback) {
      return undefined;
    }
    const state = item?.state ?? 'off';
    const led = state === 'monitor' ? (feedback.monitor ?? feedback.on) : feedback[state];
    return [NOTE_ON | led.behavior, entry.number, led.color];
  }

  private connectedDevices(): Map<string, ProjectIoDevice> {
    return new Map(this.devices.statuses().flatMap(({ device, handle }) => (handle ? [[handle, device]] : [])));
  }

  private async mappingFor(device: ProjectIoDevice | undefined): Promise<LoadedMidiMapping | undefined> {
    const publicId = device?.midiMappingPublicId;
    if (!publicId) {
      return undefined;
    }
    const cached = this.mappings.get(publicId) ?? this.mappingRepository.findOneWithEntries(publicId);
    this.mappings.set(publicId, cached);
    return cached;
  }
}
