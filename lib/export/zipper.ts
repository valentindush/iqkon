import { zipSync } from 'fflate';

export type ExportFile = { path: string; buffer: Buffer };

export function createZip(files: ExportFile[]): Buffer {
  const entries: Record<string, Uint8Array> = {};
  for (const file of files) {
    entries[file.path] = new Uint8Array(file.buffer);
  }
  return Buffer.from(zipSync(entries, { level: 9 }));
}
