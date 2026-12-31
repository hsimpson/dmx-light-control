import { AppEventEmitter } from '@/events/app-event-emitter';
import { midiMappingPublicIds, type ProjectIoDevice } from '@/io/devices/match-io-devices';
import { MidiMappingNotFoundException } from '@/midi-mappings/midi-mapping.exceptions';
import { MidiMappingRepository } from '@/midi-mappings/repositories/midi-mapping.repository';
import { ChannelModeNotFoundException, FixtureNotFoundException } from '@/fixtures/fixture.exceptions';
import { FixtureChannelModeRepository } from '@/fixtures/repositories/fixture-channel-mode.repository';
import { FixtureRepository } from '@/fixtures/repositories/fixture.repository';
import { Injectable } from '@nestjs/common';
import { AddProject3dObjectInput } from './dto/add-project-3d-object.dto';
import { AddProjectFunctionInput, UpdateProjectFunctionInput } from './dto/project-function.dto';
import { AddProjectFixtureInput } from './dto/add-project-fixture.dto';
import { CreateProjectInput } from './dto/create-project.dto';
import { UpdateProject3dObjectInput } from './dto/update-project-3d-object.dto';
import { UpdateProjectFixtureInput } from './dto/update-project-fixture.dto';
import { UpdateProjectInput } from './dto/update-project.dto';
import { UpdateProjectIoDevicesInput } from './dto/update-project-io-devices.dto';
import { UpdateProjectMidiAnimationsInput } from './dto/update-project-midi-animations.dto';
import { UpdateProjectVirtualConsoleInput } from './dto/virtual-console.dto';
import { nextUniqueSceneObjectName, normalizeSceneObjectName } from './project-3d-object-name';
import { defaultTransformForObject, identityTransform } from './project-3d-object.transform';
import { assertValidTransform, resolveSizesForType } from './project-3d-object.validation';
import { optionalEnvironmentType } from './project-environment';
import { ProjectFunctionType } from './project-function';
import { buildProjectFunctionProperties } from './project-function.validation';
import {
  assertChannelModeBelongsToFixture,
  assertNoPatchOverlap,
  assertValidPatchAddress,
  channelCountFromMode,
  OccupiedPatch,
} from './project-fixture.validation';
import { optionalRoomDimensions } from './project-room-dimensions';
import { rgbToHex } from './rgb-matrix/rgb';
import { RgbMatrixLook, rgbMatrixFrames } from './rgb-matrix/rgb-matrix-frames';
import { assertRgbMatrixLook } from './rgb-matrix/rgb-matrix.validation';
import {
  Project3dObjectNameExistsException,
  Project3dObjectNotFoundException,
  ProjectAlreadyExistsException,
  ProjectFixtureNotFoundException,
  ProjectFunctionNameExistsException,
  ProjectFunctionNotFoundException,
  ProjectNotFoundException,
  SceneObjectTypeNotFoundException,
} from './project.exceptions';
import { Project3dObjectRepository } from './repositories/project-3d-object.repository';
import { ProjectFunctionRepository } from './repositories/project-function.repository';
import { ProjectFixtureRepository } from './repositories/project-fixture.repository';
import { LoadedProject, ProjectRepository } from './repositories/project.repository';
import { SceneObjectTypeRepository } from './repositories/scene-object-type.repository';
import { VirtualConsoleDocument } from './virtual-console';
import {
  assertValidVirtualConsole,
  assertVirtualConsoleChannelBindings,
  assertVirtualConsoleFunctionBindings,
  assertVirtualConsoleShowBindings,
  normalizeVirtualConsole,
  VirtualConsoleBindingFixture,
} from './virtual-console.validation';

function getErrorCode(error: unknown): unknown {
  if (typeof error !== 'object' || error === null || !('code' in error)) {
    return undefined;
  }
  return error.code;
}

function isPostgresUniqueViolation(error: unknown): boolean {
  if (getErrorCode(error) === '23505') {
    return true;
  }
  if (typeof error !== 'object' || error === null || !('cause' in error)) {
    return false;
  }
  return getErrorCode(error.cause) === '23505';
}

type LoadedProjectFixture = NonNullable<LoadedProject['projectFixtures']>[number];
type LoadedProject3dObject = NonNullable<LoadedProject['project3dObjects']>[number];
type LoadedProjectFunction = NonNullable<LoadedProject['projectFunctions']>[number];

function occupiedPatchesFromFixtures(
  fixtures: {
    publicId?: string | null;
    startAddress: number;
    fixtureChannelMode?: { fixtureChannelAssignments: { channelNumber: number }[] } | null;
  }[],
  ignorePublicId?: string,
): OccupiedPatch[] {
  return fixtures.flatMap(fixture => {
    if (ignorePublicId !== undefined && fixture.publicId === ignorePublicId) {
      return [];
    }

    const mode = fixture.fixtureChannelMode;
    if (!mode) {
      return [];
    }

    return [{ startAddress: fixture.startAddress, channelCount: channelCountFromMode(mode) }];
  });
}

function bindingFixturesFromProject(
  fixtures: LoadedProject['projectFixtures'] | null | undefined,
): VirtualConsoleBindingFixture[] {
  return (fixtures ?? []).flatMap(fixture => {
    const publicId = fixture.publicId;
    const assignments = fixture.fixtureChannelMode?.fixtureChannelAssignments;
    if (!publicId || !assignments) {
      return [];
    }
    return [
      {
        publicId,
        channelAssignmentPublicIds: new Set(
          assignments.flatMap(assignment => (assignment.publicId ? [assignment.publicId] : [])),
        ),
      },
    ];
  });
}

function sortProjectFixtures(fixtures: LoadedProjectFixture[]): LoadedProjectFixture[] {
  return [...fixtures].sort(
    (left, right) =>
      left.startAddress - right.startAddress || (left.publicId ?? '').localeCompare(right.publicId ?? ''),
  );
}

function mapProjectFixtureToDto(fixture: LoadedProjectFixture) {
  const mode = fixture.fixtureChannelMode;
  if (!mode) {
    throw new ProjectFixtureNotFoundException(fixture.publicId ?? 'unknown');
  }
  return {
    publicId: fixture.publicId,
    createdAt: fixture.createdAt,
    updatedAt: fixture.updatedAt,
    startAddress: fixture.startAddress,
    transform: [...fixture.transform],
    fixture: fixture.fixture,
    channelMode: {
      publicId: mode.publicId,
      createdAt: mode.createdAt,
      updatedAt: mode.updatedAt,
      name: mode.name,
      fixtureChannelAssignments: mode.fixtureChannelAssignments.flatMap(assignment => {
        if (assignment.fixtureChannelDefinition === null) {
          return [];
        }

        const publicId = assignment.publicId;
        if (!publicId) {
          return [];
        }

        return [
          {
            publicId,
            channelNumber: assignment.channelNumber,
            fixtureChannelDefinition: {
              name: assignment.fixtureChannelDefinition.name,
              preset: assignment.fixtureChannelDefinition.preset,
              fixtureChannelRanges: [...assignment.fixtureChannelDefinition.fixtureChannelRanges]
                .sort((left, right) => left.dmxStart - right.dmxStart || left.dmxEnd - right.dmxEnd)
                .map(range => ({
                  dmxStart: range.dmxStart,
                  dmxEnd: range.dmxEnd,
                  description: range.description,
                })),
            },
          },
        ];
      }),
    },
  };
}

function sortProject3dObjects(objects: LoadedProject3dObject[]): LoadedProject3dObject[] {
  return [...objects].sort((left, right) => (left.publicId ?? '').localeCompare(right.publicId ?? ''));
}

function mapProject3dObjectToDto(object: LoadedProject3dObject) {
  const type = object.sceneObjectType;
  if (!type) {
    throw new Project3dObjectNotFoundException(object.publicId ?? 'unknown');
  }
  return {
    publicId: object.publicId,
    createdAt: object.createdAt,
    updatedAt: object.updatedAt,
    name: object.name,
    sizeX: object.sizeX ?? null,
    sizeY: object.sizeY ?? null,
    sizeZ: object.sizeZ ?? null,
    transform: [...object.transform],
    sceneObjectType: type,
  };
}

function withVirtualConsole<T extends { virtualConsole?: VirtualConsoleDocument | null }>(project: T) {
  return {
    ...project,
    virtualConsole: normalizeVirtualConsole(project.virtualConsole),
  };
}

function sortProjectFunctions(functions: LoadedProjectFunction[]): LoadedProjectFunction[] {
  return [...functions].sort((left, right) => left.name.localeCompare(right.name));
}

function mapProjectFunctionToDto(fn: LoadedProjectFunction) {
  return {
    publicId: fn.publicId,
    createdAt: fn.createdAt,
    updatedAt: fn.updatedAt,
    name: fn.name,
    type: fn.type,
    sequence: fn.properties.type === ProjectFunctionType.Sequence ? fn.properties.sequence : null,
    rgbMatrix: fn.properties.type === ProjectFunctionType.RgbMatrix ? fn.properties.rgbMatrix : null,
  };
}

function emptyProjectExtras() {
  return { projectFixtures: [], project3dObjects: [], projectFunctions: [] };
}

function mapProjectToDto(project: LoadedProject | undefined) {
  if (!project) {
    return undefined;
  }
  return withVirtualConsole({
    ...project,
    projectFixtures: sortProjectFixtures(project.projectFixtures).map(mapProjectFixtureToDto),
    project3dObjects: sortProject3dObjects(project.project3dObjects).map(mapProject3dObjectToDto),
    projectFunctions: sortProjectFunctions(project.projectFunctions).map(mapProjectFunctionToDto),
  });
}

@Injectable()
export class ProjectService {
  private activeProjectPublicId: string | null = null;

  public constructor(
    private readonly projectRepository: ProjectRepository,
    private readonly projectFixtureRepository: ProjectFixtureRepository,
    private readonly project3dObjectRepository: Project3dObjectRepository,
    private readonly projectFunctionRepository: ProjectFunctionRepository,
    private readonly sceneObjectTypeRepository: SceneObjectTypeRepository,
    private readonly eventEmitter: AppEventEmitter,
    private readonly fixtureRepository: FixtureRepository,
    private readonly fixtureChannelModeRepository: FixtureChannelModeRepository,
    private readonly midiMappingRepository: MidiMappingRepository,
  ) {}

  public async getAllProjects() {
    const projects = await this.projectRepository.findMany();
    return projects.map(project => withVirtualConsole({ ...project, ...emptyProjectExtras() }));
  }

  public async getSceneObjectTypes() {
    const types = await this.sceneObjectTypeRepository.findMany();
    return [...types].sort((left, right) => left.name.localeCompare(right.name));
  }

  public async getProjectByPublicId(publicId: string) {
    const project = await this.projectRepository.findOneByPublicIdWithFixtures(publicId);
    return mapProjectToDto(project ?? undefined);
  }

  /** Without the rest of the project: loading a large one blocks the event loop, and with it the DMX output. */
  public async getVirtualConsole(publicId: string): Promise<VirtualConsoleDocument | null> {
    const project = await this.projectRepository.findOneByPublicId(publicId);
    return project ? normalizeVirtualConsole(project.virtualConsole) : null;
  }

  public async activateProject(publicId: string) {
    const project = await this.projectRepository.findOneByPublicIdWithFixtures(publicId);
    if (!project) {
      throw new ProjectNotFoundException(publicId);
    }
    this.activeProjectPublicId = publicId;
    this.emitActiveProject(project.ioDevices);
    return mapProjectToDto(project);
  }

  /** Re-reads the active project after bulk changes (e.g. import) so the IO layer sees its current devices. */
  public async refreshActiveProject(): Promise<void> {
    if (!this.activeProjectPublicId) {
      return;
    }
    const project = await this.projectRepository.findOneByPublicId(this.activeProjectPublicId);
    if (!project) {
      this.activeProjectPublicId = null;
    }
    this.emitActiveProject(project?.ioDevices ?? []);
  }

  public async createProject(input: CreateProjectInput) {
    try {
      const created = await this.projectRepository.createOne(input);
      return created ? withVirtualConsole({ ...created, ...emptyProjectExtras() }) : created;
    } catch (error) {
      if (isPostgresUniqueViolation(error)) {
        throw new ProjectAlreadyExistsException(input.name);
      }
      throw error;
    }
  }

  public async updateProject(input: UpdateProjectInput) {
    try {
      const updated = await this.projectRepository.updateOneByPublicId(input.publicId, {
        name: input.name,
        ...optionalEnvironmentType(input),
        ...optionalRoomDimensions(input),
      });
      if (!updated) {
        throw new ProjectNotFoundException(input.publicId);
      }
      return withVirtualConsole({ ...updated, ...emptyProjectExtras() });
    } catch (error) {
      if (error instanceof ProjectNotFoundException) {
        throw error;
      }
      if (isPostgresUniqueViolation(error)) {
        throw new ProjectAlreadyExistsException(input.name);
      }
      throw error;
    }
  }

  public async updateProjectVirtualConsole(input: UpdateProjectVirtualConsoleInput) {
    assertValidVirtualConsole(input.virtualConsole);
    const project = await this.projectRepository.findOneByPublicIdWithFixtures(input.publicId);
    if (!project) {
      throw new ProjectNotFoundException(input.publicId);
    }
    assertVirtualConsoleChannelBindings(input.virtualConsole, bindingFixturesFromProject(project.projectFixtures));
    assertVirtualConsoleFunctionBindings(
      input.virtualConsole,
      new Set(project.projectFunctions.flatMap(fn => (fn.publicId ? [fn.publicId] : []))),
    );
    if (project.id) {
      assertVirtualConsoleShowBindings(input.virtualConsole, await this.projectRepository.showPublicIds(project.id));
    }
    const updated = await this.projectRepository.updateOneByPublicId(input.publicId, {
      virtualConsole: input.virtualConsole,
    });
    if (!updated) {
      throw new ProjectNotFoundException(input.publicId);
    }
    if (input.publicId === this.activeProjectPublicId) {
      this.refreshActiveVirtualConsole();
    }
    return withVirtualConsole({ ...updated, ...emptyProjectExtras() });
  }

  public async updateProjectIoDevices(input: UpdateProjectIoDevicesInput) {
    const mappingIds = midiMappingPublicIds(input.ioDevices);
    const existing = await this.midiMappingRepository.findExistingPublicIds(mappingIds);
    const unknown = mappingIds.find(publicId => !existing.has(publicId));
    if (unknown) {
      throw new MidiMappingNotFoundException(unknown);
    }
    const updated = await this.projectRepository.updateOneByPublicId(input.publicId, { ioDevices: input.ioDevices });
    if (!updated) {
      throw new ProjectNotFoundException(input.publicId);
    }
    if (input.publicId === this.activeProjectPublicId) {
      this.emitActiveProject(updated.ioDevices);
    }
    return withVirtualConsole({ ...updated, ...emptyProjectExtras() });
  }

  public async updateProjectMidiAnimations(input: UpdateProjectMidiAnimationsInput) {
    const updated = await this.projectRepository.updateOneByPublicId(input.publicId, {
      midiAnimations: input.midiAnimations,
    });
    if (!updated) {
      throw new ProjectNotFoundException(input.publicId);
    }
    return withVirtualConsole({ ...updated, ...emptyProjectExtras() });
  }

  public async deleteProjectByPublicId(publicId: string): Promise<{ publicId: string; deleted: boolean }> {
    const deleted = await this.projectRepository.deleteOneByPublicId(publicId);
    if (deleted && publicId === this.activeProjectPublicId) {
      this.activeProjectPublicId = null;
      this.emitActiveProject([]);
    }
    return { publicId, deleted };
  }

  public async addProjectFixture(input: AddProjectFixtureInput) {
    const project = await this.projectRepository.findOneByPublicId(input.projectPublicId);
    if (!project?.id) {
      throw new ProjectNotFoundException(input.projectPublicId);
    }

    const fixture = await this.fixtureRepository.findOneByPublicId(input.fixturePublicId);
    if (!fixture?.id) {
      throw new FixtureNotFoundException(input.fixturePublicId);
    }

    const mode = await this.loadChannelModeWithAssignments(input.channelModePublicId);
    if (!mode.id) {
      throw new ChannelModeNotFoundException(input.channelModePublicId);
    }
    assertChannelModeBelongsToFixture(mode, fixture.id);
    assertValidPatchAddress(input.startAddress, mode);
    const occupied = occupiedPatchesFromFixtures(await this.projectFixtureRepository.findManyByProjectId(project.id));
    assertNoPatchOverlap(input.startAddress, channelCountFromMode(mode), occupied);

    const created = await this.projectFixtureRepository.createOne({
      projectId: project.id,
      fixtureId: fixture.id,
      fixtureChannelModeId: mode.id,
      startAddress: input.startAddress,
      transform: identityTransform(),
    });
    if (!created?.publicId) {
      throw new ProjectFixtureNotFoundException(input.projectPublicId);
    }

    const loaded = await this.projectFixtureRepository.findOneByPublicId(created.publicId);
    if (!loaded) {
      throw new ProjectFixtureNotFoundException(created.publicId);
    }
    this.refreshActiveVirtualConsole();
    return mapProjectFixtureToDto(loaded as LoadedProjectFixture);
  }

  public async updateProjectFixture(input: UpdateProjectFixtureInput) {
    const existing = await this.projectFixtureRepository.findOneByPublicId(input.publicId);
    if (!existing?.id || !existing.fixtureId) {
      throw new ProjectFixtureNotFoundException(input.publicId);
    }

    const startAddress = input.startAddress ?? existing.startAddress;
    let fixtureChannelModeId = existing.fixtureChannelModeId;

    if (input.channelModePublicId !== undefined) {
      const mode = await this.loadChannelModeWithAssignments(input.channelModePublicId);
      if (!mode.id) {
        throw new ChannelModeNotFoundException(input.channelModePublicId);
      }
      assertChannelModeBelongsToFixture(mode, existing.fixtureId);
      fixtureChannelModeId = mode.id;
    }

    const modeForValidation = await this.loadChannelModeById(fixtureChannelModeId);
    assertValidPatchAddress(startAddress, modeForValidation);
    if (!existing.projectId) {
      throw new ProjectFixtureNotFoundException(input.publicId);
    }
    const occupied = occupiedPatchesFromFixtures(
      await this.projectFixtureRepository.findManyByProjectId(existing.projectId),
      existing.publicId ?? undefined,
    );
    assertNoPatchOverlap(startAddress, channelCountFromMode(modeForValidation), occupied);

    if (input.transform !== undefined) {
      assertValidTransform(input.transform);
    }

    const updated = await this.projectFixtureRepository.updateOneByPublicId(input.publicId, {
      startAddress,
      fixtureChannelModeId,
      ...(input.transform !== undefined ? { transform: input.transform } : {}),
    });
    if (!updated?.publicId) {
      throw new ProjectFixtureNotFoundException(input.publicId);
    }

    const loaded = await this.projectFixtureRepository.findOneByPublicId(updated.publicId);
    if (!loaded) {
      throw new ProjectFixtureNotFoundException(updated.publicId);
    }
    this.refreshActiveVirtualConsole();
    return mapProjectFixtureToDto(loaded as LoadedProjectFixture);
  }

  public async deleteProjectFixtureByPublicId(publicId: string): Promise<{ publicId: string; deleted: boolean }> {
    const deleted = await this.projectFixtureRepository.deleteOneByPublicId(publicId);
    if (deleted) {
      this.refreshActiveVirtualConsole();
    }
    return { publicId, deleted };
  }

  public async addProject3dObject(input: AddProject3dObjectInput) {
    const project = await this.projectRepository.findOneByPublicId(input.projectPublicId);
    if (!project?.id) {
      throw new ProjectNotFoundException(input.projectPublicId);
    }

    const type = await this.sceneObjectTypeRepository.findOneByPublicId(input.sceneObjectTypePublicId);
    if (!type?.id) {
      throw new SceneObjectTypeNotFoundException(input.sceneObjectTypePublicId);
    }

    const sizes = resolveSizesForType(type.isScalable, input, {
      sizeX: type.defaultSizeX,
      sizeY: type.defaultSizeY,
      sizeZ: type.defaultSizeZ,
    });
    const transform = input.transform ?? defaultTransformForObject(type.isScalable, sizes.sizeY);
    assertValidTransform(transform);

    const siblings = await this.project3dObjectRepository.listByProjectId(project.id);
    const name =
      input.name === undefined
        ? nextUniqueSceneObjectName(
            type.name,
            siblings.filter(sibling => sibling.sceneObjectTypeId === type.id).length,
            siblings.map(sibling => sibling.name),
          )
        : normalizeSceneObjectName(input.name);

    let created;
    try {
      created = await this.project3dObjectRepository.createOne({
        projectId: project.id,
        sceneObjectTypeId: type.id,
        name,
        sizeX: sizes.sizeX,
        sizeY: sizes.sizeY,
        sizeZ: sizes.sizeZ,
        transform,
      });
    } catch (error) {
      if (isPostgresUniqueViolation(error)) {
        throw new Project3dObjectNameExistsException(name);
      }
      throw error;
    }
    if (!created?.publicId) {
      throw new Project3dObjectNotFoundException(input.projectPublicId);
    }

    return this.loadProject3dObject(created.publicId);
  }

  public async updateProject3dObject(input: UpdateProject3dObjectInput) {
    const existing = await this.project3dObjectRepository.findOneByPublicId(input.publicId);
    if (!existing?.publicId) {
      throw new Project3dObjectNotFoundException(input.publicId);
    }

    const type = await this.sceneObjectTypeRepository.findOneById(existing.sceneObjectTypeId);
    if (!type) {
      throw new SceneObjectTypeNotFoundException(String(existing.sceneObjectTypeId));
    }
    const sizes = resolveSizesForType(
      type.isScalable,
      input,
      {
        sizeX: type.defaultSizeX,
        sizeY: type.defaultSizeY,
        sizeZ: type.defaultSizeZ,
      },
      {
        sizeX: existing.sizeX ?? null,
        sizeY: existing.sizeY ?? null,
        sizeZ: existing.sizeZ ?? null,
      },
    );
    const transform = input.transform ?? existing.transform;
    assertValidTransform(transform);

    const updatePayload: {
      sizeX: number | null;
      sizeY: number | null;
      sizeZ: number | null;
      transform: number[];
      name?: string;
    } = {
      sizeX: sizes.sizeX,
      sizeY: sizes.sizeY,
      sizeZ: sizes.sizeZ,
      transform,
    };
    if (input.name !== undefined) {
      updatePayload.name = normalizeSceneObjectName(input.name);
    }

    let updated;
    try {
      updated = await this.project3dObjectRepository.updateOneByPublicId(input.publicId, updatePayload);
    } catch (error) {
      if (isPostgresUniqueViolation(error)) {
        throw new Project3dObjectNameExistsException(updatePayload.name ?? existing.name);
      }
      throw error;
    }
    if (!updated?.publicId) {
      throw new Project3dObjectNotFoundException(input.publicId);
    }

    return this.loadProject3dObject(updated.publicId);
  }

  public async deleteProject3dObjectByPublicId(publicId: string): Promise<{ publicId: string; deleted: boolean }> {
    const deleted = await this.project3dObjectRepository.deleteOneByPublicId(publicId);
    return { publicId, deleted };
  }

  public async addProjectFunction(input: AddProjectFunctionInput) {
    const project = await this.projectRepository.findOneByPublicId(input.projectPublicId);
    if (!project?.id) {
      throw new ProjectNotFoundException(input.projectPublicId);
    }
    const name = input.name.trim();
    const properties = buildProjectFunctionProperties(input.type, input);
    let created;
    try {
      created = await this.projectFunctionRepository.createOne({
        projectId: project.id,
        name,
        type: input.type,
        properties,
      });
    } catch (error) {
      if (isPostgresUniqueViolation(error)) {
        throw new ProjectFunctionNameExistsException(name);
      }
      throw error;
    }
    if (!created?.publicId) {
      throw new ProjectFunctionNotFoundException(input.projectPublicId);
    }
    return mapProjectFunctionToDto(created);
  }

  public async updateProjectFunction(input: UpdateProjectFunctionInput) {
    const existing = await this.projectFunctionRepository.findOneByPublicId(input.publicId);
    if (!existing?.publicId) {
      throw new ProjectFunctionNotFoundException(input.publicId);
    }
    const updatePayload: { name?: string; properties?: typeof existing.properties } = {};
    if (input.name !== undefined) {
      updatePayload.name = input.name.trim();
    }
    if (input.sequence !== undefined || input.rgbMatrix !== undefined) {
      updatePayload.properties = buildProjectFunctionProperties(existing.type, input);
    }
    let updated;
    try {
      updated = await this.projectFunctionRepository.updateOneByPublicId(input.publicId, updatePayload);
    } catch (error) {
      if (isPostgresUniqueViolation(error)) {
        throw new ProjectFunctionNameExistsException(updatePayload.name ?? existing.name);
      }
      throw error;
    }
    if (!updated?.publicId) {
      throw new ProjectFunctionNotFoundException(input.publicId);
    }
    return mapProjectFunctionToDto(updated);
  }

  /** Every step of the pattern as row-major `#rrggbb` cell colours, for the editor preview. */
  public rgbMatrixPreview(look: RgbMatrixLook): string[][] {
    assertRgbMatrixLook(look);
    return rgbMatrixFrames(look).map(frame => frame.map(rgbToHex));
  }

  public async deleteProjectFunctionByPublicId(publicId: string): Promise<{ publicId: string; deleted: boolean }> {
    const deleted = await this.projectFunctionRepository.deleteByPublicIdAndUnbind(publicId);
    if (deleted) {
      this.eventEmitter.emit('function.deleted', { functionPublicId: publicId });
    }
    return { publicId, deleted };
  }

  private async loadProject3dObject(publicId: string) {
    const loaded = await this.project3dObjectRepository.findOneByPublicId(publicId);
    if (!loaded) {
      throw new Project3dObjectNotFoundException(publicId);
    }
    return mapProject3dObjectToDto(loaded as LoadedProject3dObject);
  }

  private async loadChannelModeWithAssignments(publicId: string) {
    const mode = await this.fixtureChannelModeRepository.findOneByPublicId(publicId);
    if (!mode?.id) {
      throw new ChannelModeNotFoundException(publicId);
    }
    return this.loadChannelModeById(mode.id);
  }

  private async loadChannelModeById(modeId: number) {
    const mode = await this.fixtureChannelModeRepository.findOneByIdWithAssignments(modeId);
    if (!mode?.id) {
      throw new ChannelModeNotFoundException(String(modeId));
    }
    return mode;
  }

  private emitActiveProject(devices: ProjectIoDevice[]): void {
    this.eventEmitter.emit('project.ioDevicesActivated', { devices });
    this.eventEmitter.emit('project.virtualConsoleUpdated', { projectPublicId: this.activeProjectPublicId });
  }

  /** Fixture patch changes only know the internal project id, so any change re-reads the active project. */
  private refreshActiveVirtualConsole(): void {
    if (this.activeProjectPublicId) {
      this.eventEmitter.emit('project.virtualConsoleUpdated', { projectPublicId: this.activeProjectPublicId });
    }
  }
}
