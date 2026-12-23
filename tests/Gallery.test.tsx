import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
vi.mock('next/link', () => ({ default: ({ href, children }: { href: string; children: ReactNode }) => <a href={href}>{children}</a> }));

import Gallery from '../components/Gallery';
import { emptyImage, type ImagePage } from '../lib/model';
import { useImageStore } from '../lib/store';

const image = (text: string, id: string) => ({ ...emptyImage, text, id, src: 'data:image/png;base64,AA==' });
const initial: ImagePage = { images: [image('Ocean','1'), image('Forest','2')], total: 5, skip: 0, limit: 2, query: '' };
function success(page: ImagePage) {
  return { ok: true, json: async () => page };
}
beforeEach(() => {
  useImageStore.setState({ page: null, loading: false, error: '', notice: '', version: 0 });
});
afterEach(() => { vi.unstubAllGlobals(); });

describe('Gallery', () => {
  it('searches through the API and starts at skip=0', async () => {
    const fetcher = vi.fn().mockResolvedValue(success({ images: [image('Coffee','5')], total: 1, skip: 0, limit: 2, query: 'Coffee' }));
    vi.stubGlobal('fetch', fetcher);
    const user = userEvent.setup();
    render(<Gallery initial={initial} role="user" />);
    await user.type(screen.getByLabelText('Поиск по каталогу'), 'Coffee');
    await user.click(screen.getByRole('button', { name: 'Найти' }));
    expect(await screen.findByRole('heading', { name: 'Coffee' })).toBeInTheDocument();
    expect(fetcher.mock.calls[0][0]).toContain('skip=0&limit=2&q=Coffee');
    expect(screen.getByRole('button', { name: 'Далее' })).toBeDisabled();
  });
  it('retains the visible page during a request and shows the next page', async () => {
    let resolve!: (value: ReturnType<typeof success>) => void;
    vi.stubGlobal('fetch', vi.fn().mockImplementation(() => new Promise(r => { resolve = r; })));
    const user = userEvent.setup();
    render(<Gallery initial={initial} role="user" />);
    await user.click(screen.getByRole('button', { name: 'Далее' }));
    expect(screen.getByRole('heading', { name: 'Ocean' })).toBeInTheDocument();
    expect(screen.getByText(/Предыдущие данные пока видны/)).toBeInTheDocument();
    resolve(success({ images: [image('Cloud','3')], total: 5, skip: 2, limit: 2, query: '' }));
    expect(await screen.findByRole('heading', { name: 'Cloud' })).toBeInTheDocument();
    expect(screen.getByText('Страница 2 из 3')).toBeInTheDocument();
  });
  it('distinguishes request failure from a successful empty result', async () => {
    const fetcher = vi.fn().mockResolvedValueOnce({ ok: false, status: 502 }).mockResolvedValueOnce(success({ images: [], total: 0, skip: 0, limit: 2, query: 'none' }));
    vi.stubGlobal('fetch', fetcher);
    const user = userEvent.setup();
    render(<Gallery initial={initial} role="guest" />);
    await user.type(screen.getByLabelText('Поиск по каталогу'), 'none');
    await user.click(screen.getByRole('button', { name: 'Найти' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Не удалось загрузить каталог');
    expect(screen.getByRole('heading', { name: 'Ocean' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Найти' }));
    expect(await screen.findByText('Ничего не найдено.')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
  it('clears the query and returns the initial result', async () => {
    const filtered = { ...initial, total: 1, images: [image('Coffee','5')], query: 'Coffee' };
    const fetcher = vi.fn().mockResolvedValue(success(initial));
    vi.stubGlobal('fetch', fetcher);
    const user = userEvent.setup();
    render(<Gallery initial={filtered} role="guest" />);
    await user.click(screen.getByRole('button', { name: 'Сбросить' }));
    expect(await screen.findByRole('heading', { name: 'Ocean' })).toBeInTheDocument();
    expect(screen.getByLabelText('Поиск по каталогу')).toHaveValue('');
    expect(fetcher.mock.calls[0][0]).toContain('skip=0&limit=2&q=');
  });
});
