import { Car, Grid2X2, Home, Music2, Navigation, Phone, Settings } from 'lucide-react';

const destinations = [
  ['home', 'Início', Home],
  ['media', 'Multimídia', Music2],
  ['navigation', 'Navegação', Navigation],
  ['apps', 'Apps', Grid2X2],
  ['phone', 'Telefone', Phone],
  ['vehicle', 'Veículo', Car],
  ['settings', 'Configurações', Settings],
] as const;

export function CockpitSidebar({
  activePage,
  onNavigate,
}: {
  activePage: string;
  onNavigate: (page: string) => void;
}) {
  const selected = activePage === 'spotify' ? 'media' : activePage;
  return (
    <nav className="cockpitSidebar" style={{ backgroundImage: `url("/cockpit/menu-${selected}.webp")` }} aria-label="Menu principal">
      {destinations.map(([id, label, Icon]) => (
        <button
          key={id}
          className={selected === id ? 'active' : ''}
          aria-current={selected === id ? 'page' : undefined}
          onClick={() => onNavigate(id)}
        >
          <Icon /><span>{label}</span>
        </button>
      ))}
    </nav>
  );
}
