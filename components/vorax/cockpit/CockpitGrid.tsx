import type { ReactNode } from 'react';

export type CockpitRegion =
  | 'topPrimary'
  | 'topSecondary'
  | 'middleRail'
  | 'lowerLeft'
  | 'lowerCenter'
  | 'lowerRight';

export function CockpitGrid({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`cockpitGrid ${className}`.trim()}>{children}</div>;
}
