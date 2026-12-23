export default function Loading() {
  return <><p role="status">Загрузка изображений…</p><div className="grid">{[1, 2, 3, 4].map(n => <div className="placeholder" key={n} />)}</div></>;
}
