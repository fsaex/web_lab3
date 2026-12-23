import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import ImageForm from '../components/ImageForm';
import { emptyImage } from '../lib/model';

describe('ImageForm', () => {
  it('показывает ошибку Zod для пустого текста', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(<ImageForm onSave={onSave} />);
    await user.click(screen.getByRole('button', { name: 'Сохранить' }));
    expect(screen.getByText('Введите текст')).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('передает правильные данные в обработчик', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(<ImageForm onSave={onSave} />);
    await user.type(screen.getByLabelText('Текст'), 'Ocean');
    await user.click(screen.getByRole('button', { name: 'Сохранить' }));
    expect(onSave).toHaveBeenCalledWith({ ...emptyImage, text: 'Ocean' });
  });

  it('не разрешает одинаковый цвет фона и текста', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(<ImageForm initial={{ ...emptyImage, text: 'Ocean', color: emptyImage.background }} onSave={onSave} />);
    await user.click(screen.getByRole('button', { name: 'Сохранить' }));
    expect(screen.getByText('Цвет текста не должен совпадать с цветом фона')).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('не разрешает слишком маленькое изображение', async () => {
    const user = userEvent.setup();
    render(<ImageForm initial={{ ...emptyImage, text: 'Ocean' }} onSave={vi.fn()} />);
    const width = screen.getByLabelText('Ширина');
    await user.clear(width);
    await user.type(width, '10');
    await user.click(screen.getByRole('button', { name: 'Сохранить' }));
    expect(screen.getByText('Минимум 50 пикселей')).toBeInTheDocument();
  });
});
