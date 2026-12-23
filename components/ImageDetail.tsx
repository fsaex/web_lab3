import Link from 'next/link';
import type { GeneratedImage, Role } from '../lib/model';

export default function ImageDetail({ image, role }: { image: GeneratedImage; role: Role }) {
  return (
    <article>
      <h1>{image.text}</h1>
      <img className="detail" src={image.src} alt={image.text} />
      <p>Размер: {image.width} × {image.height}</p>
      <p>Фон: {image.background}. Цвет текста: {image.color}.</p>
      <div className="actions"><Link href="/">К списку</Link>{role !== 'guest' && <Link prefetch={false} href={`/images/${image.id}/edit`}>Изменить</Link>}</div>
    </article>
  );
}
