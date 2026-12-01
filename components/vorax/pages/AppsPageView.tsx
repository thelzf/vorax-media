import { useState, type ReactNode } from 'react';
import { BriefcaseBusiness, Car, Clapperboard, Grid2X2, PackageOpen, Pencil, RefreshCw, ShoppingBag, Star } from 'lucide-react';
import { VoraxPageHeader } from '../cockpit/VoraxPageHeader';
import { VoraxSurface } from '../cockpit/VoraxSurface';

const tabs = [
  { id: 'all', label: 'Todos', icon: Grid2X2 },
  { id: 'entertainment', label: 'Entretenimento', icon: Clapperboard },
  { id: 'productivity', label: 'Produtividade', icon: BriefcaseBusiness },
  { id: 'vehicle', label: 'Veicular', icon: Car },
];

export function AppsPageView({ favorites, installed, store, updates, storage, onCategory }: {
  favorites: ReactNode; installed: ReactNode; store: ReactNode; updates: ReactNode; storage: ReactNode;
  onCategory?: (id: string) => void;
}) {
  const [activeTab, setActiveTab] = useState('all');
  const selectTab = (id: string) => { setActiveTab(id); onCategory?.(id); };
  return <div className="voraxAppsPage">
    <VoraxPageHeader title="Apps" description="Acesse, gerencie e instale aplicativos na sua central Vorax OS." tabs={tabs} activeTab={activeTab} onTab={selectTab} />
    <VoraxSurface className="appsFavoritesSurface" title="Meus Apps (Favoritos)" icon={Star} action={<button className="surfaceAction" onClick={() => onCategory?.('edit')}><Pencil />Editar</button>}>{favorites}</VoraxSurface>
    <VoraxSurface className="appsInstalledSurface" title="Apps da Central" icon={Grid2X2}>{installed}</VoraxSurface>
    <VoraxSurface className="appsStoreSurface" title="Loja de Apps (Vorax Store)" icon={ShoppingBag}>{store}</VoraxSurface>
    <VoraxSurface className="appsUpdatesSurface" title="Atualizações" icon={RefreshCw}>{updates}</VoraxSurface>
    <VoraxSurface className="appsStorageSurface" title="Armazenamento" icon={PackageOpen}>{storage}</VoraxSurface>
  </div>;
}
