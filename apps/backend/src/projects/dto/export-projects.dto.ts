import { ExportTimestampsDto } from '@/db/export-timestamps.dto';
import { SequencePropertiesDto } from '@/projects/dto/project-function.dto';
import { VirtualConsoleDto } from '@/projects/dto/virtual-console.dto';
import { IoDeviceDto } from '@/io/devices/dto/io-device.dto';
import { ProjectEnvironmentType } from '@/projects/project-environment';
import { ProjectFunctionType } from '@/projects/project-function';
import { ShowCueDto, ShowLightTrackDto } from '@/shows/dto/show.dto';
import { Field, Float, Int, ObjectType } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import { GraphQLUUID } from 'graphql-scalars';

@ObjectType()
export class ProjectExportFixtureChannelAssignmentDto {
  @Field(() => GraphQLUUID, { description: 'The public ID of the channel assignment at export time' })
  public publicId: string;

  @Field(() => Int, { description: 'The 1-based channel number within the fixture mode' })
  public channelNumber: number;

  @Field(() => GraphQLUUID, { description: 'The public ID of the catalog channel definition' })
  public channelDefinitionPublicId: string;
}

@ObjectType()
export class ProjectExportFixtureDto extends ExportTimestampsDto {
  @Field(() => GraphQLUUID, { description: 'The public ID of the project fixture instance' })
  public publicId: string;

  @Field(() => Int, { description: 'The DMX start address of the patched fixture instance' })
  public startAddress: number;

  @Field(() => GraphQLUUID, { description: 'The public ID of the catalog fixture' })
  public fixturePublicId: string;

  @Field(() => GraphQLUUID, { description: 'The public ID of the channel mode' })
  public channelModePublicId: string;

  @Field(() => [Float], { description: 'Column-major 4×4 transform (16 values, translation and rotation only)' })
  public transform: number[];

  @Field(() => [ProjectExportFixtureChannelAssignmentDto], {
    nullable: true,
    description: 'Channel assignment snapshot for virtual console import remapping',
  })
  @Type(() => ProjectExportFixtureChannelAssignmentDto)
  public channelAssignments?: ProjectExportFixtureChannelAssignmentDto[];
}

@ObjectType()
export class ProjectExport3dObjectDto extends ExportTimestampsDto {
  @Field(() => GraphQLUUID, { description: 'The public ID of the project 3D object instance' })
  public publicId: string;

  @Field({ description: 'The display name of the 3D object instance' })
  public name: string;

  @Field(() => GraphQLUUID, { description: 'The public ID of the scene object type' })
  public sceneObjectTypePublicId: string;

  @Field({ description: 'The display name of the scene object type catalog entry' })
  public sceneObjectTypeName: string;

  @Field(() => Float, { nullable: true, description: 'Width in meters for scalable objects' })
  public sizeX: number | null;

  @Field(() => Float, { nullable: true, description: 'Height in meters for scalable objects' })
  public sizeY: number | null;

  @Field(() => Float, { nullable: true, description: 'Length in meters for scalable objects' })
  public sizeZ: number | null;

  @Field(() => [Float], { description: 'Column-major 4×4 transform (16 values)' })
  public transform: number[];
}

@ObjectType()
export class ProjectExportShowAudioClipDto extends ExportTimestampsDto {
  @Field(() => GraphQLUUID, { description: 'The public ID of the audio clip; its PCM file is stored under it' })
  public publicId: string;

  @Field({ description: 'Original name of the uploaded audio file' })
  public fileName: string;

  @Field(() => Int, { description: 'Start on the show timeline in milliseconds' })
  public startMs: number;

  @Field(() => Int, { description: 'Length of the decoded audio in milliseconds' })
  public durationMs: number;

  @Field(() => [Int], { description: 'Detected beats in milliseconds from the start of the clip' })
  public beatsMs: number[];

  @Field(() => [Float], { description: 'Waveform peaks from 0 to 1, 20 per second' })
  public peaks: number[];
}

@ObjectType()
export class ProjectExportShowDto extends ExportTimestampsDto {
  @Field(() => GraphQLUUID, { description: 'The public ID of the show' })
  public publicId: string;

  @Field({ description: 'Unique name within the project' })
  public name: string;

  @Field(() => [ShowLightTrackDto], { description: 'Light tracks with their function clips' })
  @Type(() => ShowLightTrackDto)
  public lightTracks: ShowLightTrackDto[];

  @Field(() => [ShowCueDto], { description: 'Cue points on the show timeline, ascending by position' })
  @Type(() => ShowCueDto)
  public cues: ShowCueDto[];

  @Field(() => [ProjectExportShowAudioClipDto], { description: 'Audio clips; their PCM is only in the zip bundle' })
  @Type(() => ProjectExportShowAudioClipDto)
  public audioClips: ProjectExportShowAudioClipDto[];
}

@ObjectType()
export class ProjectExportProjectDto extends ExportTimestampsDto {
  @Field(() => GraphQLUUID, { description: 'The public ID of the project' })
  public publicId: string;

  @Field({ description: 'The name of the project' })
  public name: string;

  @Field(() => ProjectEnvironmentType, { description: 'The 3D environment used by the project' })
  public environmentType: ProjectEnvironmentType;

  @Field(() => Float, { description: 'Room width in meters' })
  public roomWidth: number;

  @Field(() => Float, { description: 'Room length in meters' })
  public roomLength: number;

  @Field(() => Float, { description: 'Room height in meters' })
  public roomHeight: number;

  @Field(() => VirtualConsoleDto, {
    nullable: true,
    description: 'The virtual console layout stored with this project',
  })
  @Type(() => VirtualConsoleDto)
  public virtualConsole: VirtualConsoleDto | null;

  @Field(() => [IoDeviceDto], {
    description: 'The input/output devices used by this project',
    defaultValue: [],
  })
  @Type(() => IoDeviceDto)
  public ioDevices: IoDeviceDto[];

  @Field(() => [ProjectExportFixtureDto], {
    description: 'The fixture instances patched into this project',
    defaultValue: [],
  })
  @Type(() => ProjectExportFixtureDto)
  public projectFixtures: ProjectExportFixtureDto[];

  @Field(() => [ProjectExport3dObjectDto], {
    description: 'The 3D scene objects placed in this project',
    defaultValue: [],
  })
  @Type(() => ProjectExport3dObjectDto)
  public project3dObjects: ProjectExport3dObjectDto[];

  @Field(() => [ProjectExportFunctionDto], {
    description: 'The functions configured in this project',
    defaultValue: [],
  })
  @Type(() => ProjectExportFunctionDto)
  public projectFunctions: ProjectExportFunctionDto[];

  @Field(() => [ProjectExportShowDto], { description: 'The shows of this project', defaultValue: [] })
  @Type(() => ProjectExportShowDto)
  public shows: ProjectExportShowDto[];
}

@ObjectType()
export class ProjectExportFunctionDto extends ExportTimestampsDto {
  @Field(() => GraphQLUUID, { description: 'The public ID of the project function' })
  public publicId: string;

  @Field({ description: 'The unique name of this function within the project' })
  public name: string;

  @Field(() => ProjectFunctionType, { description: 'The function type' })
  public type: ProjectFunctionType;

  @Field(() => SequencePropertiesDto, { description: 'Sequence properties, including steps and DMX values' })
  @Type(() => SequencePropertiesDto)
  public sequence: SequencePropertiesDto;
}

@ObjectType()
export class ProjectExportDocumentDto {
  @Field(() => Int, { description: 'The project export document schema version' })
  public schemaVersion: number;

  @Field(() => [ProjectExportProjectDto], { description: 'The projects included in the export' })
  @Type(() => ProjectExportProjectDto)
  public projects: ProjectExportProjectDto[];
}
