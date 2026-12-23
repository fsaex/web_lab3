import 'server-only';
import { cookies } from 'next/headers';
import { SignJWT, jwtVerify } from 'jose';
import { z } from 'zod';
import { redirect } from 'next/navigation';

const sessionSchema = z.object({ username: z.string(), role: z.enum(['user', 'admin']) });
export type Session = z.infer<typeof sessionSchema>;
const cookieName = 'image-session';

function secret() {
  const key = process.env.SESSION_SECRET;
  if (!key || key.length < 32) throw new Error('Задайте SESSION_SECRET длиной не менее 32 символов');
  return new TextEncoder().encode(key);
}

export function checkCredentials(username: string, password: string): Session | null {
  if (username === 'user' && process.env.USER_PASSWORD && password === process.env.USER_PASSWORD) {
    return { username, role: 'user' };
  }
  if (username === 'admin' && process.env.ADMIN_PASSWORD && password === process.env.ADMIN_PASSWORD) {
    return { username, role: 'admin' };
  }
  return null;
}

export async function createSession(session: Session) {
  const token = await new SignJWT(session).setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt().setExpirationTime('8h').sign(secret());
  (await cookies()).set(cookieName, token, {
    httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax',
    path: '/', maxAge: 8 * 60 * 60,
  });
}

export async function getSession(): Promise<Session | null> {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret(), {
      algorithms: ['HS256'],
      requiredClaims: ['iat', 'exp'],
    });
    return sessionSchema.parse(payload);
  } catch {
    return null;
  }
}

export async function requireUser() {
  const session = await getSession();
  if (!session) redirect('/login');
  return session;
}

export async function clearSession() {
  (await cookies()).delete(cookieName);
}
