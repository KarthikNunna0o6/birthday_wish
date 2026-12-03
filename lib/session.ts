import 'server-only';
import { createHmac, timingSafeEqual, randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';

const cookieName = 'birthday_session';
const lifetime = 12 * 60 * 60;
export function same(a:string,b:string) {
  const first = Buffer.from(a);
  const second = Buffer.from(b);
  return first.length === second.length && timingSafeEqual(first,second);
}
function sign(value:string) {
  const secret = process.env.SESSION_SECRET;
  return secret && secret.length >= 32 ? createHmac('sha256',secret).update(value).digest('hex') : '';
}
export async function authenticated() {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return false;
  const [expiry, nonce, signature, extra] = token.split('.');
  const expected = sign(expiry + '.' + nonce);
  return !extra && !!signature && !!expected && Number(expiry) > Date.now() && same(signature,expected);
}
export async function issueSession() {
  const value = (Date.now()+lifetime*1000) + '.' + randomBytes(18).toString('hex');
  const signature = sign(value);
  if (!signature) return false;
  const jar = await cookies();
  jar.set(cookieName,value+'.'+signature,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict',path:'/',maxAge:lifetime});
  return true;
}