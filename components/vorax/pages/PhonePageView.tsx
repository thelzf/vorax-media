import { useState, type ReactNode } from 'react';
import { Contact, History, Mail, MessageSquare, Phone, Smartphone, Users, Bluetooth } from 'lucide-react';
import { VoraxPageHeader } from '../cockpit/VoraxPageHeader';
import { VoraxSurface } from '../cockpit/VoraxSurface';
const tabs = [{id:'dialer',label:'Discador',icon:Phone},{id:'contacts',label:'Contatos',icon:Contact},{id:'history',label:'Histórico',icon:History},{id:'messages',label:'Mensagens',icon:Mail},{id:'devices',label:'Dispositivos',icon:Bluetooth}];
export function PhonePageView({ dialer, device, recent, favorites, messages, onTab }: { dialer:ReactNode; device:ReactNode; recent:ReactNode; favorites:ReactNode; messages:ReactNode; onTab?:(id:string)=>void }) {
 const [active,setActive]=useState('dialer'); const choose=(id:string)=>{setActive(id);onTab?.(id);};
 return <div className="voraxPhonePage"><VoraxPageHeader title="Telefone" description="Chamadas, contatos, mensagens e gerenciamento de dispositivos." tabs={tabs} activeTab={active} onTab={choose}/><VoraxSurface className="phoneDialerSurface">{dialer}</VoraxSurface><VoraxSurface className="phoneDeviceSurface" title="Dispositivo Conectado" icon={Smartphone}>{device}</VoraxSurface><VoraxSurface className="phoneRecentSurface" title="Últimas Chamadas" icon={History}>{recent}</VoraxSurface><VoraxSurface className="phoneFavoritesSurface" title="Favoritos" icon={Users}>{favorites}</VoraxSurface><VoraxSurface className="phoneMessagesSurface" title="Mensagens" icon={MessageSquare}>{messages}</VoraxSurface></div>;
}
