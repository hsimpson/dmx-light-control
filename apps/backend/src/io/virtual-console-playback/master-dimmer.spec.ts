import type { VirtualConsoleControl } from '@/projects/virtual-console';
import { describe, expect, it } from 'vitest';
import { controlLevels, grandMasterLevel, submasterScopes } from './master-dimmer';

const control = (
  id: string,
  type: VirtualConsoleControl['type'],
  overrides: Partial<VirtualConsoleControl> = {},
): VirtualConsoleControl => ({
  id,
  type,
  x: 0,
  y: 0,
  width: 80,
  height: 80,
  label: id,
  backgroundColor: '#000000',
  ...overrides,
});
const submaster = (id: string) => control(id, 'masterDimmer', { masterMode: 'submaster' });
const frame = (id: string, ...children: VirtualConsoleControl[]) => control(id, 'frame', { children });

describe('submasterScopes', () => {
  it('GIVEN a submaster on a page WHEN scoped THEN it covers the page with all nested frames', () => {
    const page = [
      submaster('sub'),
      control('slider', 'slider'),
      frame('outer', control('button', 'button'), frame('inner', control('deep', 'slider'))),
    ];

    expect(submasterScopes(page)).toEqual(
      new Map([
        ['slider', ['sub']],
        ['button', ['sub']],
        ['deep', ['sub']],
      ]),
    );
  });

  it('GIVEN a submaster in a frame WHEN scoped THEN controls outside the frame are not covered', () => {
    const page = [frame('frame', control('slider', 'slider'), submaster('sub')), control('other', 'slider')];

    expect(submasterScopes(page)).toEqual(
      new Map([
        ['slider', ['sub']],
        ['other', []],
      ]),
    );
  });
});

describe('controlLevels', () => {
  it('GIVEN nested and neighbouring submasters WHEN combined THEN their levels multiply', () => {
    const nested = [submaster('outer'), frame('frame', submaster('inner'), control('slider', 'slider'))];
    const neighbours = [submaster('outer'), submaster('inner'), control('slider', 'slider')];
    const values = new Map([
      ['outer', 50],
      ['inner', 50],
    ]);

    expect(controlLevels(submasterScopes(nested), values).get('slider')).toBe(0.25);
    expect(controlLevels(submasterScopes(neighbours), values).get('slider')).toBe(0.25);
  });

  it('GIVEN a submaster without a position WHEN combined THEN it counts as fully open', () => {
    const scopes = submasterScopes([submaster('sub'), control('slider', 'slider')]);

    expect(controlLevels(scopes, new Map())).toEqual(new Map([['slider', 1]]));
  });
});

describe('grandMasterLevel', () => {
  it('GIVEN two grandmasters, one without a mode, and a submaster WHEN combined THEN only the grandmasters multiply', () => {
    const controls = [
      control('a', 'masterDimmer', { masterMode: 'grandmaster' }),
      control('b', 'masterDimmer'),
      submaster('sub'),
    ];
    const values = new Map(controls.map(({ id }): [string, number] => [id, 50]));

    expect(grandMasterLevel(controls, values)).toBe(0.25);
  });

  it('GIVEN no grandmaster WHEN combined THEN the output is not scaled', () => {
    expect(grandMasterLevel([control('slider', 'slider')], new Map([['slider', 50]]))).toBe(1);
  });
});
