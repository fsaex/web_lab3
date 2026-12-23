"use server";
import { randomUUID } from 'node:crypto';
import { generateImage } from '../lib/api';
import { saveRecord, findRecord } from '../lib/catalog';
import { revalidatePath } from 'next/cache';
import { requireUser } from '../lib/auth';
import { imageSchema, idSchema } from '../lib/schema';

export async function saveImage(data: unknown, id?: string) {
  await requireUser();
  const result = imageSchema.safeParse(data);
  if (!result.success) return { ok: false as const, error: result.error.issues[0].message, fields: result.error.flatten().fieldErrors };
  if (id !== undefined && !idSchema.safeParse(id).success) return { ok: false as const, error: 'Неверный ID' };
  if (id !== undefined && !findRecord(id)) return { ok: false as const, error: 'Изображение не найдено' };
  try {
    const record = { ...result.data, id: id ?? randomUUID() };
    await generateImage(record);
    if (!saveRecord(record, id === undefined)) return { ok: false as const, error: 'Изображение не найдено' };
    revalidatePath('/');
    if (id) { revalidatePath(`/images/${id}`); revalidatePath(`/images/${id}/edit`); }
    return { ok: true as const };
  } catch {
    return { ok: false as const, error: 'Не удалось сохранить изображение. Проверьте подключение и повторите.' };
  }
}
