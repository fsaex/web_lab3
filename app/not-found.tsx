import Link from 'next/link';
export default function NotFound() {
  return <section><h1>Изображение не найдено</h1><p>Запись отсутствует или была удалена.</p><Link href="/">К каталогу</Link></section>;
}
