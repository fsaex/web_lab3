"use client";
import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import type { ImagePage, Role } from '../lib/model';
import { useImageStore } from '../lib/store';

import ImageCard from './ImageCard';

export default function Gallery({ initial, role }: { initial: ImagePage; role: Role }) {
  const { page: stored, loading, error, notice, seed, load, setNotice } = useImageStore();
  const [ready, setReady] = useState(false);
  const [draft, setDraft] = useState(initial.query);
  const [deleting, setDeleting] = useState(false);
  const [mutationError, setMutationError] = useState('');
  const page = ready && stored ? stored : initial;
  const busy = !ready || loading || deleting;

  useEffect(() => {
    if (!ready) {
      seed(initial);
      setDraft(initial.query);
      setReady(true);
    }
  }, [initial, seed, ready]);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMutationError('');
    setNotice('');
    void load(0, draft.trim(), page.limit);
  }

  function clearSearch() {
    setDraft('');
    setMutationError('');
    setNotice('');
    void load(0, '', page.limit);
  }

  async function removeImage(id: string) {
    setDeleting(true);
    setMutationError('');
    setNotice('');
    try {
      const base = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
      const response = await fetch(`${base}/api/images/${encodeURIComponent(id)}`, { method: 'DELETE' });
      const result = await response.json();
      if (!response.ok) { setMutationError(result.error); return; }
      setNotice('Изображение удалено.');
      await load(page.skip, page.query, page.limit);
    } catch {
      setMutationError('Ошибка удаления. Попробуйте снова.');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <h1>Изображения</h1>
      <div className="actions">
        {role !== 'guest' && <Link href="/images/new">Добавить изображение</Link>}
        <button disabled={busy} onClick={() => { setMutationError(''); void load(page.skip, page.query, page.limit); }}>Обновить</button>
      </div>
      <form className="search-form" onSubmit={search}>
        <label>Поиск по каталогу<input value={draft} maxLength={60} onChange={e => setDraft(e.target.value)} /></label>
        <button disabled={busy}>Найти</button>
        <button type="button" disabled={busy} onClick={clearSearch}>Сбросить</button>
      </form>
      {error && <p role="alert" className="error">{error}</p>}
      {mutationError && <p role="alert" className="error">{mutationError}</p>}
      {notice && <p role="status">{notice}</p>}
      {loading && <p role="status">Загрузка… Предыдущие данные пока видны.</p>}
      {deleting && <p role="status">Удаление…</p>}
      <p>Найдено: {page.total}{page.query && ` · Запрос: «${page.query}»`}</p>
      {!loading && page.images.length === 0 && <p>Ничего не найдено.</p>}
      <div className="grid">
        {page.images.map(image => <ImageCard key={image.id} image={image} role={role} busy={busy} onDelete={removeImage} />)}
      </div>
      <div className="actions">
        <button disabled={busy || page.skip === 0} onClick={() => void load(page.skip - page.limit, page.query, page.limit)}>Назад</button>
        <span>Страница {Math.floor(page.skip / page.limit) + 1} из {Math.max(1, Math.ceil(page.total / page.limit))}</span>
        <button disabled={busy || page.skip + page.limit >= page.total} onClick={() => void load(page.skip + page.limit, page.query, page.limit)}>Далее</button>
      </div>
    </>
  );
}
