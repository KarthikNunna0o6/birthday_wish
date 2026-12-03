import { issueSession, same } from '@/lib/session';

const attempts = new Map<string,{count:number; until:number}>();
export async function POST(request:Request) {
  const headers = {'Cache-Control':'no-store'};
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  if (origin && origin.split('/')[2] !== host) return Response.json({ok:false},{status:403,headers});
  const data = await request.json().catch(() => null);
  const now = Date.now();
  for (const [key, entry] of attempts) if (entry.until <= now) attempts.delete(key);
  const ip = request.headers.get('x-vercel-forwarded-for') ?? 'local';
  const current = attempts.get(ip) ?? {count:0,until:now+15*60*1000};
  if (current.count >= 8) return Response.json({ok:false},{status:429,headers});
  const secret = process.env.BIRTHDAY_PIN;
  if (!secret || !/^\d{4}$/.test(secret) || (process.env.SESSION_SECRET?.length ?? 0) < 32) {
    return Response.json({ok:false},{status:503,headers});
  }
  if (typeof data?.pin !== 'string' || !same(data.pin,secret)) {
    current.count++;
    attempts.set(ip,current);
    return Response.json({ok:false},{status:401,headers});
  }
  if (!await issueSession()) return Response.json({ok:false},{status:503,headers});
  attempts.delete(ip);
  return Response.json({ok:true},{headers});
}