import { ArrowLeft, Heart, Home, Library, ListMusic, Search } from 'lucide-react';

const tabs = [
  ['home', 'Início', Home],
  ['search', 'Buscar', Search],
  ['library', 'Sua Biblioteca', Library],
  ['playlists', 'Playlists', ListMusic],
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
    <nav className="spotifyCockpitRail" aria-label="Navegação do Spotify">
      <button className="spotifyCockpitBack" onClick={onBack} aria-label="Voltar">
        <ArrowLeft /><span>Voltar</span>
      </button>
        {tabs.map(([tab, label, Icon]) => (
          <button
            key={tab}
            className={activeTab === tab ? 'isActive' : ''}
            onClick={() => onSelectTab(tab)}
          >
            <Icon />
            <span>{label}</span>
          </button>
        ))}
    </nav>
  );
}
