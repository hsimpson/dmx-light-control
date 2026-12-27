import type { VirtualConsoleControl } from '@/projects/virtual-console';

const MASTER_MAX = 100;

const isMaster = ({ type }: VirtualConsoleControl) => type === 'masterDimmer';
const isSubmaster = (control: VirtualConsoleControl) => isMaster(control) && control.masterMode === 'submaster';

/** Each playable control with the submasters around it: those of its own frame or page and of every frame further out. */
export function submasterScopes(
  controls: readonly VirtualConsoleControl[],
  inherited: readonly string[] = [],
): Map<string, string[]> {
  const submasters = [...inherited, ...controls.filter(isSubmaster).map(({ id }) => id)];
  return new Map(
    controls
      .filter(control => !isMaster(control))
      .flatMap((control): [string, string[]][] =>
        control.type === 'frame'
          ? [...submasterScopes(control.children ?? [], submasters)]
          : [[control.id, submasters]],
      ),
  );
}

/** Level of each control, 0 to 1. */
export function controlLevels(
  scopes: ReadonlyMap<string, string[]>,
  positions: ReadonlyMap<string, number>,
): Map<string, number> {
  return new Map([...scopes].map(([controlId, submasters]) => [controlId, combined(submasters, positions)]));
}

export function grandMasterLevel(
  controls: Iterable<VirtualConsoleControl>,
  positions: ReadonlyMap<string, number>,
): number {
  const grandMasters = [...controls].filter(control => isMaster(control) && !isSubmaster(control));
  return combined(
    grandMasters.map(({ id }) => id),
    positions,
  );
}

const combined = (masterIds: readonly string[], positions: ReadonlyMap<string, number>): number =>
  masterIds.reduce((level, id) => level * ((positions.get(id) ?? MASTER_MAX) / MASTER_MAX), 1);
