import 'reflect-metadata';
import { describe, expect, it } from 'vitest';
import { ProjectImportExportService } from './project-import-export.service';
import { ProjectResolver } from './project.resolver';
import { ProjectService } from './project.service';
import { ProjectsModule } from './projects.module';
import { Project3dObjectRepository } from './repositories/project-3d-object.repository';
import { ProjectFixtureRepository } from './repositories/project-fixture.repository';
import { ProjectFunctionRepository } from './repositories/project-function.repository';
import { ProjectRepository } from './repositories/project.repository';
import { SceneObjectTypeRepository } from './repositories/scene-object-type.repository';

describe('ProjectsModule', () => {
  it('is an NgModule providing its domain providers', () => {
    expect(ProjectsModule.name).toBe('ProjectsModule');
    const providers = Reflect.getMetadata('providers', ProjectsModule) as unknown[];
    const imports = Reflect.getMetadata('imports', ProjectsModule) as unknown[] | undefined;
    const exports = Reflect.getMetadata('exports', ProjectsModule) as unknown[] | undefined;
    expect(providers).toBeDefined();
    expect(providers).toContain(ProjectRepository);
    expect(providers).toContain(ProjectFixtureRepository);
    expect(providers).toContain(Project3dObjectRepository);
    expect(providers).toContain(ProjectFunctionRepository);
    expect(providers).toContain(SceneObjectTypeRepository);
    expect(providers).toContain(ProjectService);
    expect(providers).toContain(ProjectImportExportService);
    expect(providers).toContain(ProjectResolver);
    expect(imports).toBeDefined();
    expect(exports).toEqual([
      ProjectFixtureRepository,
      ProjectFunctionRepository,
      ProjectRepository,
      ProjectService,
      ProjectImportExportService,
    ]);
  });
});
