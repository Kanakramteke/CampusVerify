
import { randomUUID, createHash } from 'crypto';
import { put, get } from '@vercel/blob';

const allowedExtensions = ['pdf', 'jpg', 'png'];

export async function saveFile(buf: Buffer, ext: string) {
  if (!allowedExtensions.includes(ext)) {
    throw new Error('Unsupported file extension');
  }

  const key = `${randomUUID()}.${ext}`;

  await put(key, buf, {
    access: 'private',
    addRandomSuffix: false,
  });

  return {
    key,
    checksum: createHash('sha256').update(buf).digest('hex'),
  };
}

export async function readFile(key: string) {
  if (!/^[a-f0-9-]+\.(pdf|jpg|png)$/.test(key)) {
    throw new Error('Bad key');
  }

  const result = await get(key, { access: 'private' });

  if (!result || result.statusCode !== 200) {
    throw new Error('File not found');
  }

  return Buffer.from(await new Response(result.stream).arrayBuffer());
}
