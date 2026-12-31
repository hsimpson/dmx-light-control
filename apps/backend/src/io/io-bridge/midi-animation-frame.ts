import { MIDI_ANIMATION_OFF, type MidiAnimation, type MidiAnimationController } from '@/projects/midi-animation';
import type { MidiMessage } from 'midi';

const NOTE_ON = 0x90;

/** An open MIDI output of the active project and the custom name its device carries there. */
export type AnimationPort = { portName: string; customName: string | null | undefined };

export type LedMessage = { portName: string; note: number; message: MidiMessage };

/** Ports taking part in the animation: those whose custom name matches one of its controllers. */
export function animationPorts(animation: MidiAnimation, ports: AnimationPort[]): AnimationPort[] {
  const names = new Set(animation.controllers.map(controller => controller.name));
  return ports.filter(port => typeof port.customName === 'string' && names.has(port.customName));
}

/** One message per pad of every participating port; without a frame every pad is off. */
export function renderMidiAnimationFrame(
  animation: MidiAnimation,
  frame: string[] | undefined,
  ports: AnimationPort[],
): LedMessage[] {
  const colors = new Map(animation.colors.map(color => [color.key, color]));
  return ports.flatMap(port =>
    animation.controllers
      .filter(controller => controller.name === port.customName)
      .flatMap(controller =>
        padsOf(controller).map(({ note, row, column }) => {
          const color = colors.get(frame?.[row]?.[column] ?? MIDI_ANIMATION_OFF);
          const message: MidiMessage = color ? [NOTE_ON | color.behavior, note, color.color] : [NOTE_ON, note, 0];
          return { portName: port.portName, note, message };
        }),
      ),
  );
}

/** Pads with their canvas row and column; gaps are left out. */
function padsOf(controller: MidiAnimationController): { note: number; row: number; column: number }[] {
  return controller.pads.flatMap((pads, padRow) =>
    pads.flatMap((note, padColumn) =>
      note === null ? [] : [{ note, row: controller.y + padRow, column: controller.x + padColumn }],
    ),
  );
}
