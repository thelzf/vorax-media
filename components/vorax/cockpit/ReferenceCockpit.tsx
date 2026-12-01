import { useState, type CSSProperties, type ReactNode } from 'react';
import { Play } from 'lucide-react';
import { initialState } from '../../../lib/vorax-state.mjs';

const pages = ['home', 'media', 'navigation', 'apps', 'phone', 'vehicle', 'settings'];
const menu = ['Início', 'Multimídia', 'Navegação', 'Apps', 'Telefone', 'Veículo', 'Configurações'];
const tabs: Record<string, [number, string[]]> = {
  media: [478, ['Reproduzir', 'Rádio FM/AM', 'Streaming', 'Biblioteca', 'Vídeo', 'Entradas']],
  navigation: [825, ['Mapa', 'Rotas', 'Favoritos', 'Histórico', 'Configurações']],
  apps: [877, ['Todos', 'Entretenimento', 'Produtividade', 'Veicular']],
  phone: [778, ['Discador', 'Contatos', 'Histórico', 'Mensagens', 'Dispositivos']],
  vehicle: [803, ['Visão Geral', 'Diagnóstico', 'Desempenho', 'Manutenção', 'Personalização']],
};
type Box = [number, number, number, number];
function position([left, top, width, height]: Box): CSSProperties {
  return { left, top, width, height };
}
type Props = {
  state: typeof initialState;
  dispatch: (action: Record<string, unknown>) => void;
  scale: number;
  number: string;
  setNumber: (number: string) => void;
  notify: (message: string) => void;
  toast: string;
  livePlayer?: ReactNode;
  liveFooter?: ReactNode;
};

export function ReferenceCockpit({ state, dispatch, scale, number, setNumber, notify, toast, livePlayer, liveFooter }: Props) {
  const page = state.page;
  const [selected, select] = useState<Record<string, string>>({});
  const [sleeping, sleep] = useState(false);
  const [brightness, setBrightness] = useState(80);
  const navigate = (page: string) => dispatch({ type: 'navigate', page });
  const spotify = () => dispatch({ type: 'openSpotify' });
  const click = (label: string, box: Box, action = () => notify(label), content?: ReactNode, current?: boolean) =>
    <button key={label} className={'referenceControl' + (content ? ' changed' : '')} style={position(box)}
      aria-label={label} aria-current={current ? 'page' : undefined} onClick={action}>{content}</button>;
  const group = (labels: string[], box: Box, columns: number, action: (label: string, index: number) => void,
    value?: string, original?: string) => labels.map((label, i) => {
    const [x,y,w,h] = box;
    const width = w / columns, height = h / Math.ceil(labels.length / columns);
    const changed = value !== undefined && value !== original && (label === value || label === original);
    return click(label, [x + i % columns * width, y + Math.floor(i / columns) * height, width, height],
      () => action(label,i), changed ? <span className={label === value ? 'lit' : ''}>{label}</span> : undefined);
  });
  const choose = (key: string, value: string) => select(previous => ({ ...previous, [key]: value }));
  const openApp = (name: string) => name === 'Spotify' ? spotify() : name === 'Mais Apps' ? navigate('apps') : notify(name);
  const playing = (box: Box) => click(state.playing ? 'Pausar' : 'Reproduzir música', box,
    () => dispatch({type:'togglePlayback'}), state.playing ? undefined : <Play fill="currentColor" />);
  const range = (label: string, box: Box, value: number, original: number, change: (n: number) => void) =>
    <label className={'referenceRange' + (value !== original ? ' changed' : '')} style={position(box)}>
      <input type="range" min="0" max="100" aria-label={label} value={value} onChange={e => change(Number(e.target.value))} />
      {value !== original && <output>{value}%</output>}
    </label>;
  const volume = (box: Box) => range('Volume',box,state.volume,70,n=>dispatch({type:'setVolume',value:n}));
  const radio = (box: Box, readout: Box) => <>
    {group(['88.1','94.5','98.7','102.7','106.3'],box,5,label=>dispatch({type:'setFrequency',frequency:Number(label)}),String(state.frequency),'102.7')}
    {state.frequency !== 102.7 && <output className="referenceValue" style={position(readout)}>{state.frequency} MHz</output>}
  </>;
  const tab = tabs[page];
  const menuEdges: Record<string,number[]> = {
    home:[98,204,309,413,506,606,705,800], media:[99,208,309,411,509,606,702,798],
    apps:[96,202,308,411,507,605,702,796], navigation:[96,203,316,416,507,605,702,796],
    phone:[96,203,309,411,505,604,702,798], vehicle:[96,204,310,412,509,602,699,805],
    settings:[95,201,308,410,507,604,701,798],
  };
  const edges = menuEdges[page];
  return <div className="cockpitStage"><main className="referenceFrame" style={{'--cockpit-scale':scale} as CSSProperties}>
    <img className="referenceArtwork" src={'/cockpit/screens/'+page+'.webp'} alt={'Central multimídia Vorax OS · '+menu[pages.indexOf(page)]} />
    <nav aria-label="Menu principal">{menu.map((name,i)=>click(name,[14,edges[i],164,edges[i+1]-edges[i]],()=>navigate(pages[i]),undefined,page===pages[i]))}</nav>
    {click('Abrir início',[670,0,360,84],()=>navigate('home'))}
    {tab && <nav aria-label="Seções">{group(tab[1],[tab[0],110,1653-tab[0],62],tab[1].length,name=>choose(page,name),selected[page],tab[1][0])}</nav>}
    {page === 'home' && <>
      {click('Abrir navegação',[935,106,722,314],()=>navigate('navigation'))}
      {group(['Spotify','Apple Music','YouTube','Netflix','Disney+','Waze','IPTV','Mais Apps'],[223,450,1430,115],8,openApp)}
      {radio([228,725,391,46],[401,650,156,58])}
      {group(['CarPlay','Bluetooth','Android Auto','Tela Espelhada'],[1196,595,458,185],2,notify)}
      {click('Ajustar som',[715,595,457,183],()=>navigate('media'))}
    </>}
    {(page === 'home' || page === 'media') && (livePlayer ?
      <div className="referenceLive" style={position(page==='home'?[194,104,721,317]:[204,214,649,290])}>{livePlayer}</div> :
      <>{click('Abrir Spotify',page==='home'?[228,116,203,258]:[222,224,206,251],spotify)}
      {playing(page==='home'?[631,317,75,76]:[600,414,75,76])}
      {click('Controles do Spotify',page==='home'?[448,176,444,140]:[445,275,385,135],spotify)}</>)}
    {page === 'media' && <>
      {radio([884,436,301,42],[998,299,171,60])}
      {group(['Spotify','Apple Music','YouTube Music','Deezer','Bluetooth','USB','AUX'],[222,557,1001,90],7,openApp)}
      {group(['Playlists','Favoritos','Artistas','Álbuns','Músicas','Podcasts'],[229,714,995,72],6,notify)}
      {volume([1320,298,319,52])}
      {group(['Balanço / Fader','Efeitos de Áudio'],[1275,608,369,120],1,notify)}
    </>}
    {page === 'apps' && <>
      {group(['Spotify','YouTube','Netflix','Disney+','Waze','Maps','Adicionar'],[221,278,970,133],7,openApp)}
      {group(['Chrome','Play Store','YouTube Music','Deezer','Prime Video','IPTV','Globoplay','Amazon Music','TuneIn Rádio','VLC','Arquivos','Fotos'],[222,519,970,241],6,openApp)}
      {click('Editar favoritos',[1060,211,127,45])}{click('Explorar Loja',[1243,437,391,60])}
      {click('Verificar atualizações',[1226,530,424,88])}{click('Armazenamento',[1226,634,424,138])}
    </>}
    {page === 'navigation' && <>
      {group(['Rota Principal','Rota Rápida','Rota Alternativa'],[1179,244,470,206],1,name=>choose('route',name),selected.route,'Rota Principal')}
      {group(['Google Maps','Waze','HERE WeGo','Mapas Offline','Buscar Destino','Casa','Trabalho','Adicionar'],[202,666,1450,104],8,notify)}
      {group(['Vire à direita','Siga em frente','Vire à esquerda'],[1186,516,457,138],1,notify)}
    </>}
    {page === 'phone' && <>
      {number !== '(17) 99999-1234' && <output className="referenceValue phoneNumber" style={position([218,225,323,69])}>{number}</output>}
      {click('Apagar dígito',[540,224,59,72],()=>setNumber(number.slice(0,-1)))}
      {group('123456789*0#'.split(''),[216,321,383,352],3,digit=>setNumber((number+digit).slice(-19)))}
      {click('Ligar',[215,688,385,65],()=>notify('Ligando para '+number))}
      {group(['Sincronizar contatos','Sincronizar mensagens','Configurações do Bluetooth'],[655,355,470,94],3,notify)}
      {group(['Mãe','Pai','Namorada','Amigo Lucas'],[1175,247,462,210],1,name=>notify('Ligando para '+name))}
      {group(['Carlos Oficina','Mãe','Entrega'],[656,532,471,203],1,name=>notify('Ligando para '+name))}
    </>}
    {page === 'vehicle' && <>
      {group(['ECO','NORMAL','SPORT'],[1305,485,337,76],3,mode=>dispatch({type:'setDriveMode',mode}),state.driveMode,'NORMAL')}
      {group(['Travar','Destravar','Vidros','Retrovisores','Start/Stop','Controle de Tração','Ar-condicionado'],[215,725,672,80],7,notify)}
      {group(['Faróis','DRL','Neblina','Interna (LED)'],[928,728,376,78],4,notify)}
      {click('Calibrar pneus',[795,439,128,40])}
      {group(['D','N','R'],[1307,613,182,48],3,n=>choose('gear',n),selected.gear,'D')}
    </>}
    {page === 'settings' && <>
      {volume([1082,238,257,41])}
      {range('Brilho da tela',[680,239,300,43],brightness,80,setBrightness)}
      {(['wifi','bluetooth','animations','navigationAudio'] as const).map((key,i)=>{
        const boxes: Box[]=[[465,538,65,42],[465,588,65,42],[923,390,58,40],[1288,422,53,42]];
        return click(['Wi-Fi','Bluetooth','Animações','Áudio de navegação'][i],boxes[i],()=>dispatch({type:'toggleSetting',key}),state.settings[key]?undefined:<span>Off</span>);
      })}
      {group(['Automático','Claro','Escuro'],[679,310,303,36],3,name=>choose('display',name),selected.display,'Automático')}
      {group(['Portas e Travamento','Iluminação','Retrovisores','Ar-condicionado','Sensores e Assistências','Modo de Condução'],[579,536,298,247],1,notify)}
      {group(['Temas','Cores do Sistema','Planos de Fundo','Logo e Identidade'],[918,646,355,141],1,notify)}
    </>}
    {liveFooter ? <div className="referenceLive" style={position([0,817,1672,124])}>{liveFooter}</div> : <>
      {playing([588,832,96,90])}{volume([1053,850,339,51])}
      {click('Ajustes de som',[1415,837,112,80],()=>navigate('settings'))}
      {click('Desligar tela',[1540,837,105,80],()=>sleep(true))}
    </>}
    {sleeping && <button className="referenceWake" onClick={()=>sleep(false)} aria-label="Ligar tela" />}
    {toast && <div role="status" className="toast">{toast}</div>}
  </main></div>;
}
