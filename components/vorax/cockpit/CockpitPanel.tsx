import type { ComponentType, ReactNode } from 'react';
import type { CockpitRegion } from './CockpitGrid';

export function CockpitPanel({
  region,
  title,
  icon: Icon,
  className = '',
  children,
}: {
  region: CockpitRegion;
  title?: string;
  icon?: ComponentType<{ className?: string }>;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={`cockpitPanel cockpitRegion-${region} ${className}`.trim()}>
      {title && <h2>{Icon && <Icon />}{title}</h2>}
      {children}
    </section>
  );
}
