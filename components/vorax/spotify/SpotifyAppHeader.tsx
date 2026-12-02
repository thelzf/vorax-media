import { SpotifyLogo } from './SpotifyLogo';
import {
  ArrowLeft,
  Heart,
  Home,
  Library,
  ListMusic,
  Podcast,
  Search,
} from 'lucide-react';

const tabs = [
  ['home', 'Início', Home],
  ['search', 'Pesquisar', Search],
  ['library', 'Sua Biblioteca', Library],
  ['playlists', 'Playlists', ListMusic],
  ['podcasts', 'Podcasts', Podcast],
  ['liked', 'Curtidas', Heart],
] as const;

export function SpotifyAppHeader({
  activeTab,
  onBack,
  onSelectTab,
}: {
  activeTab: string;
  onBack: () => void;
  onSelectTab: (tab: string) => void;
}) {
  return (
    <>
      <div className="catalogBrand">
        <button
          className="spotifyCockpitBack"
          onClick={onBack}
          aria-label="Voltar"
        >
          <ArrowLeft />
        </button>
        <SpotifyLogo />
        <strong>Spotify</strong>
        <button
          className="catalogSearchShortcut"
          onClick={() => onSelectTab('search')}
        >
          <Search />
          Buscar músicas, artistas, playlists...
        </button>
      </div>
      <nav className="spotifyCockpitRail" aria-label="Navegação do Spotify">
        {tabs.map(([tab, label, Icon]) => (
          <button
            key={tab}
            aria-current={activeTab === tab ? 'page' : undefined}
            className={activeTab === tab ? 'isActive' : ''}
            onClick={() => onSelectTab(tab)}
          >
            <Icon />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </>
  );
}
