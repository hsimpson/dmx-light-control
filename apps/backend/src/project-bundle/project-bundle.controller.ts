import { BaseDomainError } from '@/fixtures/fixture.exceptions';
import { BadRequestException, Controller, Get, HttpException, Post, Req, StreamableFile } from '@nestjs/common';
import { Readable } from 'node:stream';
import { PROJECT_BUNDLE_MAX_BYTES, ProjectBundleService } from './project-bundle.service';

type MultipartRequest = {
  file: (options: { limits: { fileSize: number } }) => Promise<{ file: Readable & { truncated: boolean } } | undefined>;
};

/** Full project export with show audio as one zip, so a project moves between computers in one file. */
@Controller('projects')
export class ProjectBundleController {
  public constructor(private readonly bundleService: ProjectBundleService) {}

  @Get('export.zip')
  public async exportBundle(): Promise<StreamableFile> {
    return new StreamableFile(await this.bundleService.exportBundle(), {
      type: 'application/zip',
      disposition: 'attachment; filename="projects.zip"',
    });
  }

  @Post('import.zip')
  public async importBundle(@Req() request: MultipartRequest) {
    const upload = await request.file({ limits: { fileSize: PROJECT_BUNDLE_MAX_BYTES } });
    if (!upload) {
      throw new BadRequestException('file is required');
    }
    try {
      return await this.bundleService.importBundle(upload);
    } catch (error) {
      // An unread rest of the upload would keep the request open.
      upload.file.resume();
      throw error instanceof BaseDomainError ? new HttpException(error.message, error.statusCode) : error;
    }
  }
}
