"use server";
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { checkCredentials, createSession, clearSession } from '../lib/auth';

type LoginState = { error: string };
const credentials = z.object({ username: z.string().min(1).max(64), password: z.string().min(1).max(256) });

export async function login(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const input = credentials.safeParse({ username: formData.get('username'), password: formData.get('password') });
  if (!input.success) return { error: 'Введите логин и пароль' };
  const session = checkCredentials(input.data.username, input.data.password);
  if (!session) return { error: 'Неверный логин или пароль' };
  try { await createSession(session); }
  catch { return { error: 'Не удалось создать сессию' }; }
  redirect('/');
}

export async function logout() {
  await clearSession();
  redirect('/login');
}
