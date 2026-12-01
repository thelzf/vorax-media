import type { ReactNode } from 'react';
import { Car, Monitor, Settings, Volume2, Wifi } from 'lucide-react';
import { CockpitGrid } from './CockpitGrid';
import { CockpitPanel } from './CockpitPanel';

export function SettingsCockpitView(props: Record<'system' | 'interface' | 'categories' | 'audio' | 'connectivity' | 'vehicle', ReactNode>) {
  return <CockpitGrid className="cockpitSettingsGrid">
    <CockpitPanel region="topPrimary" title="Sistema" icon={Settings}>{props.system}</CockpitPanel>
    <CockpitPanel region="topSecondary" title="Tela e interface" icon={Monitor}>{props.interface}</CockpitPanel>
    <CockpitPanel region="middleRail" className="cockpitActionRail">{props.categories}</CockpitPanel>
    <CockpitPanel region="lowerLeft" title="Áudio" icon={Volume2}>{props.audio}</CockpitPanel>
    <CockpitPanel region="lowerCenter" title="Conectividade" icon={Wifi}>{props.connectivity}</CockpitPanel>
    <CockpitPanel region="lowerRight" title="Veículo" icon={Car}>{props.vehicle}</CockpitPanel>
  </CockpitGrid>;
}
