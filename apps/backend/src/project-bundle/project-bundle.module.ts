import { ProjectsModule } from '@/projects/projects.module';
import { ShowsModule } from '@/shows/shows.module';
import { Module } from '@nestjs/common';
import { ProjectBundleController } from './project-bundle.controller';
import { ProjectBundleService } from './project-bundle.service';

@Module({
  imports: [ProjectsModule, ShowsModule],
  controllers: [ProjectBundleController],
  providers: [ProjectBundleService],
})
export class ProjectBundleModule {}
