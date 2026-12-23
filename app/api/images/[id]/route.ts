import { getSession } from '../../../../lib/auth';
import { deleteRecord } from '../../../../lib/catalog';
import { idSchema } from '../../../../lib/schema';
import { revalidatePath } from 'next/cache';

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return Response.json({ error: 'Войдите в систему' }, { status: 401 });
  if (session.role !== 'admin') return Response.json({ error: 'Удалять может только администратор' }, { status: 403 });
  const { id } = await params;
  if (!idSchema.safeParse(id).success) return Response.json({ error: 'Неверный ID' }, { status: 400 });
  try {
    if (!deleteRecord(id)) return Response.json({ error: 'Изображение не найдено' }, { status: 404 });
    revalidatePath('/');
    revalidatePath(`/images/${id}`);
    revalidatePath(`/images/${id}/edit`);
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: 'Не удалось удалить изображение' }, { status: 500 });
  }
}
