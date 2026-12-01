import type { ReactNode } from 'react';

export function VoraxMediaPlayer({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`voraxMediaPlayer ${className}`.trim()}>{children}</div>;
}

