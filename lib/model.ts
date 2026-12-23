import type { ImageInput } from './schema';
export type { ImageInput } from './schema';

export type ImageRecord = ImageInput & { id: string };

export const emptyImage: ImageInput = {
  text: '', width: 300, height: 180, background: '#28536b', color: '#ffffff',
};

export type GeneratedImage = ImageRecord & { src: string };
export type ImagePage = { images: GeneratedImage[]; total: number; skip: number; limit: number; query: string };
export type Role = 'guest' | 'user' | 'admin';
export const PAGE_SIZE = 4;
