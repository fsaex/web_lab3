import ImageEditor from '../../../components/ImageEditor';
import { requireUser } from '../../../lib/auth';
export default async function NewPage() {
  await requireUser();
  return <ImageEditor />;
}
