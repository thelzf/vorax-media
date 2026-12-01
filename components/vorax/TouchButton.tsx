'use client';

import { useState } from 'react';
import { touchFeedback } from '../../lib/vorax-state.mjs';

type TouchButtonProps = {
  label: string;
  className?: string;
  style: React.CSSProperties;
  onActivate: () => void;
  disabled?: boolean;
  children?: React.ReactNode;
};

export function TouchButton({
  label,
  className = '',
  style,
  onActivate,
  disabled = false,
  children,
}: TouchButtonProps) {
  const [pressed, setPressed] = useState(false);
  const release = () => setPressed(false);

  return (
    <button
      aria-label={label}
      disabled={disabled}
      className={`exactZone ${className} ${touchFeedback(pressed)}`}
      style={style}
      onClick={onActivate}
      onPointerDown={() => !disabled && setPressed(true)}
      onPointerUp={release}
      onPointerCancel={release}
      onPointerLeave={release}
      onContextMenu={(event) => event.preventDefault()}
    >
      {children}
    </button>
  );
}
