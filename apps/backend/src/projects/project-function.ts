import { registerEnumType } from '@nestjs/graphql';

export enum ProjectFunctionType {
  Sequence = 'Sequence',
  RgbMatrix = 'RgbMatrix',
}

registerEnumType(ProjectFunctionType, {
  name: 'ProjectFunctionType',
  description: 'Kind of project function',
});

export enum SequenceDirection {
  Forward = 'forward',
  Backward = 'backward',
}

registerEnumType(SequenceDirection, {
  name: 'SequenceDirection',
  description: 'Order in which a sequence walks its steps',
});

export enum SequenceRunOrder {
  Loop = 'loop',
  SingleShot = 'singleShot',
  PingPong = 'pingPong',
}

registerEnumType(SequenceRunOrder, {
  name: 'SequenceRunOrder',
  description: 'How a sequence repeats after its last step',
});

export type SequenceStepDmxValue = {
  channel: number;
  value: number;
};

export type SequenceStep = {
  fadeIn: number;
  hold: number;
  fadeOut: number;
  dmxValues: SequenceStepDmxValue[];
};

export type SequenceProperties = {
  direction: SequenceDirection;
  runOrder: SequenceRunOrder;
  steps: SequenceStep[];
  fixturePublicIds?: string[];
  /** Fade-out in ms when the function stops: intensity channels fade to 0, the others hold. Absent or 0 stops at once. */
  stopFadeOut?: number;
};

export enum RgbMatrixPatternKind {
  Alternate = 'alternate',
  Gradient = 'gradient',
}

registerEnumType(RgbMatrixPatternKind, {
  name: 'RgbMatrixPatternKind',
  description: 'Colour pattern an RGB matrix plays',
});

export enum AlternateOrientation {
  Horizontal = 'horizontal',
  Vertical = 'vertical',
  Checker = 'checker',
}

registerEnumType(AlternateOrientation, {
  name: 'AlternateOrientation',
  description: 'Whether alternate blocks run along columns, rows or both',
});

export enum AlternateAlign {
  Start = 'start',
  Center = 'center',
}

registerEnumType(AlternateAlign, {
  name: 'AlternateAlign',
  description: 'Whether alternate blocks count from the first cell or mirror from the middle',
});

export enum GradientPreset {
  Rainbow = 'rainbow',
  Sunset = 'sunset',
  Abstract = 'abstract',
  Ocean = 'ocean',
}

registerEnumType(GradientPreset, {
  name: 'GradientPreset',
  description: 'Fixed colour stops a gradient blends through',
});

export enum GradientOrientation {
  Horizontal = 'horizontal',
  Vertical = 'vertical',
  Radial = 'radial',
}

registerEnumType(GradientOrientation, {
  name: 'GradientOrientation',
  description: 'Axis a gradient runs along, or outwards from the centre when radial',
});

export type AlternateSettings = {
  orientation: AlternateOrientation;
  align: AlternateAlign;
  blockSize: number;
  offset: number;
};

export type GradientSettings = {
  preset: GradientPreset;
  size: number;
  orientation: GradientOrientation;
};

export type RgbMatrixProperties = {
  width: number;
  height: number;
  /** Row-major, `width * height` long: a project fixture public ID or null for an empty cell. */
  cells: (string | null)[];
  pattern: RgbMatrixPatternKind;
  alternate: AlternateSettings;
  gradient: GradientSettings;
  /** Two `#rrggbb` colours; the gradient ignores them. */
  colors: [string, string];
  /** Crossfade from the previous step's colours, in ms; a matrix step never fades to dark. */
  fadeIn: number;
  hold: number;
  direction: SequenceDirection;
  runOrder: SequenceRunOrder;
  stopFadeOut?: number;
};

export type ProjectFunctionProperties =
  | { type: ProjectFunctionType.Sequence; sequence: SequenceProperties }
  | { type: ProjectFunctionType.RgbMatrix; rgbMatrix: RgbMatrixProperties };
