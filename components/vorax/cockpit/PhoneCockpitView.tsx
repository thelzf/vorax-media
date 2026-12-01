import type { ReactNode } from 'react';
import { Bluetooth, Clock3, MessageSquare, Phone, Star } from 'lucide-react';
import { CockpitGrid } from './CockpitGrid';
import { CockpitPanel } from './CockpitPanel';

export function PhoneCockpitView(props: Record<'dialer' | 'device' | 'actions' | 'recent' | 'favorites' | 'messages', ReactNode>) {
  return <CockpitGrid className="cockpitPhoneGrid">
    <CockpitPanel region="topPrimary" title="Discador" icon={Phone}>{props.dialer}</CockpitPanel>
    <CockpitPanel region="topSecondary" title="Dispositivo conectado" icon={Bluetooth}>{props.device}</CockpitPanel>
    <CockpitPanel region="middleRail" className="cockpitActionRail">{props.actions}</CockpitPanel>
    <CockpitPanel region="lowerLeft" title="Últimas chamadas" icon={Clock3}>{props.recent}</CockpitPanel>
    <CockpitPanel region="lowerCenter" title="Favoritos" icon={Star}>{props.favorites}</CockpitPanel>
    <CockpitPanel region="lowerRight" title="Mensagens" icon={MessageSquare}>{props.messages}</CockpitPanel>
  </CockpitGrid>;
}
