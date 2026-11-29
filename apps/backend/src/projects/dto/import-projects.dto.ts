import { ImportTimestampsInput } from '@/db/import-timestamps.input';
import { SequencePropertiesInput } from '@/projects/dto/project-function.dto';
import { ProjectDto } from '@/projects/dto/project.dto';
import { VirtualConsoleInput } from '@/projects/dto/virtual-console.dto';
import { AtMostOneAudioOutput, AtMostOneSoundInput, IoDeviceInput } from '@/io/devices/dto/io-device.dto';
import { PROJECT_IO_DEVICES_MAX } from '@/projects/dto/update-project-io-devices.dto';
import { ProjectEnvironmentType } from '@/projects/project-environment';
import { ProjectFunctionType } from '@/projects/project-function';
import { ROOM_DIMENSION_MAX, ROOM_DIMENSION_MIN } from '@/projects/project-room-dimensions';
import { WAVEFORM_PEAKS_PER_SECOND } from '@/io/audio-file/decode-audio';
import {
  MAX_AUDIO_CLIPS,
  MAX_CUES,
  MAX_LIGHT_TRACKS,
  MAX_SHOW_MS,
  ShowCueInput,
  ShowLightTrackInput,
} from '@/shows/dto/show.dto';
import { SHOW_AUDIO_MAX_DURATION_MS } from '@/shows/show-audio.service';
import { Field, Float, InputType, Int, ObjectType } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsInt,
  IsNumber,
  IsUUID,
  IsOptional,
  IsString,
  Length,
  Matches,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { GraphQLUUID } from 'graphql-scalars';

/** Postgres `uuid` shape (8-4-4-4-12 hex). RFC 4122 variant bits are not required. */
export const IMPORT_PROJECT_PUBLIC_ID_PATTERN =
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

@InputType()
export class ImportProjectFixtureChannelAssignmentInput {
  @Field(() => GraphQLUUID, { description: 'The public ID of the channel assignment at export time' })
  @Matches(IMPORT_PROJECT_PUBLIC_ID_PATTERN, { message: 'publicId must be a UUID' })
  public publicId: string;

  @Field(() => Int, { description: 'The 1-based channel number within the fixture mode' })
  @IsInt()
  @Min(1)
  public channelNumber: number;

  @Field(() => GraphQLUUID, {
    nullable: true,
    description: 'The public ID of the catalog channel definition',
  })
  @IsOptional()
  @Matches(IMPORT_PROJECT_PUBLIC_ID_PATTERN, { message: 'channelDefinitionPublicId must be a UUID' })
  public channelDefinitionPublicId?: string;
}

@InputType()
export class ImportProjectFixtureInput extends ImportTimestampsInput {
  @Field(() => GraphQLUUID, { nullable: true, description: 'The public ID of the project fixture instance' })
  @IsOptional()
  @Matches(IMPORT_PROJECT_PUBLIC_ID_PATTERN, { message: 'publicId must be a UUID' })
  public publicId?: string;

  @Field(() => Int, { description: 'The DMX start address of the patched fixture instance' })
  @IsInt()
  @Min(1)
  @Max(512)
  public startAddress: number;

  @Field(() => GraphQLUUID, { description: 'The public ID of the catalog fixture' })
  @Matches(IMPORT_PROJECT_PUBLIC_ID_PATTERN, { message: 'fixturePublicId must be a UUID' })
  public fixturePublicId: string;

  @Field(() => GraphQLUUID, { description: 'The public ID of the channel mode' })
  @Matches(IMPORT_PROJECT_PUBLIC_ID_PATTERN, { message: 'channelModePublicId must be a UUID' })
  public channelModePublicId: string;

  @Field(() => [Float], {
    nullable: true,
    description: 'Column-major 4×4 transform (16 values); omitted documents use identity',
  })
  @IsOptional()
  @IsArray()
  @ArrayMinSize(16)
  @ArrayMaxSize(16)
  @IsNumber({}, { each: true })
  public transform?: number[];

  @Field(() => [ImportProjectFixtureChannelAssignmentInput], {
    nullable: true,
    description: 'Channel assignment snapshot from export; used to remap virtual console bindings on import',
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ImportProjectFixtureChannelAssignmentInput)
  public channelAssignments?: ImportProjectFixtureChannelAssignmentInput[];
}

@InputType()
export class ImportProject3dObjectInput extends ImportTimestampsInput {
  @Field(() => GraphQLUUID, { nullable: true, description: 'The public ID of the project 3D object instance' })
  @IsOptional()
  @Matches(IMPORT_PROJECT_PUBLIC_ID_PATTERN, { message: 'publicId must be a UUID' })
  public publicId?: string;

  @Field({ nullable: true, description: 'The display name of the 3D object instance' })
  @IsOptional()
  @IsString()
  @Length(1, 255)
  public name?: string;

  @Field(() => GraphQLUUID, { description: 'The public ID of the scene object type' })
  @Matches(IMPORT_PROJECT_PUBLIC_ID_PATTERN, { message: 'sceneObjectTypePublicId must be a UUID' })
  public sceneObjectTypePublicId: string;

  @Field({
    nullable: true,
    description: 'The display name of the scene object type; used when publicId is not found on import',
  })
  @IsOptional()
  @IsString()
  @Length(1, 255)
  public sceneObjectTypeName?: string;

  @Field(() => Float, { nullable: true, description: 'Width in meters for scalable objects' })
  @IsOptional()
  @IsNumber()
  @Min(ROOM_DIMENSION_MIN)
  @Max(ROOM_DIMENSION_MAX)
  public sizeX?: number | null;

  @Field(() => Float, { nullable: true, description: 'Height in meters for scalable objects' })
  @IsOptional()
  @IsNumber()
  @Min(ROOM_DIMENSION_MIN)
  @Max(ROOM_DIMENSION_MAX)
  public sizeY?: number | null;

  @Field(() => Float, { nullable: true, description: 'Length in meters for scalable objects' })
  @IsOptional()
  @IsNumber()
  @Min(ROOM_DIMENSION_MIN)
  @Max(ROOM_DIMENSION_MAX)
  public sizeZ?: number | null;

  @Field(() => [Float], { description: 'Column-major 4×4 transform (16 values)' })
  @IsArray()
  @ArrayMinSize(16)
  @ArrayMaxSize(16)
  @IsNumber({}, { each: true })
  public transform: number[];
}

const MAX_IMPORT_CLIP_PEAKS = (SHOW_AUDIO_MAX_DURATION_MS / 1000) * WAVEFORM_PEAKS_PER_SECOND;

@InputType()
export class ImportShowAudioClipInput extends ImportTimestampsInput {
  @Field(() => GraphQLUUID, { description: 'The public ID of the audio clip; its PCM file is stored under it' })
  @IsUUID('4')
  public publicId: string;

  @Field({ description: 'Original name of the uploaded audio file' })
  @IsString()
  @Length(1, 255)
  public fileName: string;

  @Field(() => Int, { description: 'Start on the show timeline in milliseconds' })
  @IsInt()
  @Min(0)
  @Max(MAX_SHOW_MS)
  public startMs: number;

  @Field(() => Int, { description: 'Length of the decoded audio in milliseconds' })
  @IsInt()
  @Min(1)
  @Max(SHOW_AUDIO_MAX_DURATION_MS)
  public durationMs: number;

  @Field(() => [Int], { description: 'Detected beats in milliseconds from the start of the clip' })
  @IsArray()
  @ArrayMaxSize(MAX_IMPORT_CLIP_PEAKS)
  @IsInt({ each: true })
  @Min(0, { each: true })
  @Max(SHOW_AUDIO_MAX_DURATION_MS, { each: true })
  public beatsMs: number[];

  @Field(() => [Float], { description: 'Waveform peaks from 0 to 1, 20 per second' })
  @IsArray()
  @ArrayMaxSize(MAX_IMPORT_CLIP_PEAKS)
  @IsNumber({}, { each: true })
  @Min(0, { each: true })
  @Max(1, { each: true })
  public peaks: number[];
}

@InputType()
export class ImportShowInput extends ImportTimestampsInput {
  @Field(() => GraphQLUUID, { nullable: true, description: 'The public ID of the show' })
  @IsOptional()
  @IsUUID('4')
  public publicId?: string;

  @Field({ description: 'Unique name within the project' })
  @IsString()
  @Length(1, 255)
  public name: string;

  @Field(() => [ShowLightTrackInput], { description: 'Light tracks with their function clips' })
  @IsArray()
  @ArrayMaxSize(MAX_LIGHT_TRACKS)
  @ValidateNested({ each: true })
  @Type(() => ShowLightTrackInput)
  public lightTracks: ShowLightTrackInput[];

  @Field(() => [ShowCueInput], { description: 'Cue points on the show timeline' })
  @IsArray()
  @ArrayMaxSize(MAX_CUES)
  @ValidateNested({ each: true })
  @Type(() => ShowCueInput)
  public cues: ShowCueInput[];

  @Field(() => [ImportShowAudioClipInput], { description: 'Audio clips on the audio track; they must not overlap' })
  @IsArray()
  @ArrayMaxSize(MAX_AUDIO_CLIPS)
  @ValidateNested({ each: true })
  @Type(() => ImportShowAudioClipInput)
  public audioClips: ImportShowAudioClipInput[];
}

@InputType()
export class ImportProjectInput extends ImportTimestampsInput {
  @Field(() => GraphQLUUID, { nullable: true, description: 'The public ID of the project' })
  @IsOptional()
  @Matches(IMPORT_PROJECT_PUBLIC_ID_PATTERN, { message: 'publicId must be a UUID' })
  public publicId?: string;

  @Field({ description: 'The name of the project' })
  @IsString()
  @Length(1, 255)
  public name: string;

  @Field(() => ProjectEnvironmentType, { nullable: true, description: 'The 3D environment used by the project' })
  @IsOptional()
  @IsEnum(ProjectEnvironmentType)
  public environmentType?: ProjectEnvironmentType;

  @Field(() => Float, { nullable: true, description: 'Room width in meters' })
  @IsOptional()
  @IsNumber()
  @Min(ROOM_DIMENSION_MIN)
  @Max(ROOM_DIMENSION_MAX)
  public roomWidth?: number;

  @Field(() => Float, { nullable: true, description: 'Room length in meters' })
  @IsOptional()
  @IsNumber()
  @Min(ROOM_DIMENSION_MIN)
  @Max(ROOM_DIMENSION_MAX)
  public roomLength?: number;

  @Field(() => Float, { nullable: true, description: 'Room height in meters' })
  @IsOptional()
  @IsNumber()
  @Min(ROOM_DIMENSION_MIN)
  @Max(ROOM_DIMENSION_MAX)
  public roomHeight?: number;

  @Field(() => VirtualConsoleInput, {
    nullable: true,
    description: 'The virtual console layout stored with this project',
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => VirtualConsoleInput)
  public virtualConsole?: VirtualConsoleInput | null;

  @Field(() => [IoDeviceInput], {
    nullable: true,
    description: 'The input/output devices used by this project (schema v11+)',
  })
  @IsOptional()
  @ArrayMaxSize(PROJECT_IO_DEVICES_MAX)
  @AtMostOneSoundInput()
  @AtMostOneAudioOutput()
  @ValidateNested({ each: true })
  @Type(() => IoDeviceInput)
  public ioDevices?: IoDeviceInput[] | null;

  @Field(() => [ImportProjectFixtureInput], {
    nullable: true,
    description: 'The fixture instances patched into this project',
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ImportProjectFixtureInput)
  public projectFixtures?: ImportProjectFixtureInput[];

  @Field(() => [ImportProject3dObjectInput], {
    nullable: true,
    description: 'The 3D scene objects placed in this project',
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ImportProject3dObjectInput)
  public project3dObjects?: ImportProject3dObjectInput[];

  @Field(() => [ImportProjectFunctionInput], {
    nullable: true,
    description: 'The functions configured in this project',
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ImportProjectFunctionInput)
  public projectFunctions?: ImportProjectFunctionInput[];

  @Field(() => [ImportShowInput], {
    nullable: true,
    description: 'The shows of this project (schema v14+); omitted keeps the stored shows, a list replaces them',
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ImportShowInput)
  public shows?: ImportShowInput[];
}

@InputType()
export class ImportProjectFunctionInput extends ImportTimestampsInput {
  @Field(() => GraphQLUUID, { nullable: true, description: 'The public ID of the project function' })
  @IsOptional()
  @Matches(IMPORT_PROJECT_PUBLIC_ID_PATTERN, { message: 'publicId must be a UUID' })
  public publicId?: string;

  @Field({ description: 'Unique name within the project' })
  @IsString()
  @Length(1, 255)
  public name: string;

  @Field(() => ProjectFunctionType, { description: 'The function type' })
  @IsEnum(ProjectFunctionType)
  public type: ProjectFunctionType;

  @Field(() => SequencePropertiesInput, {
    nullable: true,
    description: 'Sequence properties, required when type is Sequence',
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => SequencePropertiesInput)
  public sequence?: SequencePropertiesInput;
}

@InputType()
export class ImportProjectsInput {
  @Field(() => Int, { description: 'The project export document schema version' })
  @IsInt()
  public schemaVersion: number;

  @Field(() => [ImportProjectInput], { description: 'The projects to import' })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ImportProjectInput)
  public projects: ImportProjectInput[];
}

@ObjectType()
export class ImportProjectsPayload {
  @Field(() => Int, { description: 'The number of projects upserted from the document' })
  public importedCount: number;

  @Field(() => [ProjectDto], { description: 'The imported projects' })
  @Type(() => ProjectDto)
  public projects: ProjectDto[];
}
