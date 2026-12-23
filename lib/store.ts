import { create } from 'zustand';
import type { ImagePage } from './model';

type CatalogStore = {
  page: ImagePage | null;
  loading: boolean;
  error: string;
  notice: string;
  version: number;
  seed: (page: ImagePage) => void;
  load: (skip: number, query: string, limit: number) => Promise<boolean>;
  setNotice: (notice: string) => void;
};

// Only client components call these actions. The server never mutates this store.
export const useImageStore = create<CatalogStore>((set, get) => ({
  page: null, loading: false, error: '', notice: '', version: 0,
  seed: page => set(state => ({ page, loading: false, error: '', version: state.version + 1 })),
  setNotice: notice => set({ notice }),
  load: async (skip, query, limit) => {
    const version = get().version + 1;
    set({ version, loading: true, error: '' });
    try {
      const params = new URLSearchParams({ skip: String(skip), limit: String(limit), q: query });
      const base = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
      const response = await fetch(`${base}/api/images?${params}`, { cache: 'no-store' });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const page: ImagePage = await response.json();
      if (get().version === version) set({ page, loading: false });
      return get().version === version;
    } catch {
      if (get().version === version) set({ error: 'Не удалось загрузить каталог. Попробуйте снова.', loading: false });
      return false;
    }
  },
}));
