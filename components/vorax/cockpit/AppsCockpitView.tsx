import type { ReactNode } from 'react';
import { Folder, Grid2X2, RefreshCw, Star, Store } from 'lucide-react';
import { CockpitGrid } from './CockpitGrid';
import { CockpitPanel } from './CockpitPanel';

export function AppsCockpitView(props: Record<'favorites' | 'store' | 'categories' | 'installed' | 'storage' | 'updates', ReactNode>) {
  return <CockpitGrid className="cockpitAppsGrid">
    <CockpitPanel region="topPrimary" title="Meus Apps" icon={Star}>{props.favorites}</CockpitPanel>
    <CockpitPanel region="topSecondary" title="Vorax Store" icon={Store}>{props.store}</CockpitPanel>
    <CockpitPanel region="middleRail" className="cockpitActionRail">{props.categories}</CockpitPanel>
    <CockpitPanel region="lowerLeft" title="Apps da Central" icon={Grid2X2}>{props.installed}</CockpitPanel>
    <CockpitPanel region="lowerCenter" title="Armazenamento" icon={Folder}>{props.storage}</CockpitPanel>
    <CockpitPanel region="lowerRight" title="Atualizações" icon={RefreshCw}>{props.updates}</CockpitPanel>
  </CockpitGrid>;
}
