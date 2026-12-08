// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { MainNavLayout } from '../../app/layouts/MainNavLayout';
import { BottomNav } from '../navigation/BottomNav';
import { ContextualHeader } from '../navigation/ContextualHeader';

afterEach(cleanup);

function renderNav(mode: 'guest' | 'host', path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <BottomNav mode={mode} />
    </MemoryRouter>,
  );
}

function tabs() {
  const nav = screen.getByRole('navigation', { name: 'Navegación principal' });
  return within(nav).getAllByRole('link');
}

describe('BottomNav', () => {
  it('renders exactly 4 tabs in guest mode', () => {
    renderNav('guest');
    expect(tabs().map((link) => link.textContent)).toEqual([
      'search' + 'Explorar',
      'favorite' + 'Favoritos',
      'calendar_month' + 'Reservas',
      'person' + 'Perfil',
    ]);
    expect(tabs().map((link) => link.getAttribute('href'))).toEqual([
      '/',
      '/favoritos',
      '/reservas',
      '/perfil',
    ]);
  });

  it('renders exactly 4 tabs in host mode', () => {
    renderNav('host');
    expect(tabs()).toHaveLength(4);
    expect(tabs().map((link) => link.getAttribute('href'))).toEqual([
      '/anfitrion',
      '/anfitrion/alojamientos',
      '/anfitrion/reservas',
      '/perfil',
    ]);
    expect(screen.getByText('Hoy')).toBeTruthy();
    expect(screen.getByText('Alojamientos')).toBeTruthy();
    expect(screen.queryByText('Explorar')).toBeNull();
  });

  it('marks only the current tab with aria-current', () => {
    renderNav('guest', '/favoritos');
    const current = tabs().filter((link) => link.getAttribute('aria-current') === 'page');
    expect(current).toHaveLength(1);
    expect(current[0]?.getAttribute('href')).toBe('/favoritos');
  });

  it('keeps Explorar active only on the exact root path', () => {
    renderNav('guest', '/');
    const current = tabs().filter((link) => link.getAttribute('aria-current') === 'page');
    expect(current.map((link) => link.getAttribute('href'))).toEqual(['/']);
  });

  it('keeps Perfil active on its sub-pages', () => {
    renderNav('guest', '/perfil/seguridad');
    const current = tabs().filter((link) => link.getAttribute('aria-current') === 'page');
    expect(current.map((link) => link.getAttribute('href'))).toEqual(['/perfil']);
  });

  it('does not mark Hoy active on the host bookings page', () => {
    renderNav('host', '/anfitrion/reservas');
    const current = tabs().filter((link) => link.getAttribute('aria-current') === 'page');
    expect(current.map((link) => link.getAttribute('href'))).toEqual([
      '/anfitrion/reservas',
    ]);
  });
});

describe('MainNavLayout', () => {
  function renderLayout(props: { suspended?: boolean; mode?: 'guest' | 'host' }) {
    return render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route element={<MainNavLayout {...props} />}>
            <Route path="/" element={<p>Contenido</p>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );
  }

  it('renders the page and the bottom bar', () => {
    renderLayout({});
    expect(screen.getByText('Contenido')).toBeTruthy();
    expect(tabs()).toHaveLength(4);
    expect(screen.queryByText('Tu cuenta está suspendida')).toBeNull();
  });

  it('shows the suspended notice when suspended', () => {
    renderLayout({ suspended: true });
    expect(screen.getByText('Tu cuenta está suspendida')).toBeTruthy();
  });

  it('uses the host bar in host mode', () => {
    renderLayout({ mode: 'host' });
    expect(screen.getByText('Hoy')).toBeTruthy();
  });
});

describe('ContextualHeader', () => {
  function Where() {
    return <p data-testid="where">{useLocation().pathname}</p>;
  }

  it('shows the title and goes back', () => {
    render(
      <MemoryRouter initialEntries={['/', '/perfil']} initialIndex={1}>
        <ContextualHeader title="Mi perfil" />
        <Where />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { name: 'Mi perfil' })).toBeTruthy();
    expect(screen.getByTestId('where').textContent).toBe('/perfil');
    fireEvent.click(screen.getByRole('button', { name: 'Volver' }));
    expect(screen.getByTestId('where').textContent).toBe('/');
  });

  it('can hide the back button', () => {
    render(
      <MemoryRouter>
        <ContextualHeader title="Explorar" showBack={false} />
      </MemoryRouter>,
    );
    expect(screen.queryByRole('button', { name: 'Volver' })).toBeNull();
  });
});
