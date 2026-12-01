export function SpotifyBrandIcon({ className = '' }: { className?: string }) {
  return (
    <span className={`spotifyBrandIcon ${className}`} aria-hidden="true">
      <svg viewBox="0 0 48 48" role="presentation">
        <circle cx="24" cy="24" r="23" fill="currentColor" />
        <path d="M12 18.5c8-2.3 17.9-1.6 25 2.1" />
        <path d="M13.5 24.7c7-1.8 15.5-1.2 21.8 2" />
        <path d="M15 30.6c5.9-1.3 12.5-.8 17.8 1.8" />
      </svg>
    </span>
  );
}
