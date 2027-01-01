import { ImportTimestampsInput } from '@/db/import-timestamps.input';
import { SequencePropertiesInput } from '@/projects/dto/project-function.dto';
import { RgbMatrixPropertiesInput } from '@/projects/dto/rgb-matrix.dto';
import { VirtualConsoleInput } from '@/projects/dto/virtual-console.dto';
import { AtMostOneAudioOutput, AtMostOneSoundInput, IoDeviceInput } from '@/io/devices/dto/io-device.dto';
import { MidiAnimationInput, UniqueMidiAnimationNames } from '@/projects/dto/midi-animation.dto';
import { PROJECT_IO_DEVICES_MAX } from '@/projects/dto/update-project-io-devices.dto';
import { PROJECT_MIDI_ANIMATIONS_MAX } from '@/projects/dto/update-project-midi-animations.dto';
import { ProjectEnvironmentType } from '@/projects/project-environment';
import { ProjectFunctionType } from '@/projects/project-function';
import { ROOM_DIMENSION_MAX, ROOM_DIMENSION_MIN } from '@/projects/project-room-dimensions';
import { WAVEFORM_PEAKS_PER_SECOND } from '@/io/audio-file/decode-audio';
import {
  MAX_AUDIO_CLIPS,
  MAX_CUES,
  MAX_LIGHT_TRACKS,
  MAX_SHOW_FUNCTIONS,
  MAX_SHOW_MS,
  ShowCueInput,
  ShowLightTrackInput,
} from '@/shows/dto/show.dto';
import { SHOW_AUDIO_MAX_DURATION_MS } from '@/shows/show-audio.service';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsBoolean,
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

/** Postgres `uuid` shape (8-4-4-4-12 hex). RFC 4122 variant bits are not required. */
export const IMPORT_PROJECT_PUBLIC_ID_PATTERN =
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

export class ImportProjectFixtureChannelAssignmentInput {
  @Matches(IMPORT_PROJECT_PUBLIC_ID_PATTERN, { message: 'publicId must be a UUID' })
  public publicId: string;

  @IsInt()
  @Min(1)
  public channelNumber: number;

  @IsOptional()
  @Matches(IMPORT_PROJECT_PUBLIC_ID_PATTERN, { message: 'channelDefinitionPublicId must be a UUID' })
  public channelDefinitionPublicId?: string;
}

export class ImportProjectFixtureInput extends ImportTimestampsInput {
  @IsOptional()
  @Matches(IMPORT_PROJECT_PUBLIC_ID_PATTERN, { message: 'publicId must be a UUID' })
  public publicId?: string;

  @IsInt()
  @Min(1)
  @Max(512)
  public startAddress: number;

  @Matches(IMPORT_PROJECT_PUBLIC_ID_PATTERN, { message: 'fixturePublicId must be a UUID' })
  public fixturePublicId: string;

  @Matches(IMPORT_PROJECT_PUBLIC_ID_PATTERN, { message: 'channelModePublicId must be a UUID' })
  public channelModePublicId: string;

  @IsOptional()
  @IsArray()
  @ArrayMinSize(16)
  @ArrayMaxSize(16)
  @IsNumber({}, { each: true })
  public transform?: number[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ImportProjectFixtureChannelAssignmentInput)
  public channelAssignments?: ImportProjectFixtureChannelAssignmentInput[];
}

export class ImportProject3dObjectInput extends ImportTimestampsInput {
  @IsOptional()
  @Matches(IMPORT_PROJECT_PUBLIC_ID_PATTERN, { message: 'publicId must be a UUID' })
  public publicId?: string;

  @IsOptional()
  @IsString()
  @Length(1, 255)
  public name?: string;

  @Matches(IMPORT_PROJECT_PUBLIC_ID_PATTERN, { message: 'sceneObjectTypePublicId must be a UUID' })
  public sceneObjectTypePublicId: string;

  @IsOptional()
  @IsString()
  @Length(1, 255)
  public sceneObjectTypeName?: string;

  @IsOptional()
  @IsNumber()
  @Min(ROOM_DIMENSION_MIN)
  @Max(ROOM_DIMENSION_MAX)
  public sizeX?: number | null;

  @IsOptional()
  @IsNumber()
  @Min(ROOM_DIMENSION_MIN)
  @Max(ROOM_DIMENSION_MAX)
  public sizeY?: number | null;

  @IsOptional()
  @IsNumber()
  @Min(ROOM_DIMENSION_MIN)
  @Max(ROOM_DIMENSION_MAX)
  public sizeZ?: number | null;

  @IsArray()
  @ArrayMinSize(16)
  @ArrayMaxSize(16)
  @IsNumber({}, { each: true })
  public transform: number[];
}

const MAX_IMPORT_CLIP_PEAKS = (SHOW_AUDIO_MAX_DURATION_MS / 1000) * WAVEFORM_PEAKS_PER_SECOND;

export class ImportShowAudioClipInput extends ImportTimestampsInput {
  @IsUUID('4')
  public publicId: string;

  @IsString()
  @Length(1, 255)
  public fileName: string;

  @IsInt()
  @Min(0)
  @Max(MAX_SHOW_MS)
  public startMs: number;

  @IsInt()
  @Min(1)
  @Max(SHOW_AUDIO_MAX_DURATION_MS)
  public durationMs: number;

  @IsArray()
  @ArrayMaxSize(MAX_IMPORT_CLIP_PEAKS)
  @IsInt({ each: true })
  @Min(0, { each: true })
  @Max(SHOW_AUDIO_MAX_DURATION_MS, { each: true })
  public beatsMs: number[];

  @IsArray()
  @ArrayMaxSize(MAX_IMPORT_CLIP_PEAKS)
  @IsNumber({}, { each: true })
  @Min(0, { each: true })
  @Max(1, { each: true })
  public peaks: number[];
}

export class ImportShowInput extends ImportTimestampsInput {
  @IsOptional()
  @IsUUID('4')
  public publicId?: string;

  @IsString()
  @Length(1, 255)
  public name: string;

  @IsArray()
  @ArrayMaxSize(MAX_LIGHT_TRACKS)
  @ValidateNested({ each: true })
  @Type(() => ShowLightTrackInput)
  public lightTracks: ShowLightTrackInput[];

  @IsArray()
  @ArrayMaxSize(MAX_CUES)
  @ValidateNested({ each: true })
  @Type(() => ShowCueInput)
  public cues: ShowCueInput[];

  @IsOptional()
  @IsBoolean()
  public stopRunningFunctions?: boolean | null;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(MAX_SHOW_FUNCTIONS)
  @ArrayUnique()
  @IsUUID('4', { each: true })
  public startFunctionPublicIds?: string[] | null;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(MAX_SHOW_FUNCTIONS)
  @ArrayUnique()
  @IsUUID('4', { each: true })
  public endFunctionPublicIds?: string[] | null;

  @IsArray()
  @ArrayMaxSize(MAX_AUDIO_CLIPS)
  @ValidateNested({ each: true })
  @Type(() => ImportShowAudioClipInput)
  public audioClips: ImportShowAudioClipInput[];
}

export class ImportProjectInput extends ImportTimestampsInput {
  @IsOptional()
  @Matches(IMPORT_PROJECT_PUBLIC_ID_PATTERN, { message: 'publicId must be a UUID' })
  public publicId?: string;

  @IsString()
  @Length(1, 255)
  public name: string;

  @IsOptional()
  @IsEnum(ProjectEnvironmentType)
  public environmentType?: ProjectEnvironmentType;

  @IsOptional()
  @IsNumber()
  @Min(ROOM_DIMENSION_MIN)
  @Max(ROOM_DIMENSION_MAX)
  public roomWidth?: number;

  @IsOptional()
  @IsNumber()
  @Min(ROOM_DIMENSION_MIN)
  @Max(ROOM_DIMENSION_MAX)
  public roomLength?: number;

  @IsOptional()
  @IsNumber()
  @Min(ROOM_DIMENSION_MIN)
  @Max(ROOM_DIMENSION_MAX)
  public roomHeight?: number;

  @IsOptional()
  @ValidateNested()
  @Type(() => VirtualConsoleInput)
  public virtualConsole?: VirtualConsoleInput | null;

  @IsOptional()
  @ArrayMaxSize(PROJECT_IO_DEVICES_MAX)
  @AtMostOneSoundInput()
  @AtMostOneAudioOutput()
  @ValidateNested({ each: true })
  @Type(() => IoDeviceInput)
  public ioDevices?: IoDeviceInput[] | null;

  @IsOptional()
  @ArrayMaxSize(PROJECT_MIDI_ANIMATIONS_MAX)
  @UniqueMidiAnimationNames()
  @ValidateNested({ each: true })
  @Type(() => MidiAnimationInput)
  public midiAnimations?: MidiAnimationInput[] | null;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ImportProjectFixtureInput)
  public projectFixtures?: ImportProjectFixtureInput[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ImportProject3dObjectInput)
  public project3dObjects?: ImportProject3dObjectInput[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ImportProjectFunctionInput)
  public projectFunctions?: ImportProjectFunctionInput[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ImportShowInput)
  public shows?: ImportShowInput[];
}

export class ImportProjectFunctionInput extends ImportTimestampsInput {
  @IsOptional()
  @Matches(IMPORT_PROJECT_PUBLIC_ID_PATTERN, { message: 'publicId must be a UUID' })
  public publicId?: string;

  @IsString()
  @Length(1, 255)
  public name: string;

  @IsEnum(ProjectFunctionType)
  public type: ProjectFunctionType;

  @IsOptional()
  @ValidateNested()
  @Type(() => SequencePropertiesInput)
  public sequence?: SequencePropertiesInput;

  @IsOptional()
  @ValidateNested()
  @Type(() => RgbMatrixPropertiesInput)
  public rgbMatrix?: RgbMatrixPropertiesInput;
}

export class ImportProjectsInput {
  @IsInt()
  public schemaVersion: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ImportProjectInput)
  public projects: ImportProjectInput[];
}
