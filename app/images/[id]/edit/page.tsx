import { getImage } from '../../../../lib/api';
import { requireUser } from '../../../../lib/auth';
import { idSchema } from '../../../../lib/schema';
import { notFound } from 'next/navigation';
import ImageEditor from '../../../../components/ImageEditor';
import { connection } from 'next/server';
export default async function EditPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  await connection();
  const { id } = await params;
  if (!idSchema.safeParse(id).success) notFound();
  const image = await getImage(id);
  if (!image) notFound();
  return <ImageEditor id={id} initial={image} />;
}
