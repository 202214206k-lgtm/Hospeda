import { NavLink } from 'react-router-dom';
import type { ActiveMode } from '../../types/user';

interface NavItem {
  to: string;
  label: string;
  /** Material Symbols icon name. */
  icon: string;
  /** Match only the exact path (needed for "/" and "/anfitrion"). */
  end?: boolean;
}

const GUEST_ITEMS: readonly NavItem[] = [
  { to: '/', label: 'Explorar', icon: 'search', end: true },
  { to: '/favoritos', label: 'Favoritos', icon: 'favorite' },
  { to: '/reservas', label: 'Reservas', icon: 'calendar_month' },
  { to: '/perfil', label: 'Perfil', icon: 'person' },
];

const HOST_ITEMS: readonly NavItem[] = [
  { to: '/anfitrion', label: 'Hoy', icon: 'today', end: true },
  { to: '/anfitrion/alojamientos', label: 'Alojamientos', icon: 'home_work' },
  { to: '/anfitrion/reservas', label: 'Reservas', icon: 'event_note' },
  { to: '/perfil', label: 'Perfil', icon: 'person' },
];

/** Fixed bottom bar with exactly 4 tabs, depending on the active mode. */
export function BottomNav({ mode }: { mode: ActiveMode }) {
  const items = mode === 'host' ? HOST_ITEMS : GUEST_ITEMS;

  return (
    <nav
      aria-label="Navegación principal"
      className="fixed bottom-0 left-1/2 z-20 w-full max-w-[430px] -translate-x-1/2 border-t border-light-outline-variant bg-light-surface pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="flex">
        {items.map((item) => (
          <li key={item.to} className="flex-1">
            <NavLink
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex min-h-[64px] flex-col items-center justify-center gap-[2px] text-[12px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-light-primary ${
                  isActive ? 'text-light-primary' : 'text-light-on-surface-variant'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    aria-hidden="true"
                    className={`material-symbols-outlined text-[24px] ${
                      isActive ? 'icon-filled' : ''
                    }`}
                  >
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
