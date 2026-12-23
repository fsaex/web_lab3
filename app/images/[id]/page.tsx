import { getImage } from '../../../lib/api';
import { getSession } from '../../../lib/auth';
import { idSchema } from '../../../lib/schema';
import { notFound } from 'next/navigation';
import ImageDetail from '../../../components/ImageDetail';
import { connection } from 'next/server';
export default async function DetailPage({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  if (!idSchema.safeParse(id).success) notFound();
  const [image, session] = await Promise.all([getImage(id), getSession()]);
  if (!image) notFound();
  return <ImageDetail image={image} role={session?.role ?? 'guest'} />;
}
