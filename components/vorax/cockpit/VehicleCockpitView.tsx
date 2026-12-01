import type { ReactNode } from 'react';
import { Activity, Car, Fuel, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { CockpitGrid } from './CockpitGrid';
import { CockpitPanel } from './CockpitPanel';

export function VehicleCockpitView(props: Record<'overview' | 'status' | 'modes' | 'sensors' | 'consumption' | 'controls', ReactNode>) {
  return <CockpitGrid className="cockpitVehicleGrid">
    <CockpitPanel region="topPrimary" title="Onix Plus 2021" icon={Car}>{props.overview}</CockpitPanel>
    <CockpitPanel region="topSecondary" title="Status do veículo" icon={ShieldCheck}>{props.status}</CockpitPanel>
    <CockpitPanel region="middleRail" className="cockpitActionRail">{props.modes}</CockpitPanel>
    <CockpitPanel region="lowerLeft" title="Sensores em tempo real" icon={Activity}>{props.sensors}</CockpitPanel>
    <CockpitPanel region="lowerCenter" title="Consumo" icon={Fuel}>{props.consumption}</CockpitPanel>
    <CockpitPanel region="lowerRight" title="Controles" icon={SlidersHorizontal}>{props.controls}</CockpitPanel>
  </CockpitGrid>;
}
