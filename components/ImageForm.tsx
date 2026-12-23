"use client";
import { FormEvent, useState } from 'react';
import { emptyImage, ImageInput } from '../lib/model';
import { imageSchema } from '../lib/schema';

type Props = {
  initial?: ImageInput;
  onSave: (data: ImageInput) => void | Promise<void>;
  busy?: boolean;
  serverErrors?: Partial<Record<keyof ImageInput, string[]>>;
};

export default function ImageForm({ initial = emptyImage, onSave, busy = false, serverErrors }: Props) {
  const [text, setText] = useState(initial.text);
  const [width, setWidth] = useState(String(initial.width));
  const [height, setHeight] = useState(String(initial.height));
  const [background, setBackground] = useState(initial.background);
  const [color, setColor] = useState(initial.color);
  const [errors, setErrors] = useState<Partial<Record<keyof ImageInput, string[]>>>({});

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = imageSchema.safeParse({ text, width: Number(width), height: Number(height), background, color });
    if (!result.success) {
      setErrors(result.error.flatten().fieldErrors);
      return;
    }
    setErrors({});
    void onSave(result.data);
  }

  function fieldError(name: keyof ImageInput) {
    const message = errors[name]?.[0] ?? serverErrors?.[name]?.[0];
    return message && <span className="error" role="alert">{message}</span>;
  }

  return (
    <form onSubmit={submit} noValidate>
      <label>Текст<input value={text} onChange={e => setText(e.target.value)} /></label>{fieldError('text')}
      <label>Ширина<input type="number" value={width} onChange={e => setWidth(e.target.value)} /></label>{fieldError('width')}
      <label>Высота<input type="number" value={height} onChange={e => setHeight(e.target.value)} /></label>{fieldError('height')}
      <label>Цвет фона<input type="color" value={background} onChange={e => setBackground(e.target.value)} /></label>{fieldError('background')}
      <label>Цвет текста<input type="color" value={color} onChange={e => setColor(e.target.value)} /></label>{fieldError('color')}
      <button disabled={busy}>{busy ? 'Сохранение…' : 'Сохранить'}</button>
    </form>
  );
}
