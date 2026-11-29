import { BaseRepository } from '@/db/base.repository';
import { InjectDb } from '@/db/drizzle-db/drizzle-db.provider';
import { relations } from '@/db/relations';
import * as schema from '@/db/schema';
import { Injectable } from '@nestjs/common';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { project3dObjectRelations } from './project-3d-object.repository';
import { projectFixtureRelations } from './project-fixture.repository';

export const projectRelations = {
  projectFixtures: {
    with: projectFixtureRelations,
  },
  project3dObjects: {
    with: project3dObjectRelations,
  },
  projectFunctions: true,
} as const;

export type LoadedProject = NonNullable<Awaited<ReturnType<ProjectRepository['findOneByPublicIdWithFixtures']>>>;

@Injectable()
export class ProjectRepository extends BaseRepository<typeof schema.project> {
  public constructor(@InjectDb() db: NodePgDatabase<typeof relations>) {
    super(db, schema.project);
  }

  public async findOneByPublicIdWithFixtures(publicId: string) {
    return this.db.query.project.findFirst({
      where: { publicId },
      with: projectRelations,
    });
  }

  public async findManyWithFixtures() {
    return this.db.query.project.findMany({
      with: { ...projectRelations, shows: { with: { audioClips: true } } },
    });
  }

  public async showPublicIds(projectId: number): Promise<Set<string>> {
    const shows = await this.db.query.show.findMany({ where: { projectId }, columns: { publicId: true } });
    return new Set(shows.flatMap(show => (show.publicId ? [show.publicId] : [])));
  }
}
