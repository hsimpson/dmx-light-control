import {
  AlternateAlign,
  AlternateOrientation,
  GradientOrientation,
  GradientPreset,
  RgbMatrixPatternKind,
  SequenceDirection,
  SequenceRunOrder,
} from '@/projects/project-function';
import {
  RGB_MATRIX_MAX_BLOCK_SIZE,
  RGB_MATRIX_MAX_GRADIENT_SIZE,
  RGB_MATRIX_MAX_OFFSET,
  RGB_MATRIX_MAX_SIDE,
  RGB_MATRIX_MAX_STOP_FADE_OUT_MS,
} from '@/projects/rgb-matrix/rgb-matrix.validation';
import { Field, InputType, Int, ObjectType } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsInt,
  IsOptional,
  Matches,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { GraphQLUUID } from 'graphql-scalars';

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

@ObjectType()
export class AlternateSettingsDto {
  @Field(() => AlternateOrientation, { description: 'Whether blocks run along columns, rows or both' })
  public orientation: AlternateOrientation;

  @Field(() => AlternateAlign, { description: 'Count blocks from the first cell or mirror them from the middle' })
  public align: AlternateAlign;

  @Field(() => Int, { description: 'Cells per block, 1 to 32' })
  public blockSize: number;

  @Field(() => Int, { description: 'Cells the blocks are shifted by, 0 to 31' })
  public offset: number;
}

@InputType()
export class AlternateSettingsInput {
  @Field(() => AlternateOrientation, { description: 'Whether blocks run along columns, rows or both' })
  @IsEnum(AlternateOrientation)
  public orientation: AlternateOrientation;

  @Field(() => AlternateAlign, { description: 'Count blocks from the first cell or mirror them from the middle' })
  @IsEnum(AlternateAlign)
  public align: AlternateAlign;

  @Field(() => Int, { description: 'Cells per block, 1 to 32' })
  @IsInt()
  @Min(1)
  @Max(RGB_MATRIX_MAX_BLOCK_SIZE)
  public blockSize: number;

  @Field(() => Int, { description: 'Cells the blocks are shifted by, 0 to 31' })
  @IsInt()
  @Min(0)
  @Max(RGB_MATRIX_MAX_OFFSET)
  public offset: number;
}

@ObjectType()
export class GradientSettingsDto {
  @Field(() => GradientPreset, { description: 'Colour stops the gradient blends through' })
  public preset: GradientPreset;

  @Field(() => Int, { description: 'Blends between two neighbouring stops, 1 to 40' })
  public size: number;

  @Field(() => GradientOrientation, { description: 'Axis the gradient runs along, or radial from the centre' })
  public orientation: GradientOrientation;
}

@InputType()
export class GradientSettingsInput {
  @Field(() => GradientPreset, { description: 'Colour stops the gradient blends through' })
  @IsEnum(GradientPreset)
  public preset: GradientPreset;

  @Field(() => Int, { description: 'Blends between two neighbouring stops, 1 to 40' })
  @IsInt()
  @Min(1)
  @Max(RGB_MATRIX_MAX_GRADIENT_SIZE)
  public size: number;

  @Field(() => GradientOrientation, { description: 'Axis the gradient runs along, or radial from the centre' })
  @IsEnum(GradientOrientation)
  public orientation: GradientOrientation;
}

@ObjectType()
export class RgbMatrixPropertiesDto {
  @Field(() => Int, { description: 'Grid columns, 1 to 32' })
  public width: number;

  @Field(() => Int, { description: 'Grid rows, 1 to 32; width times height is at most 512' })
  public height: number;

  @Field(() => [GraphQLUUID], {
    nullable: 'items',
    description: 'Row-major cells, width times height long: a project fixture public ID, or null for an empty cell',
  })
  public cells: (string | null)[];

  @Field(() => RgbMatrixPatternKind, { description: 'Pattern the matrix plays' })
  public pattern: RgbMatrixPatternKind;

  @Field(() => AlternateSettingsDto, { description: 'Settings of the alternate pattern' })
  @Type(() => AlternateSettingsDto)
  public alternate: AlternateSettingsDto;

  @Field(() => GradientSettingsDto, { description: 'Settings of the gradient pattern' })
  @Type(() => GradientSettingsDto)
  public gradient: GradientSettingsDto;

  @Field(() => [String], { description: 'Two #rrggbb colours used by the alternate pattern' })
  public colors: string[];

  @Field(() => Int, { description: 'Fade-in time of every step in milliseconds' })
  public fadeIn: number;

  @Field(() => Int, { description: 'Hold time of every step in milliseconds' })
  public hold: number;

  @Field(() => Int, { description: 'Fade-out time of every step in milliseconds. 0 skips the fade-out.' })
  public fadeOut: number;

  @Field(() => SequenceDirection, { description: 'Direction the matrix walks its steps' })
  public direction: SequenceDirection;

  @Field(() => SequenceRunOrder, { description: 'How the matrix repeats' })
  public runOrder: SequenceRunOrder;

  @Field(() => Int, {
    nullable: true,
    description: 'Fade-out in milliseconds when the function stops. Null or 0 stops at once.',
  })
  public stopFadeOut?: number | null;
}

@InputType()
export class RgbMatrixLookInput {
  @Field(() => Int, { description: 'Grid columns, 1 to 32' })
  @IsInt()
  @Min(1)
  @Max(RGB_MATRIX_MAX_SIDE)
  public width: number;

  @Field(() => Int, { description: 'Grid rows, 1 to 32; width times height is at most 512' })
  @IsInt()
  @Min(1)
  @Max(RGB_MATRIX_MAX_SIDE)
  public height: number;

  @Field(() => RgbMatrixPatternKind, { description: 'Pattern the matrix plays' })
  @IsEnum(RgbMatrixPatternKind)
  public pattern: RgbMatrixPatternKind;

  @Field(() => AlternateSettingsInput, { description: 'Settings of the alternate pattern' })
  @ValidateNested()
  @Type(() => AlternateSettingsInput)
  public alternate: AlternateSettingsInput;

  @Field(() => GradientSettingsInput, { description: 'Settings of the gradient pattern' })
  @ValidateNested()
  @Type(() => GradientSettingsInput)
  public gradient: GradientSettingsInput;

  @Field(() => [String], { description: 'Two #rrggbb colours used by the alternate pattern' })
  @IsArray()
  @ArrayMinSize(2)
  @ArrayMaxSize(2)
  @Matches(HEX_COLOR, { each: true })
  public colors: [string, string];
}

@InputType()
export class RgbMatrixPropertiesInput extends RgbMatrixLookInput {
  @Field(() => [GraphQLUUID], {
    nullable: 'items',
    description: 'Row-major cells, width times height long: a project fixture public ID, or null for an empty cell',
  })
  @IsArray()
  public cells: (string | null)[];

  @Field(() => Int, { description: 'Fade-in time of every step in milliseconds' })
  @IsInt()
  @Min(0)
  public fadeIn: number;

  @Field(() => Int, { description: 'Hold time of every step in milliseconds' })
  @IsInt()
  @Min(0)
  public hold: number;

  @Field(() => Int, { description: 'Fade-out time of every step in milliseconds. 0 skips the fade-out.' })
  @IsInt()
  @Min(0)
  public fadeOut: number;

  @Field(() => SequenceDirection, { description: 'Direction the matrix walks its steps' })
  @IsEnum(SequenceDirection)
  public direction: SequenceDirection;

  @Field(() => SequenceRunOrder, { description: 'How the matrix repeats' })
  @IsEnum(SequenceRunOrder)
  public runOrder: SequenceRunOrder;

  @Field(() => Int, {
    nullable: true,
    description: 'Fade-out in milliseconds when the function stops. Omit or 0 to stop at once.',
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(RGB_MATRIX_MAX_STOP_FADE_OUT_MS)
  public stopFadeOut?: number;
}
