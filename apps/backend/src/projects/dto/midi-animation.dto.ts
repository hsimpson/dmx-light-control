import { MIDI_ANIMATION_OFF } from '@/projects/midi-animation';
import { Field, InputType, Int, ObjectType } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsString,
  Length,
  Max,
  MaxLength,
  Min,
  NotEquals,
  ValidateBy,
  ValidateNested,
  type ValidationArguments,
} from 'class-validator';

const NAME_MAX_LENGTH = 64;
const FRAME_MS_MIN = 20;
const FRAME_MS_MAX = 10_000;
const MIDI_DATA_MAX = 127;
const BEHAVIOR_MAX = 15;
const COLORS_MAX = 32;
const CONTROLLERS_MAX = 16;
const PAD_GRID_MAX = 64;
const FRAMES_MAX = 10_000;
const FRAME_ROWS_MAX = 256;
const FRAME_ROW_MAX_LENGTH = 1024;

@ObjectType()
export class MidiAnimationColorDto {
  @Field({ description: 'Single character that stands for this LED look in the frames' })
  public key: string;

  @Field(() => Int, { description: 'LED color: Note-On velocity (0-127)' })
  public color: number;

  @Field(() => Int, { description: 'LED behavior: Note-On channel (0-15)' })
  public behavior: number;
}

@ObjectType()
export class MidiAnimationControllerDto {
  @Field({ description: 'Custom name of the project MIDI device that plays this part of the canvas' })
  public name: string;

  @Field(() => Int, { description: 'Canvas column of the controller top-left pad' })
  public x: number;

  @Field(() => Int, { description: 'Canvas row of the controller top-left pad' })
  public y: number;

  @Field(() => [[Int]], {
    nullable: 'items',
    description: 'Note numbers of the pads, rows top to bottom; null is a gap',
  })
  public pads: (number | null)[][];
}

@ObjectType()
export class MidiAnimationDto {
  @Field({ description: 'Unique name of the animation in the project' })
  public name: string;

  @Field(() => Int, { description: 'Duration of each frame in milliseconds' })
  public frameMs: number;

  @Field(() => [MidiAnimationColorDto], { description: 'LED looks the frames refer to by key' })
  @Type(() => MidiAnimationColorDto)
  public colors: MidiAnimationColorDto[];

  @Field(() => [MidiAnimationControllerDto], { description: 'Controllers and their place on the canvas' })
  @Type(() => MidiAnimationControllerDto)
  public controllers: MidiAnimationControllerDto[];

  @Field(() => [[String]], {
    description: 'Frames of the whole canvas: one string per row, one character per pad, "." is off',
  })
  public frames: string[][];
}

@InputType()
export class MidiAnimationColorInput {
  @Field({ description: 'Single character that stands for this LED look in the frames' })
  @IsString()
  @Length(1, 1)
  @NotEquals(MIDI_ANIMATION_OFF)
  public key: string;

  @Field(() => Int, { description: 'LED color: Note-On velocity (0-127)' })
  @IsInt()
  @Min(0)
  @Max(MIDI_DATA_MAX)
  public color: number;

  @Field(() => Int, { description: 'LED behavior: Note-On channel (0-15)' })
  @IsInt()
  @Min(0)
  @Max(BEHAVIOR_MAX)
  public behavior: number;
}

@InputType()
export class MidiAnimationControllerInput {
  @Field({ description: 'Custom name of the project MIDI device that plays this part of the canvas' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(NAME_MAX_LENGTH)
  public name: string;

  @Field(() => Int, { description: 'Canvas column of the controller top-left pad' })
  @IsInt()
  @Min(0)
  public x: number;

  @Field(() => Int, { description: 'Canvas row of the controller top-left pad' })
  @IsInt()
  @Min(0)
  public y: number;

  @Field(() => [[Int]], {
    nullable: 'items',
    description: 'Note numbers of the pads, rows top to bottom; null is a gap',
  })
  @IsPadGrid()
  public pads: (number | null)[][];
}

@InputType()
export class MidiAnimationInput {
  @Field({ description: 'Unique name of the animation in the project' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(NAME_MAX_LENGTH)
  public name: string;

  @Field(() => Int, { description: 'Duration of each frame in milliseconds' })
  @IsInt()
  @Min(FRAME_MS_MIN)
  @Max(FRAME_MS_MAX)
  public frameMs: number;

  @Field(() => [MidiAnimationColorInput], { description: 'LED looks the frames refer to by key' })
  @ArrayMaxSize(COLORS_MAX)
  @UniqueColorKeys()
  @ValidateNested({ each: true })
  @Type(() => MidiAnimationColorInput)
  public colors: MidiAnimationColorInput[];

  @Field(() => [MidiAnimationControllerInput], { description: 'Controllers and their place on the canvas' })
  @ArrayMaxSize(CONTROLLERS_MAX)
  @ValidateNested({ each: true })
  @Type(() => MidiAnimationControllerInput)
  public controllers: MidiAnimationControllerInput[];

  @Field(() => [[String]], {
    description: 'Frames of the whole canvas: one string per row, one character per pad, "." is off',
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(FRAMES_MAX)
  @FramesUseColorKeys()
  public frames: string[][];
}

function IsPadGrid(): PropertyDecorator {
  return ValidateBy({
    name: 'isPadGrid',
    validator: {
      validate: (pads: unknown) =>
        Array.isArray(pads) &&
        pads.length <= PAD_GRID_MAX &&
        pads.every(row => Array.isArray(row) && row.length <= PAD_GRID_MAX && row.every(isPadNote)),
      defaultMessage: () => `pads must be rows of note numbers (0-${MIDI_DATA_MAX}) or null`,
    },
  });
}

function isPadNote(cell: unknown): boolean {
  return cell === null || (Number.isInteger(cell) && Number(cell) >= 0 && Number(cell) <= MIDI_DATA_MAX);
}

function UniqueColorKeys(): PropertyDecorator {
  return ValidateBy({
    name: 'uniqueColorKeys',
    validator: {
      validate: (colors: unknown) => !Array.isArray(colors) || isUnique(colors.map(color => fieldOf(color, 'key'))),
      defaultMessage: () => 'color keys must be unique',
    },
  });
}

function FramesUseColorKeys(): PropertyDecorator {
  return ValidateBy({
    name: 'framesUseColorKeys',
    validator: {
      validate: (frames: unknown, args?: ValidationArguments) => {
        const colors: unknown = args ? fieldOf(args.object, 'colors') : undefined;
        const keys = new Set([
          MIDI_ANIMATION_OFF,
          ...(Array.isArray(colors) ? colors.map(c => fieldOf(c, 'key')) : []),
        ]);
        return Array.isArray(frames) && frames.every(frame => isFrame(frame, keys));
      },
      defaultMessage: () => 'frames must be lists of rows using only "." and the color keys',
    },
  });
}

function isFrame(frame: unknown, keys: Set<unknown>): boolean {
  return (
    Array.isArray(frame) &&
    frame.length <= FRAME_ROWS_MAX &&
    frame.every(row => typeof row === 'string' && row.length <= FRAME_ROW_MAX_LENGTH && usesOnlyKeys(row, keys))
  );
}

// UTF-16 units on purpose: the renderer reads cells as `row[column]`.
function usesOnlyKeys(row: string, keys: Set<unknown>): boolean {
  for (let index = 0; index < row.length; index++) {
    if (!keys.has(row.charAt(index))) {
      return false;
    }
  }
  return true;
}

/** Animation names must be unique within a project: the I/O tab starts one by name. */
export function UniqueMidiAnimationNames(): PropertyDecorator {
  return ValidateBy({
    name: 'uniqueMidiAnimationNames',
    validator: {
      validate: (animations: unknown) =>
        !Array.isArray(animations) || isUnique(animations.map(animation => fieldOf(animation, 'name'))),
      defaultMessage: () => 'animation names must be unique',
    },
  });
}

function isUnique(values: unknown[]): boolean {
  return new Set(values).size === values.length;
}

function fieldOf(value: unknown, field: string): unknown {
  return typeof value === 'object' && value !== null ? Reflect.get(value, field) : undefined;
}
