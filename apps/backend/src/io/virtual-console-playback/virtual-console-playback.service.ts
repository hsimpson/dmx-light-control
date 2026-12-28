import { AppEventEmitter } from '@/events/app-event-emitter';
import type { ManualDmxValue } from '@/io/dmx/types/dmx.types';
import { intensityChannelsOf } from '@/io/function-playback/function-playback.service';
import { smoothLevel, type SpectrumFrame } from '@/io/sound-input/spectrum';
import { LoadedProject, ProjectRepository } from '@/projects/repositories/project.repository';
import {
  globalFadeMs,
  VIRTUAL_CONSOLE_BEAT_DEFAULT_THRESHOLD,
  VIRTUAL_CONSOLE_FADE_POSITION_MAX,
  type VirtualConsoleAudioBar,
  type VirtualConsoleBeatTiming,
  type VirtualConsoleControl,
} from '@/projects/virtual-console';
import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { barLevels, nextFunctionState, thresholdDmx } from './audio-triggers';
import { BeatTempo } from './beat-tempo';
import { controlLevels, grandMasterLevel, submasterScopes } from './master-dimmer';
import { listensToDevice, type VirtualConsoleFeedback, type VirtualConsoleLedState } from './virtual-console-events';
import {
  controlToDmxValue,
  fadeLevel,
  type LevelFade,
  VirtualConsoleOutput,
  type VirtualConsoleBoundFixture,
} from './virtual-console-output';

const DMX_MAX = 255;
const MIDI_MAX = 127;
// Smoothing step when frames pause (input reopened): longer gaps would jump straight to the new level.
const MAX_SPECTRUM_GAP_MS = 200;

const PERCENT = 100;

/** In silence the last tempo is stale: show none once no beat came for this long. */
const BPM_TIMEOUT_MS = 2000;
/** Holding a global tap this long clears the tapped tempo. */
const TAP_CLEAR_HOLD_MS = 1000;
/** Closer presses (above 300 BPM) are a bouncing pad: held, their tempo would strobe until cleared. */
const MIN_TAP_GAP_MS = 200;
const MS_PER_MINUTE = 60_000;
const FADE_TICK_MS = 25;

/** Live state of an enabled audio triggers control, per bar; `beat` is the pulse shown after the band bars. */
type AudioState = {
  levels: number[];
  dmx: number[];
  active: boolean[];
  beat: number;
  tempo: BeatTempo;
  gapMs?: number;
  lastBeatAt: number;
};

type StepTiming = { fadeIn: number; hold: number; fadeOut: number };

/** Plays the active project's saved virtual console: control values, DMX output and function start/stop. */
@Injectable()
export class VirtualConsolePlaybackService implements OnModuleInit, OnModuleDestroy {
  private projectPublicId: string | null = null;
  private controls = new Map<string, VirtualConsoleControl>();
  /** All buttons of the solo frame a button is in, by button; buttons outside a solo frame are missing. */
  private soloButtons = new Map<string, VirtualConsoleControl[]>();
  private fixtures: VirtualConsoleBoundFixture[] = [];
  private output = new VirtualConsoleOutput();
  private readonly values = new Map<string, number>();
  private running = new Set<string>();
  /** Which control started a running function: other starters make its LED show `monitor`. */
  private readonly startedBy = new Map<string, string>();
  /** Enabled audio triggers controls; every control starts disabled after a load. */
  private readonly audio = new Map<string, AudioState>();
  /** The show playing or paused now, if any: show controls stop it, any other show they play. */
  private loadedShow: string | null = null;
  /** Last raw input per audio, tap or show control, so a held key or turned knob acts only on its rising edge. */
  private readonly audioInputs = new Map<string, number>();
  /** One tempo for every global tap control: tapping on screen and on a pad counts as the same beat. */
  private tapTempo = new BeatTempo();
  private lastTapAt = -Infinity;
  /** Gap of the tapped tempo; kept after the last tap until it is cleared. */
  private heldGapMs: number | undefined;
  private tapBpm: number | null = null;
  /** The tap pressed now: held long enough, it clears the tempo. */
  private tapHold: { controlId: string; timer: ReturnType<typeof setTimeout> } | undefined;
  /** Bars (`controlId:index`) currently above their max per function; the first starts it, the last stops it. */
  private readonly audioHolders = new Map<string, Set<string>>();
  /** Functions an audio bar started, so audio never stops one somebody else runs. */
  private readonly audioStarted = new Set<string>();
  /** Global fade time set by the last moved fade control; flash buttons with channels fade over it. */
  private fadeMs = 0;
  private readonly fades = new Map<string, LevelFade>();
  private fadeTimer: ReturnType<typeof setInterval> | undefined;
  /** The submasters each control is under. */
  private submasters = new Map<string, string[]>();
  private grandMaster = 1;
  /** Keeps the rig dark, whatever the grandmasters say; all blackout buttons share it. */
  private blackout = false;
  private lastSourceLevels = '{}';
  private lastSpectrumAt = 0;
  private lastLevels = '';

  public constructor(
    private readonly projects: ProjectRepository,
    private readonly eventEmitter: AppEventEmitter,
  ) {}

  public onModuleInit(): void {
    this.eventEmitter.on('project.virtualConsoleUpdated', async ({ projectPublicId }) => {
      await this.reload(projectPublicId);
    });
    this.eventEmitter.on('virtualConsole.input', ({ controlId, value }) => {
      this.applyInput(controlId, value);
    });
    this.eventEmitter.on('virtualConsole.midiInput', ({ entryPublicId, value, deviceSerial }) => {
      this.applyMidiInput(entryPublicId, value, deviceSerial);
    });
    this.eventEmitter.on('virtualConsole.inputsReleased', ({ controlIds }) => {
      this.releaseFlashButtons(controlIds);
    });
    this.eventEmitter.on('soundInput.spectrum', frame => {
      this.applySpectrum(frame);
    });
    this.eventEmitter.on('soundInput.beat', ({ level }) => {
      this.applyBeat(level);
    });
    this.eventEmitter.on('show.state', ({ showPublicId, status }) => {
      this.loadedShow = status === 'stopped' ? null : showPublicId;
      this.emitFeedback();
    });
    this.eventEmitter.on('virtualConsole.state.request', () => {
      this.emitState();
      this.emitTapTempo();
    });
    this.eventEmitter.on('function.state', ({ running }) => {
      // Only a running → stopped change ends ownership: a state sent while a start is still pending
      // (starts load the function first) must not orphan it, or its starter could never stop it.
      const stopped = [...this.running].filter(functionPublicId => !running.includes(functionPublicId));
      this.running = new Set(running);
      for (const functionPublicId of stopped) {
        this.startedBy.delete(functionPublicId);
        this.audioStarted.delete(functionPublicId);
      }
      this.emitState();
    });
  }

  public onModuleDestroy(): void {
    this.fades.clear();
    this.stopFadeTimer();
    clearTimeout(this.tapHold?.timer);
  }

  public async reload(projectPublicId: string | null): Promise<void> {
    const project = projectPublicId ? await this.projects.findOneByPublicIdWithFixtures(projectPublicId) : undefined;
    const controls = new Map(
      (project?.virtualConsole?.pages ?? []).flatMap(page => flattenPlayable(page.controls)).map(c => [c.id, c]),
    );
    const sameProject = project?.publicId === this.projectPublicId;
    for (const [controlId, previous] of this.controls) {
      const next = sameProject ? controls.get(controlId) : undefined;
      if (!next) {
        this.release(previous);
      } else if (this.audio.has(controlId) && !sameAudioBars(previous, next)) {
        // Changed bars: stop what the old ones drive, keep the control enabled.
        this.releaseAudio(previous);
        this.audio.set(controlId, emptyAudioState());
        this.armBeat(next);
      } else {
        this.releaseChangedBinding(previous, next);
      }
    }
    this.projectPublicId = project?.publicId ?? null;
    this.controls = controls;
    this.soloButtons = new Map((project?.virtualConsole?.pages ?? []).flatMap(page => soloGroups(page.controls)));
    this.submasters = new Map(
      (project?.virtualConsole?.pages ?? []).flatMap(page => [...submasterScopes(page.controls)]),
    );
    this.fixtures = boundFixtures(project?.projectFixtures);
    if (!sameProject) {
      this.output = new VirtualConsoleOutput();
      this.setFadeTime(0);
    }
    // Without a tap control nothing could clear the tempo any more.
    if (!sameProject || ![...controls.values()].some(({ type }) => type === 'globalTap')) {
      this.clearTapTempo();
    }
    this.output.setIntensityChannels(intensityChannelsOf(project?.projectFixtures ?? []));
    // Without a blackout button nothing could bring the light back any more.
    this.blackout &&= sameProject && [...controls.values()].some(isBlackout);
    this.openNewMasters();
    this.applyMasters();
    this.applyInitialLevels();
    this.emitState();
  }

  /** A master starts fully open; one that was there before keeps its position. */
  private openNewMasters(): void {
    for (const control of this.controls.values()) {
      if (control.type === 'masterDimmer' && !this.values.has(control.id)) {
        this.values.set(control.id, sliderMax(control));
      }
    }
  }

  /** Sends out what the master positions change: the whole output, running functions and the console's own channels. */
  private applyMasters(): void {
    const grandMaster = this.blackout ? 0 : grandMasterLevel(this.controls.values(), this.values);
    if (grandMaster !== this.grandMaster) {
      this.grandMaster = grandMaster;
      this.eventEmitter.emit('dmx.grandMaster', { level: grandMaster });
    }
    const levels = controlLevels(this.submasters, this.values);
    const sourceLevels = Object.fromEntries(levels);
    const serialized = JSON.stringify(sourceLevels);
    if (serialized !== this.lastSourceLevels) {
      this.lastSourceLevels = serialized;
      this.eventEmitter.emit('function.sourceLevels', { levels: sourceLevels });
      this.emitDmx(this.output.setLevels(levels));
    }
  }

  /** What a button no longer binds could not be switched off with it any more. */
  private releaseChangedBinding(previous: VirtualConsoleControl, next: VirtualConsoleControl): void {
    // Its functions only start once it is off: saving must not switch it off.
    if (next.type === 'audioTriggers') return;
    const kept = next.functionPublicIds ?? [];
    this.stopFunctions(this.functionsStartedBy(previous).filter(id => !kept.includes(id)));
    // Without its channels the control could never switch them off again.
    const losesChannels = !!previous.channelBindings?.length && !next.channelBindings?.length;
    if ((kept.length > 0 || losesChannels || isBlackout(next)) && this.values.has(previous.id)) {
      this.release(previous);
    }
  }

  /** Sliders whose lowest position still outputs light (lowerLimit > 0) must write it, not leave the channel at 0. */
  private applyInitialLevels(): void {
    for (const control of this.controls.values()) {
      const min = sliderMin(control);
      if (control.type === 'slider' && !this.values.has(control.id) && controlToDmxValue(control, min) > 0) {
        this.values.set(control.id, min);
        this.writeDmx(control, min);
      }
    }
  }

  private applyInput(controlId: string, value: number): void {
    const control = this.controls.get(controlId);
    if (!control || !Number.isFinite(value)) {
      return;
    }
    if (control.type === 'audioTriggers') {
      this.applyAudioInput(control, value);
    } else if (control.type === 'globalTap') {
      this.applyTapInput(control, value);
    } else if (control.type === 'show') {
      this.applyShowInput(control, value);
    } else if (control.type === 'globalFade') {
      const position = clamp(Math.round(value), 0, VIRTUAL_CONSOLE_FADE_POSITION_MAX);
      this.setValue(control, position);
      this.setFadeTime(globalFadeMs(position, control.fadeMaxMs));
    } else if (control.type === 'masterDimmer') {
      this.setValue(control, clamp(Math.round(value), sliderMin(control), sliderMax(control)));
      this.applyMasters();
    } else if (control.type === 'slider') {
      this.setValue(control, clamp(value, sliderMin(control), sliderMax(control)));
    } else {
      this.pressButton(control, value > 0);
    }
  }

  private pressButton(control: VirtualConsoleControl, pressed: boolean): void {
    if (control.buttonMode === 'stopAll') {
      this.applyStopAllButton(control, pressed);
      return;
    }
    if (isBlackout(control)) {
      if (pressed) this.toggleBlackout();
      return;
    }
    const switchesOn = pressed && (control.buttonMode !== 'toggle' || this.ledState(control) === 'off');
    if (control.functionPublicIds?.length) {
      this.applyFunctionButton(control, control.functionPublicIds, pressed);
    } else {
      this.applyButton(control, pressed);
    }
    // Last, so function playback keeps the old output until the new function has loaded.
    if (switchesOn) this.switchOffOthers(control);
  }

  private toggleBlackout(): void {
    this.blackout = !this.blackout;
    this.applyMasters();
    this.emitState();
  }

  private applyStopAllButton(control: VirtualConsoleControl, pressed: boolean): void {
    if (pressed) this.stopAllBut(control);
    // With functions it shows whether they run.
    if (!control.functionPublicIds?.length) this.setValue(control, pressed ? DMX_MAX : 0);
  }

  /** Its functions start first, so function playback keeps the old output until they have loaded. */
  private stopAllBut(control: VirtualConsoleControl): void {
    const kept = control.functionPublicIds ?? [];
    this.claimFunctions(control, kept);
    this.eventEmitter.emit('show.abort', { takeOver: kept, sourceId: control.id });
    this.switchOffOtherControls(control);
    this.eventEmitter.emit('function.stopAll', { except: kept });
  }

  /** Starts what does not run yet; one audio started restarts, as without its beats it would never step again. */
  private claimFunctions(control: VirtualConsoleControl, functionPublicIds: string[]): void {
    const runsOn = (id: string) => this.running.has(id) && !this.audioStarted.has(id);
    for (const functionPublicId of functionPublicIds.filter(runsOn)) this.takeOver(functionPublicId, control);
    this.startFunctions(
      control,
      functionPublicIds.filter(id => !runsOn(id)),
    );
  }

  private switchOffOtherControls(control: VirtualConsoleControl): void {
    for (const other of this.controls.values()) {
      if (this.audio.has(other.id)) this.disableAudio(other);
      if (other.type === 'button' && other.id !== control.id) this.switchOffChannels(other);
    }
    // A start cancelled while loading never reports running → stopped, which would end the ownership.
    for (const [functionPublicId, controlId] of this.startedBy) {
      if (controlId !== control.id) this.startedBy.delete(functionPublicId);
    }
  }

  private takeOver(functionPublicId: string, control: VirtualConsoleControl): void {
    if (this.startedBy.get(functionPublicId) === control.id) return;
    this.startedBy.set(functionPublicId, control.id);
    this.eventEmitter.emit('function.source', { functionPublicId, sourceId: control.id });
  }

  private switchOffOthers(control: VirtualConsoleControl): void {
    for (const other of this.soloButtons.get(control.id) ?? []) {
      if (other.id === control.id) continue;
      this.handOverFunctions(other, control);
      this.switchOffChannels(other);
    }
  }

  /** Stops what `from` runs, except functions `to` uses as well: those carry on as functions of `to`. */
  private handOverFunctions(from: VirtualConsoleControl, to: VirtualConsoleControl): void {
    const kept = to.functionPublicIds ?? [];
    const stopping = this.functionsToSwitchOff(from).filter(id => !kept.includes(id));
    for (const functionPublicId of this.functionsStartedBy(from).filter(id => kept.includes(id))) {
      this.takeOver(functionPublicId, to);
    }
    this.stopFunctions(stopping);
  }

  private switchOffChannels(control: VirtualConsoleControl): void {
    if ((this.values.get(control.id) ?? 0) <= 0) return;
    if (this.fadesLight(control)) {
      this.fadeButton(control, 0);
    } else {
      this.setValue(control, 0);
    }
  }

  private releaseFlashButtons(controlIds: string[]): void {
    for (const controlId of controlIds) {
      const control = this.controls.get(controlId);
      const releasesOnDisconnect =
        (control?.type === 'button' && control.buttonMode !== 'toggle') ||
        control?.type === 'audioTriggers' ||
        control?.type === 'globalTap' ||
        control?.type === 'show';
      if (releasesOnDisconnect) {
        this.applyInput(controlId, 0);
      }
    }
  }

  private applyButton(control: VirtualConsoleControl, pressed: boolean): void {
    const upper = control.upperLimit ?? DMX_MAX;
    if (this.fadesLight(control)) {
      this.fadeButton(control, pressed ? upper : 0);
    } else if (control.buttonMode !== 'toggle') {
      this.setValue(control, pressed ? upper : 0);
    } else if (pressed) {
      this.setValue(control, (this.values.get(control.id) ?? 0) > 0 ? 0 : upper);
    }
  }

  private applyMidiInput(entryPublicId: string, value: number, deviceSerial: string | null): void {
    const bound = [...this.controls.values()].filter(
      control =>
        control.midiEntryPublicId === entryPublicId && listensToDevice(control.midiDeviceSerials, deviceSerial),
    );
    // Blackout buttons share one state: a second one on the same pad would switch it straight back.
    const blackout = bound.find(isBlackout);
    for (const control of bound.filter(candidate => !isBlackout(candidate) || candidate === blackout)) {
      const ratio = clamp(value, 0, MIDI_MAX) / MIDI_MAX;
      const min = sliderMin(control);
      this.applyInput(control.id, isFader(control) ? Math.round(min + ratio * (sliderMax(control) - min)) : value);
    }
  }

  /** A fade still running finishes through the fader too, or its next tick would bring the light back after an Off. */
  private fadesLight(control: VirtualConsoleControl): boolean {
    const flashesChannels = control.buttonMode !== 'toggle' && (control.channelBindings?.length ?? 0) > 0;
    return flashesChannels && (this.fadeMs > 0 || this.fades.has(control.id));
  }

  private setFadeTime(ms: number): void {
    if (ms === this.fadeMs) {
      return;
    }
    this.fadeMs = ms;
    this.eventEmitter.emit('function.fadeTime', { ms });
  }

  /** The button shows its target at once; its light follows, from wherever a fade still running left it. */
  private fadeButton(control: VirtualConsoleControl, to: number): void {
    const now = Date.now();
    const running = this.fades.get(control.id);
    // A repeated press (a second client, a doubled Note-On) must not restart the fade.
    if (running?.to === to) {
      return;
    }
    const from = running ? fadeLevel(running, now) : controlToDmxValue(control, this.values.get(control.id) ?? 0);
    this.values.set(control.id, to);
    this.emitState();
    this.fades.set(control.id, { from, to, at: now, ms: this.fadeMs });
    this.fadeTimer ??= setInterval(() => {
      this.tickFades();
    }, FADE_TICK_MS);
    this.tickFades();
  }

  private tickFades(): void {
    const now = Date.now();
    const updates: ManualDmxValue[] = [];
    for (const [controlId, fade] of this.fades) {
      const control = this.controls.get(controlId);
      const level = fadeLevel(fade, now);
      if (control) {
        updates.push(...this.output.applyLevel(controlId, control.channelBindings ?? [], level, this.fixtures));
      }
      if (!control || now >= fade.at + fade.ms) {
        this.fades.delete(controlId);
      }
    }
    this.emitDmx(updates);
    if (this.fades.size === 0) {
      this.stopFadeTimer();
    }
  }

  private stopFadeTimer(): void {
    clearInterval(this.fadeTimer);
    this.fadeTimer = undefined;
  }

  private applyFunctionButton(control: VirtualConsoleControl, functionPublicIds: string[], pressed: boolean): void {
    if (control.buttonMode === 'toggle') {
      if (pressed) this.toggleFunctions(control, functionPublicIds);
    } else if (pressed) {
      this.startFunctions(control, functionPublicIds);
    } else {
      // Not what another button took over or something else restarted meanwhile.
      this.stopFunctions(this.functionsStartedBy(control));
    }
  }

  /** On starts only what does not run yet; off leaves alone what something else started, unless that is all of it. */
  private toggleFunctions(control: VirtualConsoleControl, functionPublicIds: string[]): void {
    if (this.functionsState(control, functionPublicIds) === 'off') {
      this.startFunctions(
        control,
        functionPublicIds.filter(functionPublicId => !this.running.has(functionPublicId)),
      );
      return;
    }
    this.stopFunctions(this.functionsToSwitchOff(control));
  }

  /** What the button started, or all its functions when they all run but something else started them. */
  private functionsToSwitchOff(control: VirtualConsoleControl): string[] {
    const own = this.functionsStartedBy(control);
    const functionPublicIds = control.functionPublicIds ?? [];
    if (own.length > 0 || functionPublicIds.length === 0) return own;
    return this.functionsState(control, functionPublicIds) === 'monitor' ? functionPublicIds : [];
  }

  private startFunctions(control: VirtualConsoleControl, functionPublicIds: string[]): void {
    for (const functionPublicId of functionPublicIds) {
      this.startedBy.set(functionPublicId, control.id);
      // The button replaces any audio-started runner: releasing the audio hold must not stop the button's run.
      this.audioStarted.delete(functionPublicId);
      this.eventEmitter.emit('function.start', { functionPublicId, sourceId: control.id });
    }
  }

  private stopFunctions(functionPublicIds: string[]): void {
    for (const functionPublicId of functionPublicIds) {
      // A start cancelled while loading never reports running → stopped, which would end the ownership.
      this.startedBy.delete(functionPublicId);
      this.eventEmitter.emit('function.stop', { functionPublicId });
    }
  }

  /** Includes functions whose start is still loading. */
  private functionsStartedBy(control: VirtualConsoleControl): string[] {
    return (control.functionPublicIds ?? []).filter(id => this.startedBy.get(id) === control.id);
  }

  private applyAudioInput(control: VirtualConsoleControl, value: number): void {
    const wasPressed = (this.audioInputs.get(control.id) ?? 0) > 0;
    this.audioInputs.set(control.id, value);
    if (value > 0 && !wasPressed) this.toggleAudio(control);
  }

  private applyTapInput(control: VirtualConsoleControl, value: number): void {
    const wasPressed = (this.audioInputs.get(control.id) ?? 0) > 0;
    this.audioInputs.set(control.id, value);
    this.setValue(control, value > 0 ? DMX_MAX : 0);
    if (value <= 0) this.cancelTapHold(control.id);
    if (value <= 0 || wasPressed) return;
    this.startTapHold(control.id);
    // The first tap after a pause measures no gap: it only sets the beat of the held tempo again.
    const measuredGapMs = this.measureTap(Date.now());
    this.heldGapMs = measuredGapMs ?? this.heldGapMs;
    const gapMs = this.heldGapMs;
    const timing = stepTiming(control.tapTiming, gapMs);
    this.eventEmitter.emit('function.tap', {
      ...(gapMs === undefined ? {} : { gapMs }),
      ...(gapMs !== undefined && measuredGapMs === undefined ? { held: true } : {}),
      ...(timing ? { timing } : {}),
    });
    this.updateTapBpm();
  }

  private measureTap(now: number): number | undefined {
    const gapMs = now - this.lastTapAt;
    if (gapMs >= 0 && gapMs < MIN_TAP_GAP_MS) return undefined;
    this.lastTapAt = now;
    return this.tapTempo.push(now);
  }

  private startTapHold(controlId: string): void {
    clearTimeout(this.tapHold?.timer);
    const timer = setTimeout(() => {
      this.clearTapTempo();
    }, TAP_CLEAR_HOLD_MS);
    this.tapHold = { controlId, timer };
  }

  private cancelTapHold(controlId: string): void {
    if (this.tapHold?.controlId !== controlId) return;
    clearTimeout(this.tapHold.timer);
    this.tapHold = undefined;
  }

  private clearTapTempo(): void {
    this.tapTempo = new BeatTempo();
    this.heldGapMs = undefined;
    this.eventEmitter.emit('function.tapCleared');
    this.updateTapBpm();
  }

  private updateTapBpm(): void {
    const bpm = this.heldGapMs === undefined ? null : Math.round(MS_PER_MINUTE / this.heldGapMs);
    if (bpm === this.tapBpm) return;
    this.tapBpm = bpm;
    this.emitTapTempo();
  }

  private emitTapTempo(): void {
    this.eventEmitter.emit('virtualConsole.tapTempo', { bpm: this.tapBpm });
  }

  private applyShowInput(control: VirtualConsoleControl, value: number): void {
    const wasPressed = (this.audioInputs.get(control.id) ?? 0) > 0;
    this.audioInputs.set(control.id, value);
    if (value <= 0 || wasPressed || !control.showPublicId) return;
    if (this.loadedShow === control.showPublicId) {
      this.eventEmitter.emit('show.stop');
    } else {
      this.eventEmitter.emit('show.play', { showPublicId: control.showPublicId });
    }
  }

  private toggleAudio(control: VirtualConsoleControl): void {
    // A show keeps its clips, and nothing mixes into it.
    const changesFunctions = this.loadedShow === null;
    if (this.audio.has(control.id)) {
      // First, so function playback keeps the old output until they have loaded.
      if (changesFunctions) this.startEndFunctions(control);
      this.disableAudio(control);
      return;
    }
    if (changesFunctions && control.stopRunningFunctions) this.stopRunningFunctions();
    this.audio.set(control.id, emptyAudioState());
    this.armBeat(control);
    this.setValue(control, DMX_MAX);
  }

  /** Other audio triggers go off too: without their functions they would stay on but dark. */
  private stopRunningFunctions(): void {
    for (const other of this.controls.values()) {
      if (this.audio.has(other.id)) this.disableAudio(other);
    }
    // A start cancelled while loading never reports running → stopped, which would end the ownership.
    this.startedBy.clear();
    this.eventEmitter.emit('function.stopAll', { except: [] });
  }

  /** Started without an owner, like a show's end functions; one audio started restarts, as its beats end now. */
  private startEndFunctions(control: VirtualConsoleControl): void {
    for (const functionPublicId of control.functionPublicIds ?? []) {
      if (this.running.has(functionPublicId) && !this.audioStarted.has(functionPublicId)) continue;
      this.audioStarted.delete(functionPublicId);
      this.eventEmitter.emit('function.start', { functionPublicId });
    }
  }

  private disableAudio(control: VirtualConsoleControl): void {
    this.releaseAudio(control);
    this.setValue(control, 0);
  }

  /** A function already running is left alone: the hold starts only an idle one, and free runners ignore steps. */
  private armBeat(control: VirtualConsoleControl): void {
    const functionPublicId = control.beatBar?.functionPublicId;
    if (functionPublicId) this.holdBarFunction(beatKey(control), functionPublicId, true);
  }

  private applyBeat(level: number): void {
    // One step per beat, however many controls share the function; the first control's timing wins.
    const stepped = new Map<string, StepTiming | undefined>();
    for (const [controlId, state] of this.audio) {
      const beatBar = this.controls.get(controlId)?.beatBar;
      if (level * PERCENT < (beatBar?.minThreshold ?? VIRTUAL_CONSOLE_BEAT_DEFAULT_THRESHOLD)) continue;
      state.beat = 1;
      state.lastBeatAt = Date.now();
      state.gapMs = state.tempo.push(state.lastBeatAt);
      const timing = stepTiming(beatBar?.timing, state.gapMs);
      if (beatBar?.functionPublicId && !stepped.has(beatBar.functionPublicId)) {
        stepped.set(beatBar.functionPublicId, timing);
      }
    }
    for (const [functionPublicId, timing] of stepped) {
      this.eventEmitter.emit('function.step', { functionPublicId, ...(timing ? { timing } : {}) });
    }
  }

  private applySpectrum(frame: SpectrumFrame): void {
    const now = Date.now();
    const elapsed = Math.min(now - this.lastSpectrumAt, MAX_SPECTRUM_GAP_MS);
    this.lastSpectrumAt = now;
    if (this.audio.size === 0) return;

    const updates: ManualDmxValue[] = [];
    const levels: Record<string, number[]> = {};
    const bpm: Record<string, number> = {};
    for (const [controlId, state] of this.audio) {
      const control = this.controls.get(controlId);
      if (!control) continue;
      state.levels = barLevels(control, frame).map((level, bar) => smoothLevel(state.levels[bar] ?? 0, level, elapsed));
      (control.audioBars ?? []).forEach((bar, index) => {
        updates.push(...this.applyBar(control, bar, index, state));
      });
      state.beat = smoothLevel(state.beat, 0, elapsed);
      levels[controlId] = [...state.levels, state.beat].map(roundLevel);
      const known = knownBpm(state, now);
      if (known !== undefined) bpm[controlId] = known;
    }
    this.emitDmx(updates);
    this.emitAudioLevels(levels, bpm);
  }

  // Rounded and deduplicated: during silence nothing changes, so nothing is broadcast.
  private emitAudioLevels(levels: Record<string, number[]>, bpm: Record<string, number>): void {
    const serialized = JSON.stringify([levels, bpm]);
    if (serialized === this.lastLevels || Object.keys(levels).length === 0) return;
    this.lastLevels = serialized;
    this.eventEmitter.emit('virtualConsole.audioLevels', { levels, bpm });
  }

  private applyBar(control: VirtualConsoleControl, bar: VirtualConsoleAudioBar, index: number, state: AudioState) {
    if (bar.mode === 'channels') return this.applyChannelBar(control, bar, index, state);
    if (bar.mode === 'function' && bar.functionPublicId) {
      this.applyFunctionBar(`${control.id}:${index}`, bar, bar.functionPublicId, index, state);
    }
    return [];
  }

  private applyChannelBar(
    control: VirtualConsoleControl,
    bar: VirtualConsoleAudioBar,
    index: number,
    state: AudioState,
  ) {
    const dmx = thresholdDmx(state.levels[index] ?? 0, bar);
    if (dmx === (state.dmx[index] ?? 0)) return [];
    state.dmx[index] = dmx;
    return this.output.applyLevel(`${control.id}:${index}`, bar.channelBindings ?? [], dmx, this.fixtures, control.id);
  }

  private applyFunctionBar(
    key: string,
    bar: VirtualConsoleAudioBar,
    functionPublicId: string,
    index: number,
    state: AudioState,
  ): void {
    const wasActive = state.active[index] ?? false;
    const active = nextFunctionState(state.levels[index] ?? 0, bar, wasActive);
    if (active === wasActive) return;
    state.active[index] = active;
    this.holdBarFunction(key, functionPublicId, active);
  }

  /**
   * A new holder starts the function unless it already runs (stepped while a beat bar holds it), the last one to let
   * go stops it. Holders may outlive a function stopped elsewhere, so their count says nothing about whether it runs.
   */
  private holdBarFunction(key: string, functionPublicId: string, held: boolean): void {
    const holders = this.audioHolders.get(functionPublicId) ?? new Set<string>();
    if (held) holders.add(key);
    else holders.delete(key);
    this.audioHolders.set(functionPublicId, holders);
    if (held && !this.running.has(functionPublicId) && !this.audioStarted.has(functionPublicId)) {
      this.audioStarted.add(functionPublicId);
      const stepped = [...holders].some(holder => holder.endsWith(BEAT_KEY_SUFFIX));
      const sourceId = key.slice(0, key.lastIndexOf(':'));
      this.eventEmitter.emit('function.start', { functionPublicId, sourceId, ...(stepped ? { stepped } : {}) });
    } else if (holders.size === 0 && this.audioStarted.delete(functionPublicId)) {
      this.eventEmitter.emit('function.stop', { functionPublicId });
    }
  }

  private releaseAudio(control: VirtualConsoleControl): void {
    const state = this.audio.get(control.id);
    if (!state) return;
    this.audio.delete(control.id);
    const beatFunction = control.beatBar?.functionPublicId;
    if (beatFunction) this.holdBarFunction(beatKey(control), beatFunction, false);
    const updates = (control.audioBars ?? []).flatMap((bar, index) => {
      if (bar.functionPublicId && state.active[index]) {
        this.holdBarFunction(`${control.id}:${index}`, bar.functionPublicId, false);
      }
      return (state.dmx[index] ?? 0) > 0
        ? this.output.applyLevel(`${control.id}:${index}`, bar.channelBindings ?? [], 0, this.fixtures)
        : [];
    });
    this.emitDmx(updates);
  }

  private setValue(control: VirtualConsoleControl, value: number): void {
    this.values.set(control.id, value);
    this.writeDmx(control, value);
    this.emitState();
  }

  private release(control: VirtualConsoleControl): void {
    this.releaseAudio(control);
    // A release that arrives while the control is unloaded is dropped: forget the press, or the next one is swallowed.
    this.audioInputs.delete(control.id);
    this.cancelTapHold(control.id);
    this.stopFunctions(this.functionsStartedBy(control));
    if (this.releaseFade(control) || controlToDmxValue(control, this.values.get(control.id) ?? 0) > 0) {
      // As DMX, so a percentage slider goes dark instead of back to its lowerLimit.
      this.writeDmx({ ...control, valueType: 'dmx' }, 0);
    }
    this.values.delete(control.id);
  }

  /** Whether the control's light was still fading; a removed fade control turns the fade time Off. */
  private releaseFade(control: VirtualConsoleControl): boolean {
    if (control.type === 'globalFade') {
      this.setFadeTime(0);
    }
    return this.fades.delete(control.id);
  }

  private writeDmx(control: VirtualConsoleControl, value: number): void {
    this.emitDmx(this.output.apply(control, value, this.fixtures));
  }

  private emitDmx(updates: ManualDmxValue[]): void {
    if (updates.length > 0) {
      this.eventEmitter.emit('dmx.manualValues', updates);
    }
  }

  private emitState(): void {
    this.eventEmitter.emit('virtualConsole.state', {
      values: { ...Object.fromEntries(this.values), ...this.derivedButtonValues() },
    });
    this.emitFeedback();
  }

  /**
   * Function and blackout buttons that are on. Clients cannot tell that from the running functions, only this service
   * knows who started them.
   */
  private derivedButtonValues(): Record<string, number> {
    return Object.fromEntries(
      [...this.controls.values()]
        .filter(control => control.type === 'button' && (!!control.functionPublicIds?.length || isBlackout(control)))
        .filter(control => this.ledState(control) !== 'off')
        .map(control => [control.id, DMX_MAX]),
    );
  }

  private emitFeedback(): void {
    const entries: VirtualConsoleFeedback[] = [];
    for (const control of this.controls.values()) {
      if (control.midiEntryPublicId) {
        entries.push({
          entryPublicId: control.midiEntryPublicId,
          state: this.ledState(control),
          feedback: control.feedback ?? null,
          deviceSerials: control.midiDeviceSerials,
        });
      }
    }
    this.eventEmitter.emit('virtualConsole.feedback', { entries });
  }

  private ledState(control: VirtualConsoleControl): VirtualConsoleLedState {
    if (control.type === 'show') {
      return control.showPublicId && this.loadedShow === control.showPublicId ? 'on' : 'off';
    }
    if (isBlackout(control)) {
      return this.blackout ? 'on' : 'off';
    }
    if (control.type === 'button' && control.functionPublicIds?.length) {
      return this.functionsState(control, control.functionPublicIds);
    }
    return (this.values.get(control.id) ?? 0) > 0 ? 'on' : 'off';
  }

  private functionsState(control: VirtualConsoleControl, functionPublicIds: string[]): VirtualConsoleLedState {
    if (this.functionsStartedBy(control).some(functionPublicId => this.running.has(functionPublicId))) {
      return 'on';
    }
    return functionPublicIds.every(functionPublicId => this.running.has(functionPublicId)) ? 'monitor' : 'off';
  }
}

const emptyAudioState = (): AudioState => ({
  levels: [],
  dmx: [],
  active: [],
  beat: 0,
  tempo: new BeatTempo(),
  lastBeatAt: 0,
});

function knownBpm({ gapMs, lastBeatAt }: AudioState, now: number): number | undefined {
  return gapMs !== undefined && now - lastBeatAt <= BPM_TIMEOUT_MS ? Math.round(MS_PER_MINUTE / gapMs) : undefined;
}

/** Step timing in ms from percentages of the beat gap; none until a gap is known, so the sequence's own applies. */
function stepTiming(timing: VirtualConsoleBeatTiming | undefined, gapMs: number | undefined): StepTiming | undefined {
  if (!timing || gapMs === undefined) return undefined;
  const part = (percent: number) => Math.round((gapMs * percent) / PERCENT);
  return { fadeIn: part(timing.fadeIn), hold: part(timing.hold), fadeOut: part(timing.fadeOut) };
}
const BEAT_KEY_SUFFIX = ':beat';
const beatKey = (control: VirtualConsoleControl) => `${control.id}${BEAT_KEY_SUFFIX}`;
const roundLevel = (level: number) => Math.round(level * 1000) / 1000;

function sameAudioBars(previous: VirtualConsoleControl, next: VirtualConsoleControl): boolean {
  // Beat timing is read on every beat, so changing it must not re-arm the function or drop the measured tempo.
  const bars = ({ bandCount, audioBars, beatBar }: VirtualConsoleControl) =>
    JSON.stringify([bandCount, audioBars, beatBar && { ...beatBar, timing: undefined }]);
  return bars(previous) === bars(next);
}

function flattenPlayable(controls: readonly VirtualConsoleControl[]): VirtualConsoleControl[] {
  return controls.flatMap(control => [
    ...(control.type === 'frame' ? [] : [control]),
    ...flattenPlayable(control.children ?? []),
  ]);
}

/** Each button inside a solo frame with all buttons of its nearest solo frame. */
function soloGroups(
  controls: readonly VirtualConsoleControl[],
  group?: VirtualConsoleControl[],
): [string, VirtualConsoleControl[]][] {
  return controls.flatMap(control => {
    if (control.type === 'button' && group) {
      group.push(control);
      return [[control.id, group]];
    }
    return soloGroups(control.children ?? [], control.solo ? [] : group);
  });
}

function boundFixtures(fixtures: LoadedProject['projectFixtures'] | undefined): VirtualConsoleBoundFixture[] {
  return (fixtures ?? []).flatMap(({ publicId, startAddress, fixtureChannelMode }) =>
    publicId && fixtureChannelMode
      ? [
          {
            publicId,
            startAddress,
            channelMode: {
              fixtureChannelAssignments: fixtureChannelMode.fixtureChannelAssignments.flatMap(assignment =>
                assignment.publicId ? [{ publicId: assignment.publicId, channelNumber: assignment.channelNumber }] : [],
              ),
            },
          },
        ]
      : [],
  );
}

const isBlackout = ({ buttonMode }: VirtualConsoleControl) => buttonMode === 'blackout';
const isFader = ({ type }: VirtualConsoleControl) =>
  type === 'slider' || type === 'globalFade' || type === 'masterDimmer';
const isPercentage = ({ type, valueType }: VirtualConsoleControl) =>
  valueType === 'percentage' || type === 'globalFade' || type === 'masterDimmer';
const sliderMin = (control: VirtualConsoleControl) => (isPercentage(control) ? 0 : (control.lowerLimit ?? 0));
const sliderMax = (control: VirtualConsoleControl) =>
  isPercentage(control) ? PERCENT : (control.upperLimit ?? DMX_MAX);
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
