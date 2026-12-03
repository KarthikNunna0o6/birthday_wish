import 'server-only';
import path from 'node:path';
import { readdir } from 'node:fs/promises';
export const mediaDir = path.join(process.cwd(),'private','media');
export const types: Record<string,string> = {jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',avif:'image/avif',mp3:'audio/mpeg',wav:'audio/wav',ogg:'audio/ogg',m4a:'audio/mp4'};
export async function mediaFiles() {
  return (await readdir(mediaDir).catch(() => []))
    .filter(name => /^[a-z0-9-]+\.[a-z0-9]+$/.test(name) && Object.hasOwn(types,name.split('.')[1]));
}