import { GraphQLSchemaBuilderModule, GraphQLSchemaFactory } from '@nestjs/graphql';
import { Test } from '@nestjs/testing';
import { GraphQLObjectType } from 'graphql';
import { describe, expect, it } from 'vitest';
import { AppEventEmitter } from './events/app-event-emitter';
import { FixtureImportExportService } from './fixtures/fixture-import-export.service';
import { FixtureResolver } from './fixtures/fixture.resolver';
import { FixtureService } from './fixtures/fixture.service';
import { DmxUniverseService } from './io/dmx/dmx-universe.service';
import { DmxResolver } from './io/dmx/dmx.resolver';
import { IoDeviceDiscoveryService } from './io/devices/io-device-discovery.service';
import { IoDeviceManagerService } from './io/devices/io-device-manager.service';
import { IoDevicesResolver } from './io/devices/io-devices.resolver';
import { MidiMappingImportExportService } from './midi-mappings/midi-mapping-import-export.service';
import { MidiMappingResolver } from './midi-mappings/midi-mapping.resolver';
import { MidiMappingService } from './midi-mappings/midi-mapping.service';
import { ProjectImportExportService } from './projects/project-import-export.service';
import { ProjectResolver } from './projects/project.resolver';
import { ProjectService } from './projects/project.service';

describe('GraphQL schema generation', () => {
  it('builds the schema, executing all @Query/@Mutation type-thunks', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [GraphQLSchemaBuilderModule],
      providers: [
        FixtureResolver,
        ProjectResolver,
        DmxResolver,
        IoDevicesResolver,
        MidiMappingResolver,
        { provide: FixtureService, useValue: {} },
        { provide: FixtureImportExportService, useValue: {} },
        { provide: ProjectService, useValue: {} },
        { provide: ProjectImportExportService, useValue: {} },
        { provide: AppEventEmitter, useValue: {} },
        { provide: DmxUniverseService, useValue: {} },
        { provide: IoDeviceDiscoveryService, useValue: {} },
        { provide: IoDeviceManagerService, useValue: {} },
        { provide: MidiMappingService, useValue: {} },
        { provide: MidiMappingImportExportService, useValue: {} },
      ],
    }).compile();

    const factory = moduleRef.get(GraphQLSchemaFactory);
    const schema = await factory.create([
      FixtureResolver,
      ProjectResolver,
      DmxResolver,
      IoDevicesResolver,
      MidiMappingResolver,
    ]);

    expect(schema).toBeDefined();
    expect(schema.getQueryType()?.getFields().exportFixtures).toBeDefined();
    expect(schema.getQueryType()?.getFields().projects).toBeDefined();
    expect(schema.getQueryType()?.getFields().project).toBeDefined();
    expect(schema.getMutationType()?.getFields().importFixtures).toBeDefined();
    const fixtureDto = schema.getType('FixtureDto') as GraphQLObjectType | undefined;
    expect(fixtureDto?.getFields().weight).toBeDefined();
    expect(fixtureDto?.getFields().beamAngle).toBeDefined();
    expect(fixtureDto?.getFields().picturePath).toBeDefined();
    expect(schema.getMutationType()?.getFields().createProject).toBeDefined();
    expect(schema.getQueryType()?.getFields().exportProjects).toBeUndefined();
    expect(schema.getQueryType()?.getFields().availableIoDevices).toBeDefined();
    expect(schema.getQueryType()?.getFields().ioDevices).toBeDefined();
    expect(schema.getMutationType()?.getFields().activateProject).toBeDefined();
    expect(schema.getMutationType()?.getFields().updateProjectIoDevices).toBeDefined();
    expect(schema.getMutationType()?.getFields().updateProjectMidiAnimations).toBeDefined();
    const animationController = schema.getType('MidiAnimationControllerDto');
    expect(
      animationController && 'getFields' in animationController && String(animationController.getFields().pads?.type),
    ).toBe('[[Int]]!');
    expect(schema.getMutationType()?.getFields().openPorts).toBeUndefined();
    expect(schema.getType('ProjectEnvironmentType')).toBeDefined();
    expect(schema.getQueryType()?.getFields().midiMappings).toBeDefined();
    expect(schema.getMutationType()?.getFields().addMidiMappingEntry).toBeDefined();
    expect(schema.getType('MidiControlType')).toBeDefined();
    expect(schema.getMutationType()?.getFields().importProjects).toBeUndefined();
    expect(schema.getMutationType()?.getFields().updateProject).toBeDefined();
    expect(schema.getMutationType()?.getFields().updateProjectVirtualConsole).toBeDefined();
    expect(schema.getType('VirtualConsoleDto')).toBeDefined();
    expect(schema.getMutationType()?.getFields().deleteProject).toBeDefined();
    const projectFixtureDto = schema.getType('ProjectFixtureDto') as GraphQLObjectType | undefined;
    expect(projectFixtureDto?.getFields().transform).toBeDefined();
    const projectFixtureFixtureDto = schema.getType('ProjectFixtureFixtureDto') as GraphQLObjectType | undefined;
    expect(projectFixtureFixtureDto?.getFields().model3dPath).toBeDefined();
    expect(schema.getMutationType()?.getFields().addProjectFixture).toBeDefined();
    expect(schema.getMutationType()?.getFields().updateProjectFixture).toBeDefined();
    expect(schema.getMutationType()?.getFields().deleteProjectFixture).toBeDefined();
    expect(schema.getQueryType()?.getFields().sceneObjectTypes).toBeDefined();
    expect(schema.getMutationType()?.getFields().addProject3dObject).toBeDefined();
    expect(schema.getMutationType()?.getFields().updateProject3dObject).toBeDefined();
    expect(schema.getMutationType()?.getFields().deleteProject3dObject).toBeDefined();
    expect(schema.getMutationType()?.getFields().addProjectFunction).toBeDefined();
    expect(schema.getMutationType()?.getFields().updateProjectFunction).toBeDefined();
    expect(schema.getMutationType()?.getFields().deleteProjectFunction).toBeDefined();
    expect(schema.getType('ProjectFunctionType')).toBeDefined();
    expect(schema.getType('SceneObjectGeometryKind')).toBeDefined();

    await moduleRef.close();
  });
});
