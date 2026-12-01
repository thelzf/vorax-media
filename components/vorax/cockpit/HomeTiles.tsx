const apps = [
  ['Spotify', 'spotify'], ['Apple Music', 'apple'], ['YouTube', 'youtube'], ['Netflix', 'netflix'],
  ['Disney+', 'disney'], ['Waze', 'waze'], ['IPTV', 'iptv'], ['Mais Apps', 'more'],
];
const connections = [
  ['CarPlay', 'carplay', 'Conectado'], ['Bluetooth', 'bluetooth', 'iPhone 14'],
  ['Android Auto', 'android', 'Disponível'], ['Tela Espelhada', 'mirror', 'Desativada'],
];

export function HomeTiles({ kind, onSelect }: { kind: 'apps' | 'connections'; onSelect: (label: string) => void }) {
  return <div className={kind === 'apps' ? 'homeAppTiles' : 'homeConnectionTiles'}>
    {(kind === 'apps' ? apps : connections).map(([label, asset, status]) =>
      <button key={asset} type="button" aria-label={[label,status].filter(Boolean).join(', ')} onClick={()=>onSelect(label)}>
        <img src={'/cockpit/home/'+asset+'.webp'} alt="" draggable={false} />
      </button>)}
  </div>;
}
