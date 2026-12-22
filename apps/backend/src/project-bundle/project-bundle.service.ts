import { AUDIO_BYTES_PER_FRAME, AUDIO_SAMPLE_RATE } from '@/io/audio-file/decode-audio';
import { ImportProjectsInput } from '@/projects/dto/import-projects.dto';
import { upgradeButtonFunctions } from '@/projects/legacy-button-functions';
import { ProjectImportExportService } from '@/projects/project-import-export.service';
import { ProjectService } from '@/projects/project.service';
import { SHOW_AUDIO_MAX_DURATION_MS, ShowAudioService } from '@/shows/show-audio.service';
import { BadRequestException, Injectable, PayloadTooLargeException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { createWriteStream } from 'node:fs';
import { mkdir, rm, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { type Entry, openPromise, type ZipFile as ZipReader } from 'yauzl';
import { ZipFile } from 'yazl';

/** 5 GB: about seven hours of show audio in one bundle. */
export const PROJECT_BUNDLE_MAX_BYTES = 5 * 1024 ** 3;
export const PROJECT_BUNDLE_DOCUMENT = 'projects.json';
const DOCUMENT_MAX_BYTES = 100 * 1024 ** 2;
const PCM_MAX_BYTES = (SHOW_AUDIO_MAX_DURATION_MS / 1000) * AUDIO_SAMPLE_RATE * AUDIO_BYTES_PER_FRAME;
const MAX_ENTRIES = 10_000;
const UUID = '[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}';
const PCM_ENTRY = new RegExp(`^shows/(${UUID})/(${UUID})\\.pcm$`);

export type UploadedBundle = { file: Readable & { truncated: boolean } };
type ClipFile = { showPublicId: string; clipPublicId: string };

const pcmEntryName = ({ showPublicId, clipPublicId }: ClipFile) => `shows/${showPublicId}/${clipPublicId}.pcm`;

/** A zip of the project export document plus the decoded audio of every show clip. */
@Injectable()
export class ProjectBundleService {
  public constructor(
    private readonly importExport: ProjectImportExportService,
    private readonly projectService: ProjectService,
    private readonly showAudio: ShowAudioService,
  ) {}

  public async exportBundle(): Promise<Readable> {
    const document = await this.importExport.exportProjects();
    const zip = new ZipFile();
    zip.addBuffer(Buffer.from(JSON.stringify(document)), PROJECT_BUNDLE_DOCUMENT);
    for (const clip of document.projects.flatMap(project => clipFiles(project.shows))) {
      const path = this.showAudio.clipPath(clip.showPublicId, clip.clipPublicId);
      // A clip without its file plays as silence; the bundle carries what there is.
      if (await isFile(path)) zip.addFile(path, pcmEntryName(clip), { compress: false });
    }
    zip.end();
    return new Readable().wrap(zip.outputStream);
  }

  public async importBundle(upload: UploadedBundle) {
    const staging = await this.showAudio.createStagingDirectory();
    try {
      const zipPath = join(staging, 'bundle.zip');
      await pipeline(upload.file, createWriteStream(zipPath));
      if (upload.file.truncated) {
        throw new PayloadTooLargeException('Project bundle is too large');
      }
      return await this.importZip(zipPath, staging);
    } finally {
      await rm(staging, { recursive: true, force: true });
    }
  }

  private async importZip(zipPath: string, staging: string) {
    const zip = await openZip(zipPath);
    try {
      const entries = await listEntries(zip);
      const document = await readDocument(zip, entries);
      const known = new Map(
        document.projects.flatMap(project => clipFiles(project.shows ?? [])).map(clip => [pcmEntryName(clip), clip]),
      );
      const staged: (ClipFile & { path: string })[] = [];
      for (const entry of entries.filter(candidate => candidate.fileName !== PROJECT_BUNDLE_DOCUMENT)) {
        const clip = known.get(entry.fileName);
        if (!clip) {
          throw new BadRequestException(`${entry.fileName} belongs to no audio clip in ${PROJECT_BUNDLE_DOCUMENT}`);
        }
        const path = join(staging, 'audio', `${clip.showPublicId}-${clip.clipPublicId}.pcm`);
        await mkdir(join(staging, 'audio'), { recursive: true });
        await pipeline(await zip.openReadStreamPromise(entry), createWriteStream(path));
        staged.push({ ...clip, path });
      }
      const result = await this.importExport.importProjects(document);
      for (const file of staged) {
        await this.showAudio.placeClipFile(file.showPublicId, file.clipPublicId, file.path);
      }
      // The loaded project may have been replaced: its console and devices reload.
      await this.projectService.refreshActiveProject();
      return {
        importedCount: result.importedCount,
        projects: result.projects.map(({ publicId, name }) => ({ publicId, name })),
      };
    } finally {
      zip.close();
    }
  }
}

function clipFiles(
  shows: readonly { publicId?: string | null; audioClips: readonly { publicId: string }[] }[],
): ClipFile[] {
  return shows.flatMap(show =>
    show.publicId
      ? show.audioClips.map(clip => ({ showPublicId: show.publicId ?? '', clipPublicId: clip.publicId }))
      : [],
  );
}

async function isFile(path: string): Promise<boolean> {
  try {
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
}

async function openZip(path: string): Promise<ZipReader> {
  try {
    return await openPromise(path, {
      autoClose: false,
      lazyEntries: true,
      validateEntrySizes: true,
      strictFileNames: true,
    });
  } catch {
    throw new BadRequestException('Not a valid zip file');
  }
}

/** Every entry, checked against the allowlist and its size cap before anything is extracted. */
async function listEntries(zip: ZipReader): Promise<Entry[]> {
  const entries = await new Promise<Entry[]>((resolve, reject) => {
    const found: Entry[] = [];
    zip.on('entry', (entry: Entry) => {
      found.push(entry);
      if (found.length > MAX_ENTRIES) {
        reject(new BadRequestException('Project bundle has too many files'));
        return;
      }
      zip.readEntry();
    });
    zip.once('end', () => {
      resolve(found);
    });
    zip.once('error', () => {
      reject(new BadRequestException('Damaged zip file'));
    });
    zip.readEntry();
  });
  for (const entry of entries) {
    const limit = entry.fileName === PROJECT_BUNDLE_DOCUMENT ? DOCUMENT_MAX_BYTES : PCM_MAX_BYTES;
    if (entry.fileName !== PROJECT_BUNDLE_DOCUMENT && !PCM_ENTRY.test(entry.fileName)) {
      throw new BadRequestException(`Unexpected file ${entry.fileName} in project bundle`);
    }
    if (entry.uncompressedSize > limit) {
      throw new BadRequestException(`${entry.fileName} is too large`);
    }
  }
  return entries;
}

async function readDocument(zip: ZipReader, entries: readonly Entry[]): Promise<ImportProjectsInput> {
  const entry = entries.find(candidate => candidate.fileName === PROJECT_BUNDLE_DOCUMENT);
  if (!entry) {
    throw new BadRequestException(`Project bundle has no ${PROJECT_BUNDLE_DOCUMENT}`);
  }
  const chunks: Buffer[] = [];
  for await (const chunk of await zip.openReadStreamPromise(entry)) {
    if (Buffer.isBuffer(chunk)) chunks.push(chunk);
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new BadRequestException(`${PROJECT_BUNDLE_DOCUMENT} is not valid JSON`);
  }
  // Same rules as the GraphQL import: the global ValidationPipe whitelists and transforms.
  const document = plainToInstance(ImportProjectsInput, upgradeButtonFunctions(parsed));
  const errors = await validate(document, { whitelist: true });
  if (errors.length > 0) {
    throw new BadRequestException(`${PROJECT_BUNDLE_DOCUMENT} is invalid: ${errors.map(String).join('; ')}`);
  }
  return document;
}
