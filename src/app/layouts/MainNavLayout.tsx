import { Outlet } from 'react-router-dom';
import { SuspendedBanner } from '../../components/feedback/SuspendedBanner';
import { BottomNav } from '../../components/navigation/BottomNav';
import type { ActiveMode } from '../../types/user';
import { MobileShell } from './MobileShell';

interface MainNavLayoutProps {
  /** Which bottom bar to show. */
  mode?: ActiveMode;
  /** Shows the fixed "Tu cuenta está suspendida" notice. */
  suspended?: boolean;
}

/** Layout for screens that show the bottom navigation bar. */
export function MainNavLayout({
  mode = 'guest',
  suspended = false,
}: MainNavLayoutProps) {
  return (
    <MobileShell>
      {suspended ? <SuspendedBanner /> : null}
      <main className="pb-[72px]">
        <Outlet />
      </main>
      <BottomNav mode={mode} />
    </MobileShell>
  );
}
