import { describe, expect, it } from 'vitest';
import { DmxUniverseService } from './dmx-universe.service';

describe('DmxUniverseService', () => {
  it('starts with a 512-channel snapshot of zeros', () => {
    const universe = new DmxUniverseService();
    const snapshot = universe.snapshot();

    expect(snapshot).toHaveLength(512);
    expect(snapshot.every(value => value === 0)).toBe(true);
    expect(universe.getFrame()[0]).toBe(0);
  });

  it('apply returns only valid entries and updates the frame', () => {
    const universe = new DmxUniverseService();
    const applied = universe.apply([
      { channel: 0, value: 10 },
      { channel: 5, value: 128 },
      { channel: 1, value: 256 },
      { channel: 513, value: 1 },
    ]);

    expect(applied).toEqual([{ channel: 5, value: 128 }]);
    expect(universe.snapshot()[4]).toBe(128);
    expect(universe.getFrame()[5]).toBe(128);
  });

  it('merges layers with highest-takes-precedence and restores the manual level when a layer is cleared', () => {
    const universe = new DmxUniverseService();
    universe.apply([{ channel: 1, value: 40 }]);
    universe.setLayer('fn', [
      { channel: 1, value: 200 },
      { channel: 2, value: 10 },
    ]);
    expect(universe.snapshot()[0]).toBe(200);
    expect(universe.snapshot()[1]).toBe(10);

    const cleared = universe.clearLayer('fn');
    expect(universe.snapshot()[0]).toBe(40);
    expect(universe.snapshot()[1]).toBe(0);
    expect(cleared).toEqual([
      { channel: 1, value: 40 },
      { channel: 2, value: 0 },
    ]);
  });

  describe('LTP channels', () => {
    const DIMMER = 1;
    const SHUTTER = 4;
    const ltpUniverse = (): DmxUniverseService => {
      const universe = new DmxUniverseService();
      universe.setLtpChannels([SHUTTER]);
      return universe;
    };
    const level = (universe: DmxUniverseService, channel: number): number | undefined =>
      universe.snapshot()[channel - 1];

    it('lets a manual value above 0 win over a running function', () => {
      const universe = ltpUniverse();
      universe.setLayer('fn', [{ channel: SHUTTER, value: 200 }]);

      universe.apply([{ channel: SHUTTER, value: 40 }]);

      expect(level(universe, SHUTTER)).toBe(40);
    });

    it('treats a manual 0 as no manual value', () => {
      const universe = ltpUniverse();
      universe.setLayer('fn', [{ channel: SHUTTER, value: 200 }]);
      universe.apply([{ channel: SHUTTER, value: 40 }]);

      const applied = universe.apply([{ channel: SHUTTER, value: 0 }]);

      expect(applied).toEqual([{ channel: SHUTTER, value: 200 }]);
    });

    it('takes the newest started function even when its value is lower', () => {
      const universe = ltpUniverse();
      universe.setLayer('older', [{ channel: SHUTTER, value: 200 }]);

      universe.setLayer('newer', [{ channel: SHUTTER, value: 47 }]);

      expect(level(universe, SHUTTER)).toBe(47);
    });

    it('keeps the start order when an older function writes again', () => {
      const universe = ltpUniverse();
      universe.setLayer('older', [{ channel: SHUTTER, value: 200 }]);
      universe.setLayer('newer', [{ channel: SHUTTER, value: 47 }]);

      universe.setLayer('older', [{ channel: SHUTTER, value: 100 }]);

      expect(level(universe, SHUTTER)).toBe(47);
    });

    it('lets a function moved to the top win', () => {
      const universe = ltpUniverse();
      universe.setLayer('older', [{ channel: SHUTTER, value: 200 }]);
      universe.setLayer('newer', [{ channel: SHUTTER, value: 47 }]);

      const applied = universe.moveLayerToTop('older');

      expect(applied).toEqual([{ channel: SHUTTER, value: 200 }]);
    });

    it('ignores moving the manual layer or a missing layer to the top', () => {
      const universe = ltpUniverse();
      universe.apply([{ channel: SHUTTER, value: 40 }]);

      expect(universe.moveLayerToTop('manual')).toEqual([]);
      expect(universe.moveLayerToTop('missing')).toEqual([]);
    });

    it('GIVEN a running layer WHEN a new layer is put at the bottom and set THEN the running one still wins', () => {
      const universe = ltpUniverse();
      universe.setLayer('clip', [{ channel: SHUTTER, value: 95 }]);

      universe.moveLayerToBottom('base');
      universe.setLayer('base', [{ channel: SHUTTER, value: 47 }]);

      expect(level(universe, SHUTTER)).toBe(95);
      expect(universe.clearLayer('clip')).toEqual([{ channel: SHUTTER, value: 47 }]);
    });

    it('GIVEN the top layer WHEN moved to the bottom THEN the other one shows', () => {
      const universe = ltpUniverse();
      universe.setLayer('older', [{ channel: SHUTTER, value: 200 }]);
      universe.setLayer('newer', [{ channel: SHUTTER, value: 47 }]);

      expect(universe.moveLayerToBottom('newer')).toEqual([{ channel: SHUTTER, value: 200 }]);
    });

    it('GIVEN a manual value WHEN the manual layer is moved to the bottom THEN nothing changes', () => {
      const universe = ltpUniverse();
      universe.apply([{ channel: SHUTTER, value: 40 }]);

      expect(universe.moveLayerToBottom('manual')).toEqual([]);
      expect(level(universe, SHUTTER)).toBe(40);
    });

    it('takes a newer function that sets 0', () => {
      const universe = ltpUniverse();
      universe.setLayer('older', [{ channel: SHUTTER, value: 200 }]);

      universe.setLayer('newer', [{ channel: SHUTTER, value: 0 }]);

      expect(level(universe, SHUTTER)).toBe(0);
    });

    it('holds the value of the top function after it is cleared, while intensity drops', () => {
      const universe = ltpUniverse();
      universe.setLayer('fn', [
        { channel: DIMMER, value: 255 },
        { channel: SHUTTER, value: 47 },
      ]);

      const cleared = universe.clearLayer('fn');

      expect(cleared).toEqual([{ channel: DIMMER, value: 0 }]);
      expect(level(universe, SHUTTER)).toBe(47);
    });

    it('holds nothing from a cleared function that was not on top', () => {
      const universe = ltpUniverse();
      universe.setLayer('older', [{ channel: SHUTTER, value: 200 }]);
      universe.setLayer('newer', [{ channel: SHUTTER, value: 47 }]);
      universe.clearLayer('older');

      universe.clearLayer('newer', false);

      expect(level(universe, SHUTTER)).toBe(0);
    });

    it('forgets a held value once a newer function writes the channel', () => {
      const universe = ltpUniverse();
      universe.setLayer('first', [{ channel: SHUTTER, value: 200 }]);
      universe.clearLayer('first');
      universe.setLayer('second', [{ channel: SHUTTER, value: 47 }]);

      universe.clearLayer('second', false);

      expect(level(universe, SHUTTER)).toBe(0);
    });

    it('falls back to the next newest function when the top one is cleared', () => {
      const universe = ltpUniverse();
      universe.setLayer('older', [{ channel: SHUTTER, value: 200 }]);
      universe.setLayer('newer', [{ channel: SHUTTER, value: 47 }]);

      universe.clearLayer('newer');

      expect(level(universe, SHUTTER)).toBe(200);
    });

    it('holds nothing when cleared without hold', () => {
      const universe = ltpUniverse();
      universe.setLayer('fn', [{ channel: SHUTTER, value: 47 }]);

      universe.clearLayer('fn', false);

      expect(level(universe, SHUTTER)).toBe(0);
    });

    it('shows a manual value over a held one', () => {
      const universe = ltpUniverse();
      universe.setLayer('fn', [{ channel: SHUTTER, value: 47 }]);
      universe.clearLayer('fn');

      universe.apply([{ channel: SHUTTER, value: 100 }]);

      expect(level(universe, SHUTTER)).toBe(100);
    });

    it('shows the held value again after a manual 0', () => {
      const universe = ltpUniverse();
      universe.setLayer('fn', [{ channel: SHUTTER, value: 47 }]);
      universe.clearLayer('fn');
      universe.apply([{ channel: SHUTTER, value: 100 }]);

      universe.apply([{ channel: SHUTTER, value: 0 }]);

      expect(level(universe, SHUTTER)).toBe(47);
    });

    it('shows a resting manual value below a running function but above what the function held', () => {
      const universe = ltpUniverse();
      universe.apply([{ channel: SHUTTER, value: 47, resting: true }]);
      expect(level(universe, SHUTTER)).toBe(47);

      universe.setLayer('fn', [{ channel: SHUTTER, value: 95 }]);
      expect(level(universe, SHUTTER)).toBe(95);

      universe.clearLayer('fn');
      expect(level(universe, SHUTTER)).toBe(47);
    });

    it('lets a manual value win again once it no longer rests', () => {
      const universe = ltpUniverse();
      universe.setLayer('fn', [{ channel: SHUTTER, value: 95 }]);
      universe.apply([{ channel: SHUTTER, value: 47, resting: true }]);

      universe.apply([{ channel: SHUTTER, value: 47 }]);

      expect(level(universe, SHUTTER)).toBe(47);
    });

    it('still merges a resting value on an intensity channel by highest value', () => {
      const universe = ltpUniverse();
      universe.setLayer('fn', [{ channel: DIMMER, value: 20 }]);

      universe.apply([{ channel: DIMMER, value: 40, resting: true }]);

      expect(level(universe, DIMMER)).toBe(40);
    });

    it('keeps intensity and unpatched channels at the highest value', () => {
      const universe = ltpUniverse();
      universe.apply([
        { channel: DIMMER, value: 100 },
        { channel: 9, value: 30 },
      ]);

      universe.setLayer('fn', [
        { channel: DIMMER, value: 50 },
        { channel: 9, value: 10 },
      ]);

      expect(level(universe, DIMMER)).toBe(100);
      expect(level(universe, 9)).toBe(30);
    });

    it('releases held values to 0', () => {
      const universe = ltpUniverse();
      universe.setLayer('fn', [{ channel: SHUTTER, value: 47 }]);
      universe.clearLayer('fn');

      const released = universe.releaseHeld();

      expect(released).toEqual([{ channel: SHUTTER, value: 0 }]);
    });

    it('reports no change when releasing a held value covered by a manual value', () => {
      const universe = ltpUniverse();
      universe.setLayer('fn', [{ channel: SHUTTER, value: 47 }]);
      universe.clearLayer('fn');
      universe.apply([{ channel: SHUTTER, value: 100 }]);

      const released = universe.releaseHeld();

      expect(released).toEqual([]);
    });

    it('merges a channel by highest value again once it is no longer LTP', () => {
      const universe = ltpUniverse();
      universe.setLayer('a', [{ channel: SHUTTER, value: 200 }]);
      universe.setLayer('b', [{ channel: SHUTTER, value: 47 }]);

      const applied = universe.setLtpChannels([]);

      expect(applied).toEqual([{ channel: SHUTTER, value: 200 }]);
    });

    it('drops the held value of a channel that is no longer LTP', () => {
      const universe = ltpUniverse();
      universe.setLayer('fn', [{ channel: SHUTTER, value: 47 }]);
      universe.clearLayer('fn');

      const applied = universe.setLtpChannels([]);

      expect(applied).toEqual([{ channel: SHUTTER, value: 0 }]);
    });

    it('reports the change when a channel becomes LTP', () => {
      const universe = new DmxUniverseService();
      universe.setLayer('older', [{ channel: SHUTTER, value: 200 }]);
      universe.setLayer('newer', [{ channel: SHUTTER, value: 47 }]);

      const applied = universe.setLtpChannels([SHUTTER]);

      expect(applied).toEqual([{ channel: SHUTTER, value: 47 }]);
    });
  });

  describe('master levels', () => {
    const DIMMER = 1;
    const SHUTTER = 4;
    const universeWithPatch = (): DmxUniverseService => {
      const universe = new DmxUniverseService();
      universe.setLtpChannels([SHUTTER]);
      universe.setIntensityChannels([DIMMER]);
      return universe;
    };
    const levels = (universe: DmxUniverseService) => [universe.getFrame()[DIMMER], universe.getFrame()[SHUTTER]];

    it('GIVEN a manual level WHEN the grandmaster moves THEN only the intensity channel follows and comes back', () => {
      const universe = universeWithPatch();
      universe.apply([
        { channel: DIMMER, value: 200 },
        { channel: SHUTTER, value: 200 },
      ]);

      expect(universe.setGrandMaster(0.5)).toEqual([{ channel: DIMMER, value: 100 }]);
      expect(levels(universe)).toEqual([100, 200]);
      expect(universe.setGrandMaster(1)).toEqual([{ channel: DIMMER, value: 200 }]);
    });

    it('GIVEN a dimmed function layer WHEN merged with a manual level THEN the highest scaled value wins', () => {
      const universe = universeWithPatch();
      universe.setLayer('fn', [
        { channel: DIMMER, value: 200 },
        { channel: SHUTTER, value: 47 },
      ]);
      universe.setLayerLevel('fn', 0.5);
      expect(levels(universe)).toEqual([100, 47]);

      universe.apply([{ channel: DIMMER, value: 120 }]);

      expect(levels(universe)).toEqual([120, 47]);
    });

    it('GIVEN a dimmed layer and a grandmaster WHEN merged THEN both multiply', () => {
      const universe = universeWithPatch();
      universe.setLayer('fn', [{ channel: DIMMER, value: 200 }]);
      universe.setLayerLevel('fn', 0.5);
      universe.setGrandMaster(0.5);

      expect(universe.getFrame()[DIMMER]).toBe(50);
    });

    it('GIVEN a layer level WHEN the layer is written later or again after a clear THEN it still applies', () => {
      const universe = universeWithPatch();
      universe.setLayerLevel('fn', 0.5);
      universe.setLayer('fn', [{ channel: DIMMER, value: 200 }]);
      expect(universe.getFrame()[DIMMER]).toBe(100);

      universe.clearLayer('fn');
      universe.setLayer('fn', [{ channel: DIMMER, value: 100 }]);

      expect(universe.getFrame()[DIMMER]).toBe(50);
    });

    it('GIVEN masters WHEN the stage is read for a fade THEN it is what a layer of that level must play', () => {
      const universe = universeWithPatch();
      universe.setLayer('fn', [
        { channel: DIMMER, value: 200 },
        { channel: SHUTTER, value: 47 },
      ]);
      universe.setGrandMaster(0.5);
      expect(universe.stage()[0]).toBe(200);

      universe.setLayerLevel('fn', 0.5);

      expect(universe.stage()[DIMMER - 1]).toBe(100);
      const stage = [
        { channel: DIMMER, value: 100 },
        { channel: SHUTTER, value: 47 },
      ];
      const forLevel = (level: number) => universe.rescale(stage, 1, level).map(({ value }) => value);
      expect(forLevel(0.5)).toEqual([200, 47]);
      expect(forLevel(0.1)).toEqual([255, 47]);
      expect(forLevel(0)).toEqual([100, 47]);
    });
  });
});
