import type { ReactNode } from 'react';
import { Radio, SlidersHorizontal, Wifi } from 'lucide-react';
import { CockpitGrid } from './CockpitGrid';
import { CockpitPanel } from './CockpitPanel';

export function HomeCockpitView({
  player,
  map,
  appRail,
  radio,
  equalizer,
  connectivity,
}: {
  player: ReactNode;
  map: ReactNode;
  appRail: ReactNode;
  radio: ReactNode;
  equalizer: ReactNode;
  connectivity: ReactNode;
}) {
  return (
    <CockpitGrid className="cockpitHomeGrid">
      <CockpitPanel region="topPrimary" className="cockpitPlayerPanel">{player}</CockpitPanel>
      <CockpitPanel region="topSecondary" className="cockpitMapPanel">{map}</CockpitPanel>
      <CockpitPanel region="middleRail" className="cockpitAppRailPanel">{appRail}</CockpitPanel>
      <CockpitPanel region="lowerLeft" title="Rádio FM" icon={Radio}>{radio}</CockpitPanel>
      <CockpitPanel region="lowerCenter" title="Som" icon={SlidersHorizontal}>{equalizer}</CockpitPanel>
      <CockpitPanel region="lowerRight" title="Conectividade" icon={Wifi}>{connectivity}</CockpitPanel>
    </CockpitGrid>
  );
}
