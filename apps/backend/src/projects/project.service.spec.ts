import { FixtureChannelPreset } from '@/fixtures/channel-presets';
import { VirtualConsoleControlTypeEnum } from '@/projects/virtual-console';
import { ChannelModeNotFoundException, FixtureNotFoundException } from '@/fixtures/fixture.exceptions';
import { FixtureChannelModeRepository } from '@/fixtures/repositories/fixture-channel-mode.repository';
import { FixtureRepository } from '@/fixtures/repositories/fixture.repository';
import { describe, expect, it, vi } from 'vitest';
import { identityTransform } from './project-3d-object.transform';
import { ProjectEnvironmentType } from './project-environment';
import { ProjectFunctionType, SequenceDirection, SequenceRunOrder } from './project-function';
import {
  InvalidProject3dObjectTransformException,
  InvalidVirtualConsoleException,
  Project3dObjectNameExistsException,
  Project3dObjectNotFoundException,
  ProjectAlreadyExistsException,
  ProjectFixtureNotFoundException,
  ProjectFunctionNameExistsException,
  ProjectFunctionNotFoundException,
  ProjectNotFoundException,
  SceneObjectNotScalableException,
  SceneObjectTypeNotFoundException,
} from './project.exceptions';
import { ProjectService } from './project.service';
import { Project3dObjectRepository } from './repositories/project-3d-object.repository';
import { ProjectFixtureRepository } from './repositories/project-fixture.repository';
import { ProjectFunctionRepository } from './repositories/project-function.repository';
import { MidiMappingRepository } from '@/midi-mappings/repositories/midi-mapping.repository';
import { ProjectRepository } from './repositories/project.repository';
import { SceneObjectTypeRepository } from './repositories/scene-object-type.repository';

function build() {
  const projectRepository = {
    findMany: vi.fn<() => Promise<unknown[]>>(),
    findOneByPublicId: vi.fn<() => Promise<unknown>>(),
    findOneByPublicIdWithFixtures: vi.fn<() => Promise<unknown>>(),
    createOne: vi.fn<() => Promise<unknown>>(),
    updateOneByPublicId: vi.fn<() => Promise<unknown>>(),
    deleteOneByPublicId: vi.fn<() => Promise<boolean>>(),
  };
  const projectFixtureRepository = {
    createOne: vi.fn(),
    findOneByPublicId: vi.fn(),
    findManyByProjectId: vi.fn().mockResolvedValue([]),
    updateOneByPublicId: vi.fn(),
    deleteOneByPublicId: vi.fn(),
  };
  const project3dObjectRepository = {
    createOne: vi.fn(),
    findOneByPublicId: vi.fn(),
    updateOneByPublicId: vi.fn(),
    deleteOneByPublicId: vi.fn(),
    listByProjectId: vi.fn().mockResolvedValue([]),
  };
  const sceneObjectTypeRepository = {
    findMany: vi.fn(),
    findOneByPublicId: vi.fn(),
    findOneById: vi.fn(),
  };
  const fixtureRepository = { findOneByPublicId: vi.fn() };
  const fixtureChannelModeRepository = {
    findOneByPublicId: vi.fn(),
    findOneByIdWithAssignments: vi.fn(),
  };
  const projectFunctionRepository = {
    createOne: vi.fn(),
    findOneByPublicId: vi.fn(),
    updateOneByPublicId: vi.fn(),
    deleteByPublicIdAndUnbind: vi.fn(),
    listByProjectId: vi.fn().mockResolvedValue([]),
  };
  const eventEmitter = { emit: vi.fn(), on: vi.fn() };
  const midiMappingRepository = { findExistingPublicIds: vi.fn().mockResolvedValue(new Set()) };
  const service = new ProjectService(
    projectRepository as unknown as ProjectRepository,
    projectFixtureRepository as unknown as ProjectFixtureRepository,
    project3dObjectRepository as unknown as Project3dObjectRepository,
    projectFunctionRepository as unknown as ProjectFunctionRepository,
    sceneObjectTypeRepository as unknown as SceneObjectTypeRepository,
    eventEmitter as never,
    fixtureRepository as unknown as FixtureRepository,
    fixtureChannelModeRepository as unknown as FixtureChannelModeRepository,
    midiMappingRepository as unknown as MidiMappingRepository,
  );
  return {
    service,
    projectRepository,
    projectFixtureRepository,
    project3dObjectRepository,
    projectFunctionRepository,
    sceneObjectTypeRepository,
    fixtureRepository,
    fixtureChannelModeRepository,
    eventEmitter,
  };
}

const functionSequence = {
  direction: SequenceDirection.Forward,
  runOrder: SequenceRunOrder.Loop,
  steps: [{ fadeIn: 0, hold: 0, fadeOut: 0, dmxValues: [] as { channel: number; value: number }[] }],
};

describe('ProjectService', () => {
  it('getAllProjects delegates to repository and returns empty projectFixtures', async () => {
    const { service, projectRepository } = build();
    projectRepository.findMany.mockResolvedValue([{ publicId: 'p', name: 'x' }]);
    const result = await service.getAllProjects();
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({ publicId: 'p', name: 'x', projectFixtures: [], project3dObjects: [] });
    expect(result[0]?.virtualConsole).toMatchObject({ schemaVersion: 1, width: 1280, height: 720 });
  });

  it('getProjectByPublicId delegates', async () => {
    const { service, projectRepository } = build();
    projectRepository.findOneByPublicIdWithFixtures.mockResolvedValue({
      publicId: 'p',
      name: 'x',
      projectFixtures: [],
      project3dObjects: [],
      projectFunctions: [],
    });
    expect(await service.getProjectByPublicId('id')).toMatchObject({
      publicId: 'p',
      name: 'x',
      projectFixtures: [],
      project3dObjects: [],
    });
    expect((await service.getProjectByPublicId('id'))?.virtualConsole).toMatchObject({
      schemaVersion: 1,
      width: 1280,
      height: 720,
    });
  });

  it('createProject delegates', async () => {
    const { service, projectRepository } = build();
    projectRepository.createOne.mockResolvedValue({ publicId: 'p', name: 'x' });
    const created = await service.createProject({ name: 'x' });
    expect(created).toMatchObject({ publicId: 'p', name: 'x', projectFixtures: [], project3dObjects: [] });
    expect(created && 'virtualConsole' in created ? created.virtualConsole : undefined).toMatchObject({
      schemaVersion: 1,
      width: 1280,
      height: 720,
    });
  });

  it('createProject maps unique violation to PROJECT_ALREADY_EXISTS', async () => {
    const { service, projectRepository } = build();
    projectRepository.createOne.mockRejectedValue(Object.assign(new Error('unique'), { code: '23505' }));
    await expect(service.createProject({ name: 'x' })).rejects.toBeInstanceOf(ProjectAlreadyExistsException);
  });

  it('createProject maps nested unique violation to PROJECT_ALREADY_EXISTS', async () => {
    const { service, projectRepository } = build();
    projectRepository.createOne.mockRejectedValue(Object.assign(new Error('unique'), { cause: { code: '23505' } }));
    await expect(service.createProject({ name: 'x' })).rejects.toBeInstanceOf(ProjectAlreadyExistsException);
  });

  it('createProject rethrows other errors', async () => {
    const { service, projectRepository } = build();
    const error = new Error('db');
    projectRepository.createOne.mockRejectedValue(error);
    await expect(service.createProject({ name: 'x' })).rejects.toBe(error);
  });

  it('updateProject updates name by publicId', async () => {
    const { service, projectRepository } = build();
    projectRepository.updateOneByPublicId.mockResolvedValue({ name: 'new' });
    const result = await service.updateProject({ publicId: 'p', name: 'new' });
    expect(projectRepository.updateOneByPublicId).toHaveBeenCalledWith('p', { name: 'new' });
    expect(result).toMatchObject({ name: 'new', projectFixtures: [], project3dObjects: [] });
    expect(result.virtualConsole).toMatchObject({ schemaVersion: 1, width: 1280, height: 720 });
  });

  it('updateProjectVirtualConsole persists a valid document', async () => {
    const { service, projectRepository } = build();
    const virtualConsole = {
      schemaVersion: 1 as const,
      width: 1280,
      height: 720,
      pages: [{ id: '11111111-1111-4111-8111-111111111111', name: 'Page 1', controls: [] }],
    };
    projectRepository.findOneByPublicIdWithFixtures.mockResolvedValue({
      publicId: 'p',
      projectFixtures: [],
      projectFunctions: [],
    });
    projectRepository.updateOneByPublicId.mockResolvedValue({ publicId: 'p', virtualConsole });
    const result = await service.updateProjectVirtualConsole({ publicId: 'p', virtualConsole });
    expect(projectRepository.updateOneByPublicId).toHaveBeenCalledWith('p', { virtualConsole });
    expect(result).toEqual({
      publicId: 'p',
      virtualConsole,
      projectFixtures: [],
      project3dObjects: [],
      projectFunctions: [],
    });
  });

  it('updateProjectVirtualConsole rejects a binding that is not on the fixture mode', async () => {
    const { service, projectRepository } = build();
    const fixtureId = '55555555-5555-4555-8555-555555555555';
    const assignmentId = '66666666-6666-4666-8666-666666666666';
    const otherAssignmentId = '77777777-7777-4777-8777-777777777777';
    const virtualConsole = {
      schemaVersion: 1 as const,
      width: 1280,
      height: 720,
      pages: [
        {
          id: '11111111-1111-4111-8111-111111111111',
          name: 'Page 1',
          controls: [
            {
              id: '44444444-4444-4444-8444-444444444444',
              type: VirtualConsoleControlTypeEnum.button,
              x: 0,
              y: 0,
              width: 80,
              height: 40,
              label: 'Go',
              backgroundColor: '#444444',
              foregroundColor: '#ffffff',
              channelBindings: [{ projectFixturePublicId: fixtureId, channelAssignmentPublicId: assignmentId }],
            },
          ],
        },
      ],
    };
    projectRepository.findOneByPublicIdWithFixtures.mockResolvedValue({
      publicId: 'p',
      projectFixtures: [
        {
          publicId: fixtureId,
          fixtureChannelMode: { fixtureChannelAssignments: [{ publicId: assignmentId }] },
        },
      ],
      projectFunctions: [],
    });
    projectRepository.updateOneByPublicId.mockResolvedValue({ publicId: 'p', virtualConsole });
    await expect(service.updateProjectVirtualConsole({ publicId: 'p', virtualConsole })).resolves.toMatchObject({
      publicId: 'p',
    });

    const bindings = virtualConsole.pages[0]?.controls[0]?.channelBindings;
    if (!bindings) {
      throw new Error('expected channel bindings');
    }
    bindings.splice(0, 1, {
      projectFixturePublicId: fixtureId,
      channelAssignmentPublicId: otherAssignmentId,
    });
    await expect(service.updateProjectVirtualConsole({ publicId: 'p', virtualConsole })).rejects.toBeInstanceOf(
      InvalidVirtualConsoleException,
    );

    bindings.splice(0, 1, {
      projectFixturePublicId: otherAssignmentId,
      channelAssignmentPublicId: assignmentId,
    });
    await expect(service.updateProjectVirtualConsole({ publicId: 'p', virtualConsole })).rejects.toBeInstanceOf(
      InvalidVirtualConsoleException,
    );
  });

  it('updateProjectVirtualConsole throws PROJECT_NOT_FOUND when missing', async () => {
    const { service, projectRepository } = build();
    projectRepository.updateOneByPublicId.mockResolvedValue(undefined);
    await expect(
      service.updateProjectVirtualConsole({
        publicId: 'p',
        virtualConsole: {
          schemaVersion: 1,
          width: 1280,
          height: 720,
          pages: [{ id: '11111111-1111-4111-8111-111111111111', name: 'Page 1', controls: [] }],
        },
      }),
    ).rejects.toBeInstanceOf(ProjectNotFoundException);
  });

  it('updateProject patches room dimensions when provided', async () => {
    const { service, projectRepository } = build();
    projectRepository.updateOneByPublicId.mockResolvedValue({ name: 'new', roomWidth: 12 });
    await service.updateProject({
      publicId: 'p',
      name: 'new',
      environmentType: ProjectEnvironmentType.Room,
      roomWidth: 12,
      roomLength: 9,
      roomHeight: 4,
    });
    expect(projectRepository.updateOneByPublicId).toHaveBeenCalledWith('p', {
      name: 'new',
      environmentType: ProjectEnvironmentType.Room,
      roomWidth: 12,
      roomLength: 9,
      roomHeight: 4,
    });
  });

  it('updateProject throws PROJECT_NOT_FOUND when missing', async () => {
    const { service, projectRepository } = build();
    projectRepository.updateOneByPublicId.mockResolvedValue(undefined);
    await expect(service.updateProject({ publicId: 'p', name: 'new' })).rejects.toBeInstanceOf(
      ProjectNotFoundException,
    );
  });

  it('updateProject maps unique violation to PROJECT_ALREADY_EXISTS', async () => {
    const { service, projectRepository } = build();
    projectRepository.updateOneByPublicId.mockRejectedValue(Object.assign(new Error('unique'), { code: '23505' }));
    await expect(service.updateProject({ publicId: 'p', name: 'new' })).rejects.toBeInstanceOf(
      ProjectAlreadyExistsException,
    );
  });

  it('deleteProjectByPublicId returns publicId and deleted flag', async () => {
    const { service, projectRepository } = build();
    projectRepository.deleteOneByPublicId.mockResolvedValue(true);
    expect(await service.deleteProjectByPublicId('p')).toEqual({ publicId: 'p', deleted: true });
    projectRepository.deleteOneByPublicId.mockResolvedValue(false);
    expect(await service.deleteProjectByPublicId('p')).toEqual({ publicId: 'p', deleted: false });
  });

  it('addProject3dObject creates a scalable box with default size and floor transform', async () => {
    const { service, projectRepository, sceneObjectTypeRepository, project3dObjectRepository } = build();
    projectRepository.findOneByPublicId.mockResolvedValue({ id: 1, publicId: 'p' });
    sceneObjectTypeRepository.findOneByPublicId.mockResolvedValue({
      id: 2,
      publicId: 'type',
      name: 'Box',
      isScalable: true,
      defaultSizeX: 2,
      defaultSizeY: 0.5,
      defaultSizeZ: 1,
    });
    project3dObjectRepository.createOne.mockResolvedValue({ publicId: 'o' });
    const loaded = {
      publicId: 'o',
      name: 'Box 1',
      createdAt: new Date('2024-01-01T00:00:00.000Z'),
      updatedAt: new Date('2024-01-01T00:00:00.000Z'),
      sizeX: 2,
      sizeY: 0.5,
      sizeZ: 1,
      transform: identityTransform(0, 0.25, 0),
      sceneObjectType: { publicId: 'type', isScalable: true, name: 'Box' },
    };
    project3dObjectRepository.findOneByPublicId.mockResolvedValue(loaded);

    await expect(
      service.addProject3dObject({
        projectPublicId: 'p',
        sceneObjectTypePublicId: 'type',
      }),
    ).resolves.toMatchObject({
      publicId: 'o',
      name: 'Box 1',
      sizeX: 2,
      sizeY: 0.5,
      sizeZ: 1,
      transform: identityTransform(0, 0.25, 0),
    });
    expect(project3dObjectRepository.listByProjectId).toHaveBeenCalledWith(1);
    expect(project3dObjectRepository.createOne).toHaveBeenCalledWith({
      projectId: 1,
      sceneObjectTypeId: 2,
      name: 'Box 1',
      sizeX: 2,
      sizeY: 0.5,
      sizeZ: 1,
      transform: identityTransform(0, 0.25, 0),
    });
  });

  it('addProject3dObject assigns Box 2 when Box 1 already exists', async () => {
    const { service, projectRepository, sceneObjectTypeRepository, project3dObjectRepository } = build();
    projectRepository.findOneByPublicId.mockResolvedValue({ id: 1, publicId: 'p' });
    sceneObjectTypeRepository.findOneByPublicId.mockResolvedValue({
      id: 2,
      publicId: 'type',
      name: 'Box',
      isScalable: true,
      defaultSizeX: 2,
      defaultSizeY: 0.5,
      defaultSizeZ: 1,
    });
    project3dObjectRepository.listByProjectId.mockResolvedValue([{ sceneObjectTypeId: 2, name: 'Box 1' }]);
    project3dObjectRepository.createOne.mockResolvedValue({ publicId: 'o2' });
    project3dObjectRepository.findOneByPublicId.mockResolvedValue({
      publicId: 'o2',
      name: 'Box 2',
      createdAt: new Date('2024-01-01T00:00:00.000Z'),
      updatedAt: new Date('2024-01-01T00:00:00.000Z'),
      sizeX: 2,
      sizeY: 0.5,
      sizeZ: 1,
      transform: identityTransform(0, 0.25, 0),
      sceneObjectType: { publicId: 'type', isScalable: true, name: 'Box' },
    });

    await service.addProject3dObject({
      projectPublicId: 'p',
      sceneObjectTypePublicId: 'type',
    });

    expect(project3dObjectRepository.createOne).toHaveBeenCalledWith(expect.objectContaining({ name: 'Box 2' }));
  });

  it('addProject3dObject maps unique violation to PROJECT_3D_OBJECT_NAME_EXISTS', async () => {
    const { service, projectRepository, sceneObjectTypeRepository, project3dObjectRepository } = build();
    projectRepository.findOneByPublicId.mockResolvedValue({ id: 1, publicId: 'p' });
    sceneObjectTypeRepository.findOneByPublicId.mockResolvedValue({
      id: 2,
      publicId: 'type',
      name: 'Box',
      isScalable: true,
      defaultSizeX: 2,
      defaultSizeY: 0.5,
      defaultSizeZ: 1,
    });
    project3dObjectRepository.createOne.mockRejectedValue(Object.assign(new Error('unique'), { code: '23505' }));

    await expect(
      service.addProject3dObject({
        projectPublicId: 'p',
        sceneObjectTypePublicId: 'type',
        name: 'Box 1',
      }),
    ).rejects.toBeInstanceOf(Project3dObjectNameExistsException);
  });

  it('updateProject3dObject throws PROJECT_3D_OBJECT_NAME_EXISTS on duplicate rename', async () => {
    const { service, sceneObjectTypeRepository, project3dObjectRepository } = build();
    project3dObjectRepository.findOneByPublicId.mockResolvedValue({
      publicId: 'o',
      sceneObjectTypeId: 2,
      name: 'Box 1',
      sizeX: 2,
      sizeY: 0.5,
      sizeZ: 1,
      transform: identityTransform(0, 0.25, 0),
    });
    sceneObjectTypeRepository.findOneById.mockResolvedValue({
      id: 2,
      publicId: 'type',
      name: 'Box',
      isScalable: true,
      defaultSizeX: 2,
      defaultSizeY: 0.5,
      defaultSizeZ: 1,
    });
    project3dObjectRepository.listByProjectId.mockResolvedValue([{ sceneObjectTypeId: 2, name: 'Box 2' }]);
    project3dObjectRepository.updateOneByPublicId.mockRejectedValue(
      Object.assign(new Error('unique'), { code: '23505' }),
    );

    await expect(
      service.updateProject3dObject({
        publicId: 'o',
        name: 'Box 2',
      }),
    ).rejects.toBeInstanceOf(Project3dObjectNameExistsException);
  });

  it('getSceneObjectTypes sorts types by name', async () => {
    const { service, sceneObjectTypeRepository } = build();
    sceneObjectTypeRepository.findMany.mockResolvedValue([{ name: 'Zebra' }, { name: 'Alpha' }]);
    expect(await service.getSceneObjectTypes()).toEqual([{ name: 'Alpha' }, { name: 'Zebra' }]);
  });

  it('GIVEN a project WHEN only its console is read THEN the fixtures and functions are not loaded', async () => {
    const { service, projectRepository } = build();
    projectRepository.findOneByPublicId.mockResolvedValue({ publicId: 'p', name: 'Show' });

    expect(await service.getVirtualConsole('p')).toMatchObject({ schemaVersion: 1, width: 1280, height: 720 });
    expect(projectRepository.findOneByPublicIdWithFixtures).not.toHaveBeenCalled();
  });

  it('getProjectByPublicId returns undefined when missing', async () => {
    const { service, projectRepository } = build();
    projectRepository.findOneByPublicIdWithFixtures.mockResolvedValue(null);
    expect(await service.getProjectByPublicId('missing')).toBeUndefined();
  });

  it('getProjectByPublicId maps fixtures and skips null channel definitions', async () => {
    const { service, projectRepository } = build();
    projectRepository.findOneByPublicIdWithFixtures.mockResolvedValue({
      publicId: 'p',
      name: 'Show',
      projectFixtures: [
        {
          publicId: 'pf-1',
          startAddress: 1,
          transform: identityTransform(),
          createdAt: new Date('2024-01-01T00:00:00.000Z'),
          updatedAt: new Date('2024-01-01T00:00:00.000Z'),
          fixture: { publicId: 'f-1' },
          fixtureChannelMode: {
            publicId: 'm-1',
            name: '4ch',
            createdAt: new Date('2024-01-01T00:00:00.000Z'),
            updatedAt: new Date('2024-01-01T00:00:00.000Z'),
            fixtureChannelAssignments: [
              {
                channelNumber: 1,
                publicId: 'a-1',
                fixtureChannelDefinition: {
                  name: 'Dimmer',
                  preset: FixtureChannelPreset.IntensityDimmer,
                  fixtureChannelRanges: [
                    { dmxStart: 10, dmxEnd: 20, description: 'narrow' },
                    { dmxStart: 0, dmxEnd: 255, description: 'Dimmer 0-100%' },
                  ],
                },
              },
              {
                channelNumber: 2,
                fixtureChannelDefinition: null,
              },
            ],
          },
        },
      ],
      project3dObjects: [],
      projectFunctions: [],
    });
    expect(await service.getProjectByPublicId('p')).toMatchObject({
      projectFixtures: [
        {
          publicId: 'pf-1',
          transform: identityTransform(),
          channelMode: {
            fixtureChannelAssignments: [
              {
                channelNumber: 1,
                fixtureChannelDefinition: {
                  fixtureChannelRanges: [
                    { dmxStart: 0, dmxEnd: 255, description: 'Dimmer 0-100%' },
                    { dmxStart: 10, dmxEnd: 20, description: 'narrow' },
                  ],
                },
              },
            ],
          },
        },
      ],
    });
  });

  it('addProjectFixture creates and returns a mapped fixture', async () => {
    const { service, projectRepository, fixtureRepository, fixtureChannelModeRepository, projectFixtureRepository } =
      build();
    projectRepository.findOneByPublicId.mockResolvedValue({ id: 1, publicId: 'p' });
    fixtureRepository.findOneByPublicId.mockResolvedValue({ id: 2, publicId: 'f-1' });
    fixtureChannelModeRepository.findOneByPublicId.mockResolvedValue({ id: 3, publicId: 'm-1' });
    fixtureChannelModeRepository.findOneByIdWithAssignments.mockResolvedValue({
      id: 3,
      publicId: 'm-1',
      fixtureId: 2,
      fixtureChannelAssignments: [
        { channelNumber: 1, fixtureChannelDefinition: { preset: FixtureChannelPreset.IntensityDimmer } },
      ],
    });
    projectFixtureRepository.createOne.mockResolvedValue({ publicId: 'pf-1' });
    projectFixtureRepository.findOneByPublicId.mockResolvedValue({
      publicId: 'pf-1',
      startAddress: 1,
      transform: identityTransform(),
      createdAt: new Date('2024-01-01T00:00:00.000Z'),
      updatedAt: new Date('2024-01-01T00:00:00.000Z'),
      fixture: { publicId: 'f-1' },
      fixtureChannelMode: {
        publicId: 'm-1',
        name: '4ch',
        createdAt: new Date('2024-01-01T00:00:00.000Z'),
        updatedAt: new Date('2024-01-01T00:00:00.000Z'),
        fixtureChannelAssignments: [],
      },
    });

    await expect(
      service.addProjectFixture({
        projectPublicId: 'p',
        fixturePublicId: 'f-1',
        channelModePublicId: 'm-1',
        startAddress: 1,
      }),
    ).resolves.toMatchObject({ publicId: 'pf-1', startAddress: 1, transform: identityTransform() });
    expect(projectFixtureRepository.createOne).toHaveBeenCalledWith(
      expect.objectContaining({ transform: identityTransform() }),
    );
  });

  it('addProjectFixture throws when project is missing', async () => {
    const { service, projectRepository } = build();
    projectRepository.findOneByPublicId.mockResolvedValue(undefined);
    await expect(
      service.addProjectFixture({
        projectPublicId: 'p',
        fixturePublicId: 'f-1',
        channelModePublicId: 'm-1',
        startAddress: 1,
      }),
    ).rejects.toBeInstanceOf(ProjectNotFoundException);
  });

  it('addProjectFixture throws when fixture is missing', async () => {
    const { service, projectRepository, fixtureRepository } = build();
    projectRepository.findOneByPublicId.mockResolvedValue({ id: 1, publicId: 'p' });
    fixtureRepository.findOneByPublicId.mockResolvedValue(undefined);
    await expect(
      service.addProjectFixture({
        projectPublicId: 'p',
        fixturePublicId: 'f-1',
        channelModePublicId: 'm-1',
        startAddress: 1,
      }),
    ).rejects.toBeInstanceOf(FixtureNotFoundException);
  });

  it('updateProjectFixture changes channel mode and keeps existing start address', async () => {
    const { service, projectFixtureRepository, fixtureChannelModeRepository } = build();
    projectFixtureRepository.findOneByPublicId.mockResolvedValue({
      id: 1,
      publicId: 'pf-1',
      projectId: 10,
      fixtureId: 2,
      fixtureChannelModeId: 3,
      startAddress: 5,
    });
    fixtureChannelModeRepository.findOneByIdWithAssignments.mockResolvedValue({
      id: 4,
      publicId: 'm-2',
      fixtureId: 2,
      fixtureChannelAssignments: [
        { channelNumber: 1, fixtureChannelDefinition: { preset: FixtureChannelPreset.IntensityDimmer } },
      ],
    });
    projectFixtureRepository.updateOneByPublicId.mockResolvedValue({ publicId: 'pf-1' });
    projectFixtureRepository.findOneByPublicId
      .mockResolvedValueOnce({
        id: 1,
        publicId: 'pf-1',
        projectId: 10,
        fixtureId: 2,
        fixtureChannelModeId: 3,
        startAddress: 5,
      })
      .mockResolvedValueOnce({
        publicId: 'pf-1',
        startAddress: 5,
        transform: identityTransform(),
        createdAt: new Date('2024-01-01T00:00:00.000Z'),
        updatedAt: new Date('2024-01-01T00:00:00.000Z'),
        fixture: { publicId: 'f-1' },
        fixtureChannelMode: {
          publicId: 'm-2',
          name: '2ch',
          createdAt: new Date('2024-01-01T00:00:00.000Z'),
          updatedAt: new Date('2024-01-01T00:00:00.000Z'),
          fixtureChannelAssignments: [],
        },
      });
    fixtureChannelModeRepository.findOneByPublicId.mockResolvedValue({ id: 4, publicId: 'm-2' });

    await expect(
      service.updateProjectFixture({
        publicId: 'pf-1',
        channelModePublicId: 'm-2',
      }),
    ).resolves.toMatchObject({ publicId: 'pf-1', startAddress: 5 });
    expect(projectFixtureRepository.updateOneByPublicId).toHaveBeenCalledWith('pf-1', {
      startAddress: 5,
      fixtureChannelModeId: 4,
    });
  });

  it('updateProjectFixture persists a valid transform', async () => {
    const { service, projectFixtureRepository, fixtureChannelModeRepository } = build();
    const pose = identityTransform(1, 2, 3);
    projectFixtureRepository.findOneByPublicId
      .mockResolvedValueOnce({
        id: 1,
        publicId: 'pf-1',
        projectId: 10,
        fixtureId: 2,
        fixtureChannelModeId: 3,
        startAddress: 5,
      })
      .mockResolvedValueOnce({
        publicId: 'pf-1',
        startAddress: 5,
        transform: pose,
        createdAt: new Date('2024-01-01T00:00:00.000Z'),
        updatedAt: new Date('2024-01-01T00:00:00.000Z'),
        fixture: { publicId: 'f-1' },
        fixtureChannelMode: {
          publicId: 'm-1',
          name: '4ch',
          createdAt: new Date('2024-01-01T00:00:00.000Z'),
          updatedAt: new Date('2024-01-01T00:00:00.000Z'),
          fixtureChannelAssignments: [],
        },
      });
    fixtureChannelModeRepository.findOneByIdWithAssignments.mockResolvedValue({
      id: 3,
      publicId: 'm-1',
      fixtureId: 2,
      fixtureChannelAssignments: [
        { channelNumber: 1, fixtureChannelDefinition: { preset: FixtureChannelPreset.IntensityDimmer } },
      ],
    });
    projectFixtureRepository.updateOneByPublicId.mockResolvedValue({ publicId: 'pf-1' });

    await expect(service.updateProjectFixture({ publicId: 'pf-1', transform: pose })).resolves.toMatchObject({
      publicId: 'pf-1',
      transform: pose,
    });
    expect(projectFixtureRepository.updateOneByPublicId).toHaveBeenCalledWith('pf-1', {
      startAddress: 5,
      fixtureChannelModeId: 3,
      transform: pose,
    });
  });

  it('updateProjectFixture rejects a transform that is not 16 finite numbers', async () => {
    const { service, projectFixtureRepository, fixtureChannelModeRepository } = build();
    projectFixtureRepository.findOneByPublicId.mockResolvedValue({
      id: 1,
      publicId: 'pf-1',
      projectId: 10,
      fixtureId: 2,
      fixtureChannelModeId: 3,
      startAddress: 5,
    });
    fixtureChannelModeRepository.findOneByIdWithAssignments.mockResolvedValue({
      id: 3,
      publicId: 'm-1',
      fixtureId: 2,
      fixtureChannelAssignments: [
        { channelNumber: 1, fixtureChannelDefinition: { preset: FixtureChannelPreset.IntensityDimmer } },
      ],
    });

    await expect(service.updateProjectFixture({ publicId: 'pf-1', transform: [1, 0, 0, 1] })).rejects.toBeInstanceOf(
      InvalidProject3dObjectTransformException,
    );
  });

  it('updateProjectFixture throws when instance is missing', async () => {
    const { service, projectFixtureRepository } = build();
    projectFixtureRepository.findOneByPublicId.mockResolvedValue(undefined);
    await expect(service.updateProjectFixture({ publicId: 'pf-1', startAddress: 1 })).rejects.toBeInstanceOf(
      ProjectFixtureNotFoundException,
    );
  });

  it('deleteProjectFixtureByPublicId returns deleted flag', async () => {
    const { service, projectFixtureRepository } = build();
    projectFixtureRepository.deleteOneByPublicId.mockResolvedValue(true);
    expect(await service.deleteProjectFixtureByPublicId('pf-1')).toEqual({ publicId: 'pf-1', deleted: true });
  });

  it('deleteProject3dObjectByPublicId returns deleted flag', async () => {
    const { service, project3dObjectRepository } = build();
    project3dObjectRepository.deleteOneByPublicId.mockResolvedValue(false);
    expect(await service.deleteProject3dObjectByPublicId('o-1')).toEqual({ publicId: 'o-1', deleted: false });
  });

  it('updateProject3dObject updates sizes without renaming', async () => {
    const { service, sceneObjectTypeRepository, project3dObjectRepository } = build();
    const existing = {
      publicId: 'o',
      sceneObjectTypeId: 2,
      name: 'Box 1',
      sizeX: 2,
      sizeY: 0.5,
      sizeZ: 1,
      transform: identityTransform(0, 0.25, 0),
    };
    const loaded = {
      publicId: 'o',
      name: 'Box 1',
      createdAt: new Date('2024-01-01T00:00:00.000Z'),
      updatedAt: new Date('2024-01-01T00:00:00.000Z'),
      sizeX: 3,
      sizeY: 0.5,
      sizeZ: 1,
      transform: identityTransform(0, 0.25, 0),
      sceneObjectType: { publicId: 'type', name: 'Box', isScalable: true },
    };
    project3dObjectRepository.findOneByPublicId.mockResolvedValueOnce(existing).mockResolvedValueOnce(loaded);
    sceneObjectTypeRepository.findOneById.mockResolvedValue({
      id: 2,
      publicId: 'type',
      name: 'Box',
      isScalable: true,
      defaultSizeX: 2,
      defaultSizeY: 0.5,
      defaultSizeZ: 1,
    });
    project3dObjectRepository.updateOneByPublicId.mockResolvedValue({ publicId: 'o' });

    await expect(service.updateProject3dObject({ publicId: 'o', sizeX: 3 })).resolves.toMatchObject({
      publicId: 'o',
      sizeX: 3,
    });
  });

  it('updateProject3dObject throws when scene object type is missing', async () => {
    const { service, sceneObjectTypeRepository, project3dObjectRepository } = build();
    project3dObjectRepository.findOneByPublicId.mockResolvedValue({
      publicId: 'o',
      sceneObjectTypeId: 99,
      name: 'Box 1',
      transform: identityTransform(),
    });
    sceneObjectTypeRepository.findOneById.mockResolvedValue(undefined);
    await expect(service.updateProject3dObject({ publicId: 'o', sizeX: 3 })).rejects.toBeInstanceOf(
      SceneObjectTypeNotFoundException,
    );
  });

  it('updateProject3dObject throws when updated row is missing', async () => {
    const { service, sceneObjectTypeRepository, project3dObjectRepository } = build();
    project3dObjectRepository.findOneByPublicId.mockResolvedValue({
      publicId: 'o',
      sceneObjectTypeId: 2,
      name: 'Box 1',
      sizeX: 2,
      sizeY: 0.5,
      sizeZ: 1,
      transform: identityTransform(),
    });
    sceneObjectTypeRepository.findOneById.mockResolvedValue({
      id: 2,
      isScalable: true,
      defaultSizeX: 2,
      defaultSizeY: 0.5,
      defaultSizeZ: 1,
    });
    project3dObjectRepository.updateOneByPublicId.mockResolvedValue(undefined);
    await expect(service.updateProject3dObject({ publicId: 'o', sizeX: 3 })).rejects.toBeInstanceOf(
      Project3dObjectNotFoundException,
    );
  });

  it('updateProject rethrows ProjectNotFoundException', async () => {
    const { service, projectRepository } = build();
    const error = new ProjectNotFoundException('p');
    projectRepository.updateOneByPublicId.mockRejectedValue(error);
    await expect(service.updateProject({ publicId: 'p', name: 'new' })).rejects.toBe(error);
  });

  it('updateProject rethrows non-unique errors', async () => {
    const { service, projectRepository } = build();
    const error = new Error('db');
    projectRepository.updateOneByPublicId.mockRejectedValue(error);
    await expect(service.updateProject({ publicId: 'p', name: 'new' })).rejects.toBe(error);
  });

  it('addProjectFixture throws when channel mode publicId lookup has no id', async () => {
    const { service, projectRepository, fixtureRepository, fixtureChannelModeRepository } = build();
    projectRepository.findOneByPublicId.mockResolvedValue({ id: 1, publicId: 'p' });
    fixtureRepository.findOneByPublicId.mockResolvedValue({ id: 2, publicId: 'f-1' });
    fixtureChannelModeRepository.findOneByPublicId.mockResolvedValue({ publicId: 'm-1' });
    await expect(
      service.addProjectFixture({
        projectPublicId: 'p',
        fixturePublicId: 'f-1',
        channelModePublicId: 'm-1',
        startAddress: 1,
      }),
    ).rejects.toBeInstanceOf(ChannelModeNotFoundException);
  });

  it('addProjectFunction stores a trimmed name and returns the sequence', async () => {
    const { service, projectRepository, projectFunctionRepository } = build();
    projectRepository.findOneByPublicId.mockResolvedValue({ id: 4, publicId: 'p' });
    projectFunctionRepository.createOne.mockResolvedValue({
      publicId: 'fn',
      name: 'Pulse',
      type: ProjectFunctionType.Sequence,
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      updatedAt: new Date('2026-01-01T00:00:00.000Z'),
      properties: { type: ProjectFunctionType.Sequence, sequence: functionSequence },
    });
    await expect(
      service.addProjectFunction({
        projectPublicId: 'p',
        name: '  Pulse  ',
        type: ProjectFunctionType.Sequence,
        sequence: functionSequence,
      }),
    ).resolves.toMatchObject({ publicId: 'fn', name: 'Pulse', sequence: functionSequence });
    expect(projectFunctionRepository.createOne).toHaveBeenCalledWith(
      expect.objectContaining({ projectId: 4, name: 'Pulse' }),
    );
  });

  it('addProjectFunction rejects a missing project, a duplicate name, and a row without a public id', async () => {
    const { service, projectRepository, projectFunctionRepository } = build();
    projectRepository.findOneByPublicId.mockResolvedValue(undefined);
    await expect(
      service.addProjectFunction({
        projectPublicId: 'missing',
        name: 'Pulse',
        type: ProjectFunctionType.Sequence,
        sequence: functionSequence,
      }),
    ).rejects.toBeInstanceOf(ProjectNotFoundException);

    projectRepository.findOneByPublicId.mockResolvedValue({ publicId: 'p' });
    await expect(
      service.addProjectFunction({
        projectPublicId: 'p',
        name: 'Pulse',
        type: ProjectFunctionType.Sequence,
        sequence: functionSequence,
      }),
    ).rejects.toBeInstanceOf(ProjectNotFoundException);

    projectRepository.findOneByPublicId.mockResolvedValue({ id: 4, publicId: 'p' });
    projectFunctionRepository.createOne.mockRejectedValue(Object.assign(new Error('unique'), { code: '23505' }));
    await expect(
      service.addProjectFunction({
        projectPublicId: 'p',
        name: 'Pulse',
        type: ProjectFunctionType.Sequence,
        sequence: functionSequence,
      }),
    ).rejects.toBeInstanceOf(ProjectFunctionNameExistsException);

    const dbError = new Error('db');
    projectFunctionRepository.createOne.mockRejectedValue(dbError);
    await expect(
      service.addProjectFunction({
        projectPublicId: 'p',
        name: 'Pulse',
        type: ProjectFunctionType.Sequence,
        sequence: functionSequence,
      }),
    ).rejects.toBe(dbError);

    projectFunctionRepository.createOne.mockResolvedValue({ id: 1 });
    await expect(
      service.addProjectFunction({
        projectPublicId: 'p',
        name: 'Pulse',
        type: ProjectFunctionType.Sequence,
        sequence: functionSequence,
      }),
    ).rejects.toBeInstanceOf(ProjectFunctionNotFoundException);
  });

  it('updateProjectFunction renames, replaces the sequence, and reports conflicts', async () => {
    const { service, projectFunctionRepository } = build();
    const existing = {
      publicId: 'fn',
      name: 'Chase',
      type: ProjectFunctionType.Sequence,
      properties: { type: ProjectFunctionType.Sequence, sequence: functionSequence },
    };
    projectFunctionRepository.findOneByPublicId.mockResolvedValue(undefined);
    await expect(service.updateProjectFunction({ publicId: 'fn', name: 'Next' })).rejects.toBeInstanceOf(
      ProjectFunctionNotFoundException,
    );

    projectFunctionRepository.findOneByPublicId.mockResolvedValue(existing);
    projectFunctionRepository.updateOneByPublicId.mockResolvedValue({
      ...existing,
      name: 'Next',
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      updatedAt: new Date('2026-01-01T00:00:00.000Z'),
    });
    await expect(service.updateProjectFunction({ publicId: 'fn', name: ' Next ' })).resolves.toMatchObject({
      name: 'Next',
    });

    projectFunctionRepository.updateOneByPublicId.mockResolvedValue({
      ...existing,
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      updatedAt: new Date('2026-01-01T00:00:00.000Z'),
      properties: { type: ProjectFunctionType.Sequence, sequence: functionSequence },
    });
    await expect(service.updateProjectFunction({ publicId: 'fn', sequence: functionSequence })).resolves.toMatchObject({
      sequence: functionSequence,
    });

    projectFunctionRepository.updateOneByPublicId.mockRejectedValue(
      Object.assign(new Error('unique'), { code: '23505' }),
    );
    await expect(service.updateProjectFunction({ publicId: 'fn', name: 'Taken' })).rejects.toBeInstanceOf(
      ProjectFunctionNameExistsException,
    );
    await expect(service.updateProjectFunction({ publicId: 'fn', sequence: functionSequence })).rejects.toBeInstanceOf(
      ProjectFunctionNameExistsException,
    );

    const dbError = new Error('db');
    projectFunctionRepository.updateOneByPublicId.mockRejectedValue(dbError);
    await expect(service.updateProjectFunction({ publicId: 'fn' })).rejects.toBe(dbError);

    projectFunctionRepository.updateOneByPublicId.mockResolvedValue({ id: 1 });
    await expect(service.updateProjectFunction({ publicId: 'fn', name: 'Next' })).rejects.toBeInstanceOf(
      ProjectFunctionNotFoundException,
    );
  });

  it('deleteProjectFunctionByPublicId emits only when a row was removed', async () => {
    const { service, projectFunctionRepository, eventEmitter } = build();
    projectFunctionRepository.deleteByPublicIdAndUnbind.mockResolvedValue(true);
    await expect(service.deleteProjectFunctionByPublicId('fn')).resolves.toEqual({ publicId: 'fn', deleted: true });
    expect(eventEmitter.emit).toHaveBeenCalledWith('function.deleted', { functionPublicId: 'fn' });

    eventEmitter.emit.mockClear();
    projectFunctionRepository.deleteByPublicIdAndUnbind.mockResolvedValue(false);
    await expect(service.deleteProjectFunctionByPublicId('missing')).resolves.toEqual({
      publicId: 'missing',
      deleted: false,
    });
    expect(eventEmitter.emit).not.toHaveBeenCalled();
  });

  it('addProject3dObject rejects sizes on a fixed-size type', async () => {
    const { service, projectRepository, sceneObjectTypeRepository } = build();
    projectRepository.findOneByPublicId.mockResolvedValue({ id: 1, publicId: 'p' });
    sceneObjectTypeRepository.findOneByPublicId.mockResolvedValue({
      id: 2,
      publicId: 'type',
      isScalable: false,
      defaultSizeX: 1,
      defaultSizeY: 1,
      defaultSizeZ: 1,
    });
    await expect(
      service.addProject3dObject({
        projectPublicId: 'p',
        sceneObjectTypePublicId: 'type',
        sizeX: 2,
      }),
    ).rejects.toBeInstanceOf(SceneObjectNotScalableException);
  });
});
