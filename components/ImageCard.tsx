import Link from 'next/link';
import { GeneratedImage, Role } from '../lib/model';

type Props = { image: GeneratedImage; role: Role; onDelete: (id: string) => void; busy?: boolean };

export default function ImageCard({ image, role, onDelete, busy }: Props) {
  return (
    <article className="card">
      <img className="preview" src={image.src} alt={image.text} />
      <h2><Link prefetch={false} href={`/images/${image.id}`}>{image.text}</Link></h2>
      <p>{image.width} × {image.height}</p>
      <div className="actions">
        {role !== 'guest' && <Link prefetch={false} href={`/images/${image.id}/edit`}>Изменить</Link>}
        {role === 'admin' && <button disabled={busy} onClick={() => onDelete(image.id)}>Удалить</button>}
      </div>
    </article>
  );
}
