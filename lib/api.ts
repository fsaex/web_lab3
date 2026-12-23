import 'server-only';
import { GeneratedImage, ImageRecord, ImagePage, PAGE_SIZE } from './model';
import { findRecord, selectPage } from './catalog';

// DummyJSON возвращает PNG, а не JSON. Превращаем его в data URL,
// чтобы браузер мог показать уже полученную на сервере картинку.
export async function generateImage(image: ImageRecord): Promise<GeneratedImage> {
  const { width, height, background, color, text } = image;
  const url = `https://dummyjson.com/image/${width}x${height}/${background.slice(1)}/${color.slice(1)}?text=${encodeURIComponent(text)}&type=png`;
  const response = await fetch(url, { next: { revalidate: 300 }, signal: AbortSignal.timeout(12000) });
  if (!response.ok || !response.headers.get('content-type')?.startsWith('image/png')) {
    throw new Error('DummyJSON не смог создать изображение');
  }
  const bytes = Buffer.from(await response.arrayBuffer());
  return { ...image, src: `data:image/png;base64,${bytes.toString('base64')}` };
}


export async function getPage(skip = 0, query = '', limit = PAGE_SIZE): Promise<ImagePage> {
  const { records, ...page } = selectPage(query, skip, limit);
  const images = await Promise.all(records.map(generateImage));
  return { ...page, images };
}

export async function getImage(id: string) {
  const record = findRecord(id);
  return record ? generateImage(record) : null;
}
