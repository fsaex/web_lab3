"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { GeneratedImage, ImageInput } from '../lib/model';
import { useImageStore } from '../lib/store';
import { saveImage } from '../app/actions';
import ImageForm from './ImageForm';

type Props = { id?: string; initial?: GeneratedImage | null };

export default function ImageEditor({ id, initial }: Props) {
  const router = useRouter();
  const setNotice = useImageStore(state => state.setNotice);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [serverErrors, setServerErrors] = useState<Partial<Record<keyof ImageInput, string[]>>>({});
  const image = initial;

  async function submit(data: ImageInput) {
    setBusy(true);
    setError('');
    setServerErrors({});
    try {
      const result = await saveImage(data, id);
      if (!result.ok) {
        setError(result.error);
        if (result.fields) setServerErrors(result.fields);
      }
      else {
        setNotice(id ? 'Изображение изменено.' : 'Изображение добавлено.');
        router.push('/');
      }
    } catch {
      setError('Не удалось сохранить изображение');
    } finally {
      setBusy(false);
    }
  }

  if (id && !image) return <p>Изображение не найдено.</p>;
  return <><h1>{id ? 'Изменение' : 'Новое изображение'}</h1><ImageForm key={id ?? 'new'} initial={image ?? undefined} onSave={submit} busy={busy} serverErrors={serverErrors} />{error && <p role="alert" className="error">{error}</p>}</>;
}
