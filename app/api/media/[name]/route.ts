import { authenticated } from '@/lib/session';
import { mediaDir, mediaFiles, types } from '@/lib/media';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { birthdayMusic } from '@/lib/music';

export async function GET(_:Request,{params}:{params:Promise<{name:string}>}) {
  const headers = {'Cache-Control':'private, no-store'};
  if (!await authenticated()) return new Response(null,{status:401,headers});
  const {name} = await params;
  if (name === 'birthday.wav' && !(await mediaFiles()).includes(name)) {
    return new Response(new Uint8Array(birthdayMusic()),{headers:{...headers,'Content-Type':'audio/wav'}});
  }
  if (!(await mediaFiles()).includes(name)) return new Response(null,{status:404,headers});
  try {
    const bytes = await readFile(path.join(mediaDir,name));
    return new Response(new Uint8Array(bytes),{headers:{...headers,'Content-Type':types[name.split('.')[1]]}});
  } catch {
    return new Response(null,{status:404,headers});
  }
}