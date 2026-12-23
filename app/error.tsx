"use client";
export default function ErrorPage() {
  // An initial server-render error needs a new request, not only a boundary reset.
  return <section role="alert"><h2>Не удалось загрузить данные</h2><p>Проверьте интернет и попробуйте снова.</p><button onClick={() => window.location.reload()}>Повторить</button></section>;
}
