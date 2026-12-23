import { z } from 'zod';

const hex = z.string().regex(/^#[0-9a-f]{6}$/i, 'Укажите цвет в формате #RRGGBB');
const size = z.number().int('Введите целое число').min(50, 'Минимум 50 пикселей').max(1000, 'Максимум 1000 пикселей');

// Одна схема для создания и редактирования.
export const imageSchema = z.object({
  text: z.string().trim().min(1, 'Введите текст').max(60, 'Не больше 60 символов'),
  width: size,
  height: size,
  background: hex,
  color: hex,
}).refine(data => data.background.toLowerCase() !== data.color.toLowerCase(), {
  path: ['color'], message: 'Цвет текста не должен совпадать с цветом фона',
});

export type ImageInput = z.infer<typeof imageSchema>;
export const idSchema = z.string().regex(/^(?:[1-9][0-9]{0,8}|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i, 'Неверный ID');

const offset = z.string().regex(/^\d+$/).transform(Number)
  .pipe(z.number().int().min(0).max(Number.MAX_SAFE_INTEGER));
export const querySchema = z.object({
  skip: offset,
  limit: offset.pipe(z.number().min(1).max(20)),
  q: z.string().trim().max(60, 'Не больше 60 символов'),
}).refine(data => data.skip % data.limit === 0, { path: ['skip'], message: 'Неверное смещение' });
