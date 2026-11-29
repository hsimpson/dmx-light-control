import { NestFastifyApplication } from '@nestjs/platform-fastify';
import { type Entry, fromBuffer, type ZipFile as ZipReader } from 'yauzl';
import { ZipFile } from 'yazl';

export type BundleImportBody = {
  message?: string;
  importedCount?: number;
  projects?: { publicId: string; name: string }[];
};

export async function zipBundle(files: Record<string, Buffer>): Promise<Buffer> {
  const zip = new ZipFile();
  for (const [name, content] of Object.entries(files)) zip.addBuffer(content, name);
  zip.end();
  const chunks: Buffer[] = [];
  for await (const chunk of zip.outputStream) {
    if (Buffer.isBuffer(chunk)) chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

export async function unzipBundle(buffer: Buffer): Promise<Map<string, Buffer>> {
  const zip = await new Promise<ZipReader>((resolve, reject) => {
    fromBuffer(buffer, { lazyEntries: true }, (error, opened) => {
      if (error) reject(error);
      else resolve(opened);
    });
  });
  const files = new Map<string, Buffer>();
  await new Promise<void>((resolve, reject) => {
    zip.on('entry', (entry: Entry) => {
      zip.openReadStream(entry, (error, stream) => {
        if (error) {
          reject(error);
          return;
        }
        const chunks: Buffer[] = [];
        stream.on('data', (chunk: Buffer) => chunks.push(chunk));
        stream.on('end', () => {
          files.set(entry.fileName, Buffer.concat(chunks));
          zip.readEntry();
        });
      });
    });
    zip.once('end', resolve);
    zip.once('error', reject);
    zip.readEntry();
  });
  return files;
}

export type BundleResponse = { statusCode: number; body: BundleImportBody };

/** Uploads a zip to `POST /projects/import.zip` as the frontend does. */
export async function postBundle(app: NestFastifyApplication, content: Buffer): Promise<BundleResponse> {
  const boundary = '----bundleBoundary';
  const header = Buffer.from(
    `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="projects.zip"\r\nContent-Type: application/zip\r\n\r\n`,
  );
  const response = await app
    .getHttpAdapter()
    .getInstance()
    .inject({
      method: 'POST',
      url: '/projects/import.zip',
      payload: Buffer.concat([header, content, Buffer.from(`\r\n--${boundary}--\r\n`)]),
      headers: { 'content-type': `multipart/form-data; boundary=${boundary}` },
    });
  return { statusCode: response.statusCode, body: response.json<BundleImportBody>() };
}

/** Imports a project document (plus optional audio entries) through a zip bundle. */
export async function importDocument(
  app: NestFastifyApplication,
  document: unknown,
  files: Record<string, Buffer> = {},
): Promise<BundleResponse> {
  return postBundle(app, await zipBundle({ 'projects.json': Buffer.from(JSON.stringify(document)), ...files }));
}

/** The `projects.json` of `GET /projects/export.zip`. */
export async function exportedDocument<TDocument>(app: NestFastifyApplication): Promise<TDocument> {
  const response = await app.getHttpAdapter().getInstance().inject({ method: 'GET', url: '/projects/export.zip' });
  const document = (await unzipBundle(response.rawPayload)).get('projects.json');
  if (!document) {
    throw new Error('export has no projects.json');
  }
  return JSON.parse(document.toString('utf8')) as TDocument;
}
