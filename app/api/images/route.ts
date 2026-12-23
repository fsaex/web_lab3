import { getPage } from '../../../lib/api';
import { PAGE_SIZE } from '../../../lib/model';
import { querySchema } from '../../../lib/schema';

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const result = querySchema.safeParse({
    skip: params.get('skip') ?? '0',
    limit: params.get('limit') ?? String(PAGE_SIZE),
    q: params.get('q') ?? '',
  });
  if (!result.success) return Response.json({ error: 'Неверные параметры каталога' }, { status: 400 });
  try {
    const { skip, q, limit } = result.data;
    return Response.json(await getPage(skip, q, limit));
  } catch {
    return Response.json({ error: 'Ошибка получения изображений' }, { status: 502 });
  }
}
