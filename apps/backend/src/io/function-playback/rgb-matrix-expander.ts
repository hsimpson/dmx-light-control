import { FixtureChannelPreset } from '@/fixtures/channel-presets';
import { RgbMatrixProperties, SequenceProperties, SequenceStepDmxValue } from '@/projects/project-function';
import { Rgb } from '@/projects/rgb-matrix/rgb';
import { rgbMatrixFrames } from '@/projects/rgb-matrix/rgb-matrix-frames';

export type MatrixFixture = {
  publicId: string | null;
  startAddress: number;
  fixtureChannelMode: {
    fixtureChannelAssignments: { channelNumber: number; fixtureChannelDefinition: { preset: string } | null }[];
  } | null;
};

type CellChannels = { rgb: readonly [number, number, number]; dimmers: number[] };

const DIMMER_PRESETS: ReadonlySet<string> = new Set([
  FixtureChannelPreset.IntensityMasterDimmer,
  FixtureChannelPreset.IntensityDimmer,
]);
const DMX_FULL = 255;

function channelsOf(fixture: MatrixFixture): CellChannels | undefined {
  const assignments = fixture.fixtureChannelMode?.fixtureChannelAssignments ?? [];
  const channelOf = (preset: string) => {
    const assignment = assignments.find(entry => entry.fixtureChannelDefinition?.preset === preset);
    return assignment ? fixture.startAddress + assignment.channelNumber - 1 : undefined;
  };
  const red = channelOf(FixtureChannelPreset.IntensityRed);
  const green = channelOf(FixtureChannelPreset.IntensityGreen);
  const blue = channelOf(FixtureChannelPreset.IntensityBlue);
  if (red === undefined || green === undefined || blue === undefined) {
    return undefined;
  }
  const dimmers = assignments
    .filter(entry => DIMMER_PRESETS.has(entry.fixtureChannelDefinition?.preset ?? ''))
    .map(entry => fixture.startAddress + entry.channelNumber - 1);
  return { rgb: [red, green, blue], dimmers };
}

function stepValues(frame: readonly Rgb[], cells: readonly (CellChannels | undefined)[]): SequenceStepDmxValue[] {
  return cells.flatMap((cell, index) => {
    const color = frame[index];
    if (!cell || !color) {
      return [];
    }
    return [
      ...cell.dimmers.map(channel => ({ channel, value: DMX_FULL })),
      ...cell.rgb.map((channel, component) => ({ channel, value: color[component] ?? 0 })),
    ];
  });
}

/**
 * The matrix as plain sequence steps for the current patch: each cell writes its fixture's red, green and blue
 * (and full dimmer). Empty cells, fixtures no longer patched and fixtures without all three colours write nothing.
 */
export function expandRgbMatrix(matrix: RgbMatrixProperties, fixtures: readonly MatrixFixture[]): SequenceProperties {
  const byId = new Map(fixtures.map(fixture => [fixture.publicId, fixture]));
  const cells = matrix.cells.map(publicId => {
    const fixture = publicId ? byId.get(publicId) : undefined;
    return fixture ? channelsOf(fixture) : undefined;
  });
  return {
    direction: matrix.direction,
    runOrder: matrix.runOrder,
    steps: rgbMatrixFrames(matrix).map(frame => ({
      fadeIn: matrix.fadeIn,
      hold: matrix.hold,
      fadeOut: matrix.fadeOut,
      dmxValues: stepValues(frame, cells),
    })),
    ...(matrix.stopFadeOut ? { stopFadeOut: matrix.stopFadeOut } : {}),
  };
}
