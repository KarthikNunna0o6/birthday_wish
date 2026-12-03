import { authenticated } from '@/lib/session';
import { birthday } from '@/lib/birthday';
import { mediaFiles } from '@/lib/media';
import { notFound, redirect } from 'next/navigation';
import LockScreen from '../lock';
import Story from '../story';

export const dynamic = 'force-dynamic';
export default async function Page({params}:{params:Promise<{chapter?:string[]}>}) {
  const {chapter} = await params;
  if (!chapter?.length) return <LockScreen/>;
  if (!await authenticated()) redirect('/');
  if (chapter.length !== 1) notFound();
  const index = birthday.chapters.indexOf(chapter[0]);
  if (index < 0) notFound();
  const assets = await mediaFiles();
  const find = (prefix:string,formats:RegExp) => {
    const name = assets.find(file => file.startsWith(prefix+'.') && formats.test(file));
    return name ? '/api/media/'+name : null;
  };
  const photo = (prefix:string) => find(prefix,/\.(jpg|jpeg|png|webp|avif)$/);
  const photos = Array.from({length:9},(_,i)=>photo('photo-'+(i+1)));
  const length = Math.max(6,photos.findLastIndex(Boolean)+1);
  const customTrack = find('birthday',/\.(mp3|wav|ogg|m4a)$/);
  return <Story config={birthday} initial={index} photos={photos.slice(0,length)}
    portrait={photo('birthday') ?? photos.find(Boolean) ?? null}
    beach={photo('antharvedhi')}
    finalePhoto={photo('finale')}
    music={customTrack ?? '/api/media/birthday.wav'} temporaryMusic={!customTrack}/>;
}