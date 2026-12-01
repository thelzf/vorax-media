import type { ReactNode } from 'react';
import { Clock3, Navigation, Route, Settings, Star } from 'lucide-react';
import { CockpitGrid } from './CockpitGrid';
import { CockpitPanel } from './CockpitPanel';

export function NavigationCockpitView(props: Record<'map' | 'routes' | 'destinations' | 'favorites' | 'traffic' | 'options', ReactNode>) {
  return <CockpitGrid className="cockpitNavigationGrid">
    <CockpitPanel region="topPrimary" title="Rota ativa" icon={Navigation}>{props.map}</CockpitPanel>
    <CockpitPanel region="topSecondary" title="Rotas alternativas" icon={Route}>{props.routes}</CockpitPanel>
    <CockpitPanel region="middleRail" className="cockpitActionRail">{props.destinations}</CockpitPanel>
    <CockpitPanel region="lowerLeft" title="Destinos salvos" icon={Star}>{props.favorites}</CockpitPanel>
    <CockpitPanel region="lowerCenter" title="Trânsito" icon={Clock3}>{props.traffic}</CockpitPanel>
    <CockpitPanel region="lowerRight" title="Opções de rota" icon={Settings}>{props.options}</CockpitPanel>
  </CockpitGrid>;
}
