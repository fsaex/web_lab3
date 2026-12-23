import Link from 'next/link';
import { ReactNode } from 'react';
import { getSession } from '../lib/auth';
import { logout } from './auth-actions';
import './globals.css';

export default async function RootLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  return (
    <html lang="ru"><body>
      <header>
        <Link href="/">Dynamic Images</Link>
        {session ? <><span>{session.username} ({session.role})</span><form className="logout" action={logout}><button>Выйти</button></form></> : <Link href="/login">Войти</Link>}
      </header>
      <main>{children}</main>
    </body></html>
  );
}
