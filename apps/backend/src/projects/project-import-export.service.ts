import { InjectDb } from '@/db/drizzle-db/drizzle-db.provider';
import { AppEventEmitter } from '@/events/app-event-emitter';
import { optionalImportTimestamps } from '@/db/import-timestamps.input';
import { relations } from '@/db/relations';
import { fixture, fixtureChannelAssignment, fixtureChannelMode } from '@/fixtures/entities';
import { IoDeviceInput } from '@/io/devices/dto/io-device.dto';
import { midiMappingPublicIds } from '@/io/devices/match-io-devices';
import { MidiMappingRepository } from '@/midi-mappings/repositories/midi-mapping.repository';
import { MidiAnimationInput } from '@/projects/dto/midi-animation.dto';
import { ImportProject3dObjectInput, ImportProjectsInput } from '@/projects/dto/import-projects.dto';
import { project, project3dObject, projectFixture, projectFunction, sceneObjectType } from '@/projects/entities';
import { nextUniqueSceneObjectName, normalizeSceneObjectName } from '@/projects/project-3d-object-name';
import { identityTransform } from '@/projects/project-3d-object.transform';
import { assertValidTransform, resolveSizesForType } from '@/projects/project-3d-object.validation';
import { environmentTypeForImport, optionalEnvironmentType } from '@/projects/project-environment';
import { buildProjectFunctionProperties } from '@/projects/project-function.validation';
import { mapProjectsToExportDocument, ProjectExportDocument } from '@/projects/project-export.mapper';
import {
  assertChannelModeBelongsToFixture,
  assertNoPatchOverlap,
  assertValidPatchAddress,
  channelCountFromMode,
  OccupiedPatch,
} from '@/projects/project-fixture.validation';
import { assertImportDocument } from '@/projects/project-import.validator';
import { optionalRoomDimensions } from '@/projects/project-room-dimensions';
import { ProjectImportConflictException } from '@/projects/project.exceptions';
import { ProjectFixtureRepository } from '@/projects/repositories/project-fixture.repository';
import { ProjectRepository } from '@/projects/repositories/project.repository';
import {
  assertValidVirtualConsole,
  assertVirtualConsoleChannelBindings,
  assertVirtualConsoleFunctionBindings,
  remapVirtualConsoleBindingsForImport,
  keepShowBindings,
  remapVirtualConsoleFunctionsForImport,
  sanitizeVirtualConsoleForImport,
  stripVirtualConsoleBindingHints,
  type VirtualConsoleBindingFixture,
  type VirtualConsoleImportBindingHints,
} from '@/projects/virtual-console.validation';
import { VirtualConsoleDocument } from '@/projects/virtual-console';
import { show, showAudioClip } from '@/shows/entities';
import { audioClipsOverlap, showFunctionIds } from '@/shows/show';
import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { eq, InferSelectModel } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';

type Db = NodePgDatabase<typeof relations>;
type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];
type ProjectRow = InferSelectModel<typeof project>;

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
  if (typeof error === 'object' && error !== null && 'cause' in error) {
    return getErrorCode(error.cause) === '23505';
  }
  return false;
}

function optionalPublicId(publicId?: string): { publicId: string } | Record<string, never> {
  return publicId ? { publicId } : {};
}

function virtualConsolePatchForUpdate(virtualConsole: VirtualConsoleDocument | null | undefined) {
  if (virtualConsole === undefined) {
    return {};
  }
  if (virtualConsole === null) {
    return { virtualConsole: null };
  }
  return { virtualConsole };
}

function virtualConsolePatchForInsert(virtualConsole: VirtualConsoleDocument | null | undefined) {
  if (virtualConsole === undefined) {
    return {};
  }
  if (virtualConsole === null) {
    return { virtualConsole: null };
  }
  return { virtualConsole };
}

@Injectable()
export class ProjectImportExportService {
  public constructor(
    @InjectDb() private readonly db: Db,
    private readonly projectRepository: ProjectRepository,
    private readonly projectFixtureRepository: ProjectFixtureRepository,
    private readonly midiMappingRepository: MidiMappingRepository,
    private readonly eventEmitter: AppEventEmitter,
  ) {}

  public async exportProjects(): Promise<ProjectExportDocument> {
    const projects = await this.projectRepository.findManyWithFixtures();
    return mapProjectsToExportDocument(projects);
  }

  public async importProjects(document: ImportProjectsInput): Promise<{
    importedCount: number;
    projects: ProjectRow[];
  }> {
    assertImportDocument(document);

    const { importedPublicIds, removedShowPublicIds } = await this.db.transaction(async tx => {
      const publicIds: string[] = [];
      const removedShows: string[] = [];
      for (const incoming of document.projects) {
        this.assignFunctionPublicIds(incoming);
        this.assignShowPublicIds(incoming);
        const row = await this.upsertProject(tx, incoming);
        await this.replaceProjectFixtures(tx, row, incoming);
        await this.replaceProject3dObjects(tx, row, incoming);
        await this.replaceProjectFunctions(tx, row, incoming);
        removedShows.push(...(await this.replaceProjectShows(tx, row, incoming)));
        publicIds.push(row.publicId ?? incoming.publicId ?? incoming.name);
      }
      return { importedPublicIds: publicIds, removedShowPublicIds: removedShows };
    });
    if (removedShowPublicIds.length > 0) {
      this.eventEmitter.emit('shows.removed', { showPublicIds: removedShowPublicIds });
    }

    const projects = await this.projectRepository.findMany();
    const imported = new Set(importedPublicIds);
    return {
      importedCount: importedPublicIds.length,
      projects: projects.filter(row => row.publicId !== null && imported.has(row.publicId)),
    };
  }

  private async upsertProject(tx: Tx, incoming: ImportProjectsInput['projects'][number]): Promise<ProjectRow> {
    const byPublicId = incoming.publicId ? await this.findByPublicId(tx, incoming.publicId) : undefined;
    const byName = await this.findByName(tx, incoming.name);

    if (byPublicId && byName && byPublicId.id !== byName.id) {
      throw new ProjectImportConflictException(
        `Project publicId ${incoming.publicId} and name "${incoming.name}" match different projects`,
      );
    }

    const preparedVirtualConsole = await this.prepareVirtualConsoleForImport(tx, incoming);
    const ioDevices = await this.ioDevicesForImport(incoming);

    const existing = byPublicId ?? byName;
    if (existing) {
      const existingId = existing.id;
      if (existingId === null) {
        throw new ProjectImportConflictException(`Failed to update project "${incoming.name}"`);
      }
      const updated = await tx
        .update(project)
        .set({
          name: incoming.name,
          ...optionalEnvironmentType(incoming),
          ...optionalRoomDimensions(incoming),
          ...optionalImportTimestamps(incoming),
          ...virtualConsolePatchForUpdate(preparedVirtualConsole),
          ...ioDevices,
          ...midiAnimationsForImport(incoming),
        })
        .where(eq(project.id, existingId))
        .returning();
      const row = updated[0];
      if (!row) {
        throw new ProjectImportConflictException(`Failed to update project "${incoming.name}"`);
      }
      return row;
    }

    try {
      const inserted = await tx
        .insert(project)
        .values({
          name: incoming.name,
          environmentType: environmentTypeForImport(incoming.environmentType),
          ...optionalPublicId(incoming.publicId),
          ...optionalRoomDimensions(incoming),
          ...optionalImportTimestamps(incoming),
          ...virtualConsolePatchForInsert(preparedVirtualConsole),
          ...ioDevices,
          ...midiAnimationsForImport(incoming),
        })
        .returning();
      const row = inserted[0];
      if (!row) {
        throw new ProjectImportConflictException(`Failed to create project "${incoming.name}"`);
      }
      return row;
    } catch (error) {
      if (isPostgresUniqueViolation(error)) {
        throw new ProjectImportConflictException(`Project "${incoming.name}" already exists`);
      }
      throw error;
    }
  }

  // Exports before schema v11 carry no devices: keep the stored ones. The mapping catalog is not exported,
  // so a mapping id unknown to this database is dropped instead of failing the import.
  private async ioDevicesForImport(
    incoming: ImportProjectsInput['projects'][number],
  ): Promise<{ ioDevices?: IoDeviceInput[] }> {
    if (!incoming.ioDevices) return {};
    const existing = await this.midiMappingRepository.findExistingPublicIds(midiMappingPublicIds(incoming.ioDevices));
    return {
      ioDevices: incoming.ioDevices.map(({ midiMappingPublicId, ...identity }) => ({
        ...identity,
        midiMappingPublicId: midiMappingPublicId && existing.has(midiMappingPublicId) ? midiMappingPublicId : null,
      })),
    };
  }

  private async replaceProjectFixtures(
    tx: Tx,
    projectRow: ProjectRow,
    incoming: ImportProjectsInput['projects'][number],
  ): Promise<void> {
    const projectId = projectRow.id;
    if (projectId === null) {
      throw new ProjectImportConflictException(`Failed to import fixtures for project "${incoming.name}"`);
    }

    await tx.delete(projectFixture).where(eq(projectFixture.projectId, projectId));

    const instances = incoming.projectFixtures ?? [];
    const occupied: OccupiedPatch[] = [];
    for (const instance of instances) {
      const fixtureRow = await this.findFixtureByPublicId(tx, instance.fixturePublicId);
      if (!fixtureRow?.id) {
        throw new ProjectImportConflictException(
          `Fixture publicId ${instance.fixturePublicId} not found for project "${incoming.name}"`,
        );
      }

      const modeRow = await this.findChannelModeByPublicId(tx, instance.channelModePublicId);
      if (!modeRow?.id) {
        throw new ProjectImportConflictException(
          `Channel mode publicId ${instance.channelModePublicId} not found for project "${incoming.name}"`,
        );
      }

      const modeWithAssignments = await tx.query.fixtureChannelMode.findFirst({
        where: { id: modeRow.id },
        with: { fixtureChannelAssignments: true },
      });
      if (!modeWithAssignments) {
        throw new ProjectImportConflictException(
          `Channel mode publicId ${instance.channelModePublicId} not found for project "${incoming.name}"`,
        );
      }

      assertChannelModeBelongsToFixture(modeWithAssignments, fixtureRow.id);
      assertValidPatchAddress(instance.startAddress, modeWithAssignments);
      const channelCount = channelCountFromMode(modeWithAssignments);
      assertNoPatchOverlap(instance.startAddress, channelCount, occupied);
      occupied.push({ startAddress: instance.startAddress, channelCount });

      const transform = instance.transform ?? identityTransform();
      assertValidTransform(transform);

      await tx.insert(projectFixture).values({
        projectId,
        fixtureId: fixtureRow.id,
        fixtureChannelModeId: modeRow.id,
        startAddress: instance.startAddress,
        transform,
        ...optionalPublicId(instance.publicId),
        ...optionalImportTimestamps(instance),
      });
    }
  }

  private async replaceProject3dObjects(
    tx: Tx,
    projectRow: ProjectRow,
    incoming: ImportProjectsInput['projects'][number],
  ): Promise<void> {
    const projectId = projectRow.id;
    if (projectId === null) {
      throw new ProjectImportConflictException(`Failed to import 3D objects for project "${incoming.name}"`);
    }

    await tx.delete(project3dObject).where(eq(project3dObject.projectId, projectId));

    const usedNames: string[] = [];
    const typeCounts = new Map<number, number>();
    for (const instance of incoming.project3dObjects ?? []) {
      const typeRow = await this.resolveSceneObjectType(tx, instance, incoming.name);
      if (!typeRow?.id) {
        throw new ProjectImportConflictException(
          `Scene object type publicId ${instance.sceneObjectTypePublicId} not found for project "${incoming.name}"`,
        );
      }

      const sizes = resolveSizesForType(
        typeRow.isScalable,
        { sizeX: instance.sizeX, sizeY: instance.sizeY, sizeZ: instance.sizeZ },
        {
          sizeX: typeRow.defaultSizeX,
          sizeY: typeRow.defaultSizeY,
          sizeZ: typeRow.defaultSizeZ,
        },
      );
      assertValidTransform(instance.transform);

      const typeCount = typeCounts.get(typeRow.id) ?? 0;
      const name =
        instance.name !== undefined && instance.name !== ''
          ? normalizeSceneObjectName(instance.name)
          : nextUniqueSceneObjectName(typeRow.name, typeCount, usedNames);
      if (usedNames.includes(name)) {
        throw new ProjectImportConflictException(
          `Scene object name "${name}" is duplicated in import for project "${incoming.name}"`,
        );
      }
      usedNames.push(name);
      typeCounts.set(typeRow.id, typeCount + 1);

      try {
        await tx.insert(project3dObject).values({
          projectId,
          sceneObjectTypeId: typeRow.id,
          name,
          sizeX: sizes.sizeX,
          sizeY: sizes.sizeY,
          sizeZ: sizes.sizeZ,
          transform: instance.transform,
          ...optionalPublicId(instance.publicId),
          ...optionalImportTimestamps(instance),
        });
      } catch (error) {
        if (isPostgresUniqueViolation(error)) {
          throw new ProjectImportConflictException(
            `Scene object name "${name}" already exists in project "${incoming.name}"`,
          );
        }
        throw error;
      }
    }
  }

  private async findByPublicId(tx: Tx, publicId: string): Promise<ProjectRow | undefined> {
    const rows = await tx.select().from(project).where(eq(project.publicId, publicId)).limit(1);
    return rows[0];
  }

  private async findByName(tx: Tx, name: string): Promise<ProjectRow | undefined> {
    const rows = await tx.select().from(project).where(eq(project.name, name)).limit(1);
    return rows[0];
  }

  private async findFixtureByPublicId(tx: Tx, publicId: string) {
    const rows = await tx.select().from(fixture).where(eq(fixture.publicId, publicId)).limit(1);
    return rows[0];
  }

  private async prepareVirtualConsoleForImport(
    tx: Tx,
    incoming: ImportProjectsInput['projects'][number],
  ): Promise<VirtualConsoleDocument | null | undefined> {
    const virtualConsole = incoming.virtualConsole;
    if (virtualConsole === null || virtualConsole === undefined) {
      return virtualConsole;
    }
    const bindingFixtures = await this.bindingFixturesForImport(tx, incoming);
    // A show control keeps its show only when the project has it after the import.
    const existingShows = incoming.shows
      ? new Set(incoming.shows.flatMap(entry => (entry.publicId ? [entry.publicId] : [])))
      : await this.existingShowIds(tx, incoming.publicId);
    const importHints = this.importBindingHints(incoming);
    const sanitized = sanitizeVirtualConsoleForImport(virtualConsole);
    const functionsRemapped = remapVirtualConsoleFunctionsForImport(sanitized, this.importFunctions(incoming));
    const remapped = await remapVirtualConsoleBindingsForImport(
      functionsRemapped,
      bindingFixtures,
      async assignmentPublicId => await this.findAssignmentChannelNumber(tx, assignmentPublicId),
      importHints,
    );
    const stored = keepShowBindings(stripVirtualConsoleBindingHints(remapped), id => existingShows.has(id));
    assertValidVirtualConsole(stored);
    assertVirtualConsoleChannelBindings(stored, bindingFixtures);
    assertVirtualConsoleFunctionBindings(stored, new Set(this.importFunctions(incoming).map(fn => fn.publicId)));
    return stored;
  }

  private async existingShowIds(tx: Tx, projectPublicId: string | null | undefined): Promise<Set<string>> {
    if (!projectPublicId) return new Set();
    const existing = await tx.query.project.findFirst({
      where: { publicId: projectPublicId },
      with: { shows: { columns: { publicId: true } } },
    });
    return new Set((existing?.shows ?? []).flatMap(entry => (entry.publicId ? [entry.publicId] : [])));
  }

  private assignFunctionPublicIds(incoming: ImportProjectsInput['projects'][number]): void {
    for (const fn of incoming.projectFunctions ?? []) {
      fn.publicId ??= randomUUID();
    }
  }

  private assignShowPublicIds(incoming: ImportProjectsInput['projects'][number]): void {
    for (const entry of incoming.shows ?? []) {
      entry.publicId ??= randomUUID();
    }
  }

  /** Replaces the project's shows when the document has them; returns the shows that are gone. */
  private async replaceProjectShows(
    tx: Tx,
    projectRow: ProjectRow,
    incoming: ImportProjectsInput['projects'][number],
  ): Promise<string[]> {
    const projectId = projectRow.id;
    if (!incoming.shows || projectId === null) {
      return [];
    }
    const stored = await tx.select({ publicId: show.publicId }).from(show).where(eq(show.projectId, projectId));
    await tx.delete(show).where(eq(show.projectId, projectId));

    const functionIds = new Set(this.importFunctions(incoming).map(fn => fn.publicId));
    for (const entry of incoming.shows) {
      this.assertImportShow(entry, functionIds, incoming.name);
      try {
        const [row] = await tx
          .insert(show)
          .values({
            projectId,
            name: entry.name.trim(),
            lightTracks: entry.lightTracks,
            cues: entry.cues.toSorted((a, b) => a.ms - b.ms),
            stopRunningFunctions: entry.stopRunningFunctions ?? false,
            startFunctionPublicIds: entry.startFunctionPublicIds ?? [],
            endFunctionPublicIds: entry.endFunctionPublicIds ?? [],
            ...optionalPublicId(entry.publicId),
            ...optionalImportTimestamps(entry),
          })
          .returning({ id: show.id });
        const showId = row?.id;
        if (showId === undefined || showId === null) {
          throw new ProjectImportConflictException(`Failed to import show "${entry.name}"`);
        }
        for (const clip of entry.audioClips) {
          await tx.insert(showAudioClip).values({
            showId,
            publicId: clip.publicId,
            fileName: clip.fileName,
            startMs: clip.startMs,
            durationMs: clip.durationMs,
            beatsMs: clip.beatsMs,
            peaks: clip.peaks,
            ...optionalImportTimestamps(clip),
          });
        }
      } catch (error) {
        if (isPostgresUniqueViolation(error)) {
          throw new ProjectImportConflictException(
            `Show "${entry.name}" or one of its audio clips already exists in another project or twice in "${incoming.name}"`,
          );
        }
        throw error;
      }
    }

    const kept = new Set(incoming.shows.map(entry => entry.publicId));
    return stored.flatMap(row => (row.publicId && !kept.has(row.publicId) ? [row.publicId] : []));
  }

  private assertImportShow(
    entry: NonNullable<ImportProjectsInput['projects'][number]['shows']>[number],
    functionIds: ReadonlySet<string>,
    projectName: string,
  ): void {
    const used = showFunctionIds(
      entry.lightTracks,
      entry.startFunctionPublicIds ?? [],
      entry.endFunctionPublicIds ?? [],
    );
    const unknown = [...used].filter(id => !functionIds.has(id));
    if (unknown.length > 0) {
      throw new ProjectImportConflictException(
        `Show "${entry.name}" in project "${projectName}" uses unknown functions ${unknown.join(', ')}`,
      );
    }
    if (audioClipsOverlap(entry.audioClips)) {
      throw new ProjectImportConflictException(
        `Show "${entry.name}" in project "${projectName}" has overlapping audio clips`,
      );
    }
  }

  private importFunctions(incoming: ImportProjectsInput['projects'][number]): { publicId: string; name: string }[] {
    return (incoming.projectFunctions ?? []).flatMap(fn =>
      fn.publicId ? [{ publicId: fn.publicId, name: fn.name }] : [],
    );
  }

  private async replaceProjectFunctions(
    tx: Tx,
    projectRow: ProjectRow,
    incoming: ImportProjectsInput['projects'][number],
  ): Promise<void> {
    const projectId = projectRow.id;
    if (projectId === null) {
      throw new ProjectImportConflictException(`Failed to import functions for project "${incoming.name}"`);
    }

    await tx.delete(projectFunction).where(eq(projectFunction.projectId, projectId));

    const usedNames = new Set<string>();
    for (const fn of incoming.projectFunctions ?? []) {
      const name = fn.name.trim();
      if (usedNames.has(name)) {
        throw new ProjectImportConflictException(
          `Function name "${name}" is duplicated in import for project "${incoming.name}"`,
        );
      }
      usedNames.add(name);
      const properties = buildProjectFunctionProperties(fn.type, fn);
      try {
        await tx.insert(projectFunction).values({
          projectId,
          name,
          type: fn.type,
          properties,
          ...optionalPublicId(fn.publicId),
          ...optionalImportTimestamps(fn),
        });
      } catch (error) {
        if (isPostgresUniqueViolation(error)) {
          throw new ProjectImportConflictException(
            `Function name "${name}" already exists in project "${incoming.name}"`,
          );
        }
        throw error;
      }
    }
  }

  private importBindingHints(incoming: ImportProjectsInput['projects'][number]): VirtualConsoleImportBindingHints {
    const hints = new Map<string, Map<string, { channelNumber: number; channelDefinitionPublicId?: string }>>();
    for (const instance of incoming.projectFixtures ?? []) {
      if (!instance.publicId) {
        continue;
      }
      const byAssignment = new Map<string, { channelNumber: number; channelDefinitionPublicId?: string }>();
      for (const assignment of instance.channelAssignments ?? []) {
        byAssignment.set(assignment.publicId, {
          channelNumber: assignment.channelNumber,
          ...(assignment.channelDefinitionPublicId
            ? { channelDefinitionPublicId: assignment.channelDefinitionPublicId }
            : {}),
        });
      }
      if (byAssignment.size > 0) {
        hints.set(instance.publicId, byAssignment);
      }
    }
    return hints;
  }

  private async bindingFixturesForImport(
    tx: Tx,
    incoming: ImportProjectsInput['projects'][number],
  ): Promise<VirtualConsoleBindingFixture[]> {
    const fixtures: VirtualConsoleBindingFixture[] = [];
    for (const instance of incoming.projectFixtures ?? []) {
      if (!instance.publicId) {
        continue;
      }
      const modeRow = await this.findChannelModeByPublicId(tx, instance.channelModePublicId);
      const modeWithAssignments = modeRow?.id
        ? await tx.query.fixtureChannelMode.findFirst({
            where: { id: modeRow.id },
            with: {
              fixtureChannelAssignments: {
                with: { fixtureChannelDefinition: true },
              },
            },
          })
        : undefined;
      const assignments = modeWithAssignments?.fixtureChannelAssignments ?? [];
      fixtures.push({
        publicId: instance.publicId,
        channelAssignmentPublicIds: new Set(
          assignments.flatMap(assignment => (assignment.publicId ? [assignment.publicId] : [])),
        ),
        channelAssignmentPublicIdByChannelNumber: new Map(
          assignments.flatMap(assignment =>
            assignment.publicId ? [[assignment.channelNumber, assignment.publicId] as const] : [],
          ),
        ),
        channelAssignmentPublicIdByDefinitionPublicId: new Map(
          assignments.flatMap(assignment =>
            assignment.publicId && assignment.fixtureChannelDefinition?.publicId
              ? [[assignment.fixtureChannelDefinition.publicId, assignment.publicId] as const]
              : [],
          ),
        ),
      });
    }
    return fixtures;
  }

  private async findAssignmentChannelNumber(tx: Tx, publicId: string): Promise<number | undefined> {
    const rows = await tx
      .select({ channelNumber: fixtureChannelAssignment.channelNumber })
      .from(fixtureChannelAssignment)
      .where(eq(fixtureChannelAssignment.publicId, publicId))
      .limit(1);
    return rows[0]?.channelNumber;
  }

  private async findChannelModeByPublicId(tx: Tx, publicId: string) {
    const rows = await tx.select().from(fixtureChannelMode).where(eq(fixtureChannelMode.publicId, publicId)).limit(1);
    return rows[0];
  }

  private async resolveSceneObjectType(tx: Tx, instance: ImportProject3dObjectInput, projectName: string) {
    const byPublicId = await this.findSceneObjectTypeByPublicId(tx, instance.sceneObjectTypePublicId);
    if (byPublicId?.id) {
      return byPublicId;
    }

    if (instance.sceneObjectTypeName) {
      const byName = await this.findSceneObjectTypeByName(tx, instance.sceneObjectTypeName);
      if (byName?.id) {
        return byName;
      }
      throw new ProjectImportConflictException(
        `Scene object type "${instance.sceneObjectTypeName}" not found for project "${projectName}"`,
      );
    }

    return undefined;
  }

  private async findSceneObjectTypeByName(tx: Tx, name: string) {
    const rows = await tx.select().from(sceneObjectType).where(eq(sceneObjectType.name, name)).limit(1);
    return rows[0];
  }

  private async findSceneObjectTypeByPublicId(tx: Tx, publicId: string) {
    const rows = await tx.select().from(sceneObjectType).where(eq(sceneObjectType.publicId, publicId)).limit(1);
    return rows[0];
  }
}

// Exports before schema v20 carry no animations: keep the stored ones.
function midiAnimationsForImport(incoming: ImportProjectsInput['projects'][number]): {
  midiAnimations?: MidiAnimationInput[];
} {
  return incoming.midiAnimations ? { midiAnimations: incoming.midiAnimations } : {};
}
