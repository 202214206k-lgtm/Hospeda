import type { ReactNode } from 'react';

/** Centered 430 px column that simulates a phone on any screen size. */
export function MobileShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative mx-auto min-h-screen w-full max-w-[430px] bg-light-surface text-light-on-surface min-[431px]:border-x min-[431px]:border-light-outline-variant">
      {children}
    </div>
  );
}
