import { connection } from 'next/server';
import { getPage } from '../lib/api';
import { getSession } from '../lib/auth';
import Gallery from '../components/Gallery';

export default async function Home() {
  await connection();
  const [page, session] = await Promise.all([getPage(0), getSession()]);
  return <Gallery initial={page} role={session?.role ?? 'guest'} />;
}
