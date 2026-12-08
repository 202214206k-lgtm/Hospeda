// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useToast } from '../../hooks/useToast';
import { ToastProvider } from '../feedback/Toast';

function Trigger({ variant }: { variant?: 'success' | 'error' | 'info' }) {
  const { showToast } = useToast();
  return (
    <button type="button" onClick={() => showToast('Guardado', variant)}>
      Mostrar
    </button>
  );
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('ToastProvider', () => {
  it('shows a notice and hides it after 4 seconds', () => {
    render(
      <ToastProvider>
        <Trigger />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByText('Mostrar'));
    expect(screen.getByRole('status').textContent).toContain('Guardado');

    act(() => {
      vi.advanceTimersByTime(3999);
    });
    expect(screen.queryByText('Guardado')).not.toBeNull();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.queryByText('Guardado')).toBeNull();
  });

  it('uses role alert for errors', () => {
    render(
      <ToastProvider>
        <Trigger variant="error" />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByText('Mostrar'));
    expect(screen.getByRole('alert').textContent).toContain('Guardado');
  });

  it('closes with the close button', () => {
    render(
      <ToastProvider>
        <Trigger />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByText('Mostrar'));
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar aviso' }));
    expect(screen.queryByText('Guardado')).toBeNull();
  });

  it('keeps at most 3 notices', () => {
    render(
      <ToastProvider>
        <Trigger />
      </ToastProvider>,
    );
    const button = screen.getByText('Mostrar');
    for (let i = 0; i < 5; i += 1) fireEvent.click(button);
    expect(screen.getAllByRole('status')).toHaveLength(3);
  });

  it('throws when useToast is used outside the provider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<Trigger />)).toThrow('ToastProvider');
    spy.mockRestore();
  });
});
