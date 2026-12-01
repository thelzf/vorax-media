import { useState, type ReactNode } from 'react';
import { GitBranch, History, Navigation, Settings, Star } from 'lucide-react';
import { VoraxPageHeader } from '../cockpit/VoraxPageHeader';
import { VoraxSurface } from '../cockpit/VoraxSurface';

const tabs = [
  { id: 'map', label: 'Mapa', icon: Navigation },
  { id: 'routes', label: 'Rotas', icon: GitBranch },
  { id: 'favorites', label: 'Favoritos', icon: Star },
  { id: 'history', label: 'Histórico', icon: History },
  { id: 'settings', label: 'Configurações', icon: Settings },
];

export function NavigationPageView({ map, routes, instructions, destinations, onTab }: {
  map: ReactNode; routes: ReactNode; instructions: ReactNode; destinations: ReactNode; onTab?: (id: string) => void;
}) {
  const [activeTab, setActiveTab] = useState('map');
  const selectTab = (id: string) => { setActiveTab(id); onTab?.(id); };
  return <div className="voraxNavigationPage">
    <VoraxPageHeader title="Navegação" description="Rotas, trânsito em tempo real e seus destinos salvos." tabs={tabs} activeTab={activeTab} onTab={selectTab} />
    <VoraxSurface className="navigationMapSurface">{map}</VoraxSurface>
    <VoraxSurface className="navigationRoutesSurface" title="Rotas Alternativas">{routes}</VoraxSurface>
    <VoraxSurface className="navigationInstructionsSurface" title="Próximas Instruções">{instructions}</VoraxSurface>
    <VoraxSurface className="navigationDestinationsSurface">{destinations}</VoraxSurface>
  </div>;
}
