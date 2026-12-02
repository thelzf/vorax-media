import { AudioLines, BookOpen, Disc3, Dumbbell, Gamepad2, Music2, Route, Zap } from 'lucide-react';
import { useState, type CSSProperties } from 'react';

const playlistIcons = [
  [/academia|gym|treino/i, Dumbbell], [/eletr[oô]nica|dance/i, AudioLines],
  [/phonk|funk/i, Zap], [/rave/i, Disc3], [/viagem|estrada/i, Route],
  [/estudo|leitura/i, BookOpen], [/cs2|gam(e|ing)/i, Gamepad2],
] as const;

function PlaylistGlyph({ name }: { name: string }) {
  const Icon = playlistIcons.find(([pattern]) => pattern.test(name))?.[1] ?? Music2;
  return <Icon aria-hidden="true" />;
}
export function PlaylistArtwork({ src, name, className = '' }: { src?: string; name: string; className?: string }) {
  const [failed, setFailed] = useState('');
  if (src && src !== failed) {
    return <img className={'spotifyAppArtwork playlistArtwork '+className} alt="" src={src} onError={() => setFailed(src)} />;
  }
  const hue = Array.from(name).reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) % 360, 0);
  return <span aria-hidden="true" className={'spotifyAppArtwork playlistArtwork playlistIllustration '+className}
    style={{ '--playlist-hue': hue } as CSSProperties}><PlaylistGlyph name={name} /></span>;
}
