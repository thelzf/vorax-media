import type { ComponentType, ReactNode } from 'react';

export function VoraxSurface({
  title,
  icon: Icon,
  action,
  className = '',
  children,
}: {
  title?: string;
  icon?: ComponentType<{ 'aria-hidden'?: boolean }>;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={`voraxSurface ${className}`.trim()}>
      {(title || action) && (
        <header className="voraxSurfaceHeader">
          {title && <h2>{Icon && <Icon aria-hidden />}{title}</h2>}
          {action}
        </header>
      )}
      <div className="voraxSurfaceBody">{children}</div>
    </section>
  );
}

