import { promises as fs } from 'fs';
import path from 'path';
import { randomUUID, createHash } from 'crypto';
const dir = () => path.resolve(process.env.STORAGE_DIR || './storage/private');
export async function saveFile(buf: Buffer, ext: string) {
  await fs.mkdir(dir(), { recursive: true });
  const key = `${randomUUID()}.${ext}`;
  await fs.writeFile(path.join(dir(), key), buf);
  return { key, checksum: createHash('sha256').update(buf).digest('hex') };
}
export async function readFile(key: string) {
  if (!/^[a-f0-9-]+\.(pdf|jpg|png)$/.test(key)) throw new Error('bad key');
  return fs.readFile(path.join(dir(), key));
}
