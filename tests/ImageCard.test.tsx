import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import type { ReactNode } from 'react';
import ImageCard from '../components/ImageCard';
import { emptyImage } from '../lib/model';

// В тесте карточки маршрутизация Next не нужна.
vi.mock('next/link', () => ({ default: ({ href, children }: { href: string; children: ReactNode }) => <a href={href}>{children}</a> }));
const image = { ...emptyImage, id: '1', text: 'Ocean', src: 'data:image/png;base64,AA==' };

describe('ImageCard', () => {
  it('отображает текст, изображение и размеры', () => {
    render(<ImageCard image={image} role="user" onDelete={vi.fn()} />);
    expect(screen.getByRole('heading', { name: 'Ocean' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Ocean' })).toHaveAttribute('src', image.src);
    expect(screen.getByText('300 × 180')).toBeInTheDocument();
  });

  it('обычный пользователь не видит удаление', () => {
    render(<ImageCard image={image} role="user" onDelete={vi.fn()} />);
    expect(screen.queryByRole('button', { name: 'Удалить' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Изменить' })).toBeInTheDocument();
  });

  it('администратор может удалить запись', async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    render(<ImageCard image={image} role="admin" onDelete={onDelete} />);
    await user.click(screen.getByRole('button', { name: 'Удалить' }));
    expect(onDelete).toHaveBeenCalledWith('1');
  });

  it('гость не видит изменение и удаление', () => {
    render(<ImageCard image={image} role="guest" onDelete={vi.fn()} />);
    expect(screen.queryByRole('link', { name: 'Изменить' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Удалить' })).not.toBeInTheDocument();
  });
});
