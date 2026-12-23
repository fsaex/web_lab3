"use client";
import { useActionState } from 'react';
import { login } from '../app/auth-actions';

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(login, { error: '' });

  return (
    <form action={formAction}>
      <label>Логин<input name="username" autoComplete="username" required maxLength={64} /></label>
      <label>Пароль<input name="password" type="password" autoComplete="current-password" required maxLength={256} /></label>
      {state.error && <p className="error" role="alert">{state.error}</p>}
      <button disabled={pending}>{pending ? 'Вход…' : 'Войти'}</button>
    </form>
  );
}
