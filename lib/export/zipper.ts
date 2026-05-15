import archiver from 'archiver';

export type ExportFile = { path: string; buffer: Buffer };

export function createZip(files: ExportFile[]): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const archive = archiver('zip', { zlib: { level: 9 } });
    const chunks: Buffer[] = [];

    archive.on('data', (chunk: Buffer) => chunks.push(chunk));
    archive.on('end', () => resolve(Buffer.concat(chunks)));
    archive.on('error', reject);

    for (const file of files) {
      archive.append(file.buffer, { name: file.path });
    }

    archive.finalize();
  });
}
