'use client';
import { useEffect, useReducer, useState } from 'react';
import * as I from 'lucide-react';
import {
  fitScale,
  initialState,
  voraxReducer,
} from '../lib/vorax-state.mjs';
import { useSpotifyAuth } from '../components/vorax/useSpotifyAuth';
import { useSpotifyPlayer } from '../components/vorax/useSpotifyPlayer';
import { useSpotifyCatalog } from '../components/vorax/useSpotifyCatalog';
import { SpotifyAppScreen } from '../components/vorax/spotify/SpotifyAppScreen';
import { SpotifyBottomPlayer } from '../components/vorax/spotify/SpotifyBottomPlayer';
import { CockpitFrame } from '../components/vorax/cockpit/CockpitFrame';
import { CockpitBottomPlayer } from '../components/vorax/cockpit/CockpitBottomPlayer';
import { SpotifyLogo } from '../components/vorax/spotify/SpotifyLogo';
import { HomeRadio } from '../components/vorax/cockpit/HomeRadio';
import { HomeTiles } from '../components/vorax/cockpit/HomeTiles';
import { HomeSpotifyPlayer } from '../components/vorax/cockpit/HomeSpotifyPlayer';
import { HomePageView } from '../components/vorax/pages/HomePageView';
import { MediaPageView } from '../components/vorax/pages/MediaPageView';
import { AppsPageView } from '../components/vorax/pages/AppsPageView';
import { NavigationPageView } from '../components/vorax/pages/NavigationPageView';
import { PhonePageView } from '../components/vorax/pages/PhonePageView';
import { VehiclePageView } from '../components/vorax/pages/VehiclePageView';
import { SettingsPageView } from '../components/vorax/pages/SettingsPageView';

const apps = [
  ['Spotify', '♫', '#16d95f'],
  ['YouTube', '▶', '#f22'],
  ['Netflix', 'N', '#e50914'],
  ['Disney+', 'D+', '#3267d9'],
  ['Waze', 'W', '#28c5e8'],
  ['Maps', '●', '#e4b929'],
  ['Chrome', '◎', '#4285f4'],
  ['Play Store', '▷', '#50c878'],
  ['Deezer', '▥', '#a52cff'],
  ['Prime Video', 'prime', '#20a6e9'],
  ['IPTV', 'IPTV', '#7d2aff'],
  ['VLC', '▲', '#f80'],
  ...['YouTube Music', 'Globoplay', 'Amazon Music', 'TuneIn Rádio', 'Arquivos', 'Fotos'].map(name => [name]),
];
function useCockpitScale(spotifyScreen: boolean) {
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const resize = () =>
      setScale(spotifyScreen
        ? Math.min(window.innerWidth / 1760, window.innerHeight / 896)
        : fitScale(window.innerWidth, window.innerHeight));
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [spotifyScreen]);
  return scale;
}
function Row({ icon: Icon, label, sub, right, onClick }: any) {
  const Element = onClick ? 'button' : 'div';
  return (
    <Element className="row" onClick={onClick}>
      {Icon && <Icon />}
      <span>
        <b>{label}</b>
        {sub && <small>{sub}</small>}
      </span>
      {right ?? <I.ChevronRight />}
    </Element>
  );
}
function Toggle({ on, onClick, label }: any) {
  return (
    <button
      aria-label={label}
      className={'toggle ' + (on ? 'on' : '')}
      onClick={onClick}
    >
      <span />
    </button>
  );
}
function Eq() {
  return (
    <div className="eq">
      {[54, 72, 82, 61, 74, 58, 78].map((v, i) => (
        <div key={i}>
          <i style={{ height: v + '%' }} />
          <span>{['60', '150', '400', '1K', '2.5K', '6.3K', '12.5K'][i]}</span>
        </div>
      ))}
    </div>
  );
}
function Radio({ state, dispatch }: any) {
  return (
    <div className="radio">
      <div>
        <I.Radio />
        <b>
          {state.frequency.toFixed(1)} <small>MHz</small>
        </b>
      </div>
      <div>
        {[88.1, 94.5, 98.7, 102.7, 106.3].map((f) => (
          <button
            className={state.frequency === f ? 'active' : ''}
            onClick={() => dispatch({ type: 'setFrequency', frequency: f })}
            key={f}
          >
            {f}
          </button>
        ))}
      </div>
    </div>
  );
}
function MapGraphic({ onOpen }: any) {
  return (
    <button className="map" aria-label="Abrir navegação" onClick={onOpen}>
      <span className="sr-only">500 m · Av. Pedro Vicentini · Catanduva - SP</span>
    </button>
  );
}
function Apps({ list = apps, onOpen }: any) {
  return (
    <div className="appGrid">
      {list.map(([n]: any, i: number) => (
        <button
          key={n + i}
          aria-label={'Abrir ' + n}
          onClick={() => onOpen(n + ' aberto')}
        >
          {n === 'Spotify' ? <span className="spotifyTileLogo"><SpotifyLogo /></span> : <img src={`/cockpit/${(n === 'Disney+' ? 'disney-plus' : encodeURIComponent(n))}.webp`} alt="" className="appArtwork" />}
          <span>{n}</span>
        </button>
      ))}
    </div>
  );
}

export default function Page() {
  const spotifyAuth = useSpotifyAuth();
  const spotify = useSpotifyPlayer(spotifyAuth.token, spotifyAuth.getAccessToken);
  const spotifyCatalog = useSpotifyCatalog(spotifyAuth.token, spotifyAuth.getAccessToken);
  const [state, dispatch] = useReducer(voraxReducer, initialState);
  const scale = useCockpitScale(state.page === 'spotify');
  const [number, setNumber] = useState('(17) 99999-1234');
  const [toast, setToast] = useState('');
  useEffect(() => {
    if (spotifyAuth.pendingRoute) {
      dispatch({
        type: 'restoreSpotifyRoute',
        snapshot: spotifyAuth.pendingRoute,
      });
    }
  }, [spotifyAuth.pendingRoute]);
  const act = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(''), 1500);
  };
  const footer = spotifyAuth.token && !['home','spotify'].includes(state.page) ? (
    <SpotifyBottomPlayer
      player={spotify}
      volume={state.volume}
      onVolume={(value) => dispatch({ type: 'setVolume', value })}
    />
  ) : (
    <CockpitBottomPlayer
      playing={spotifyAuth.token ? !spotify.paused : state.playing}
      extras={state.page === 'spotify' && spotifyAuth.token ? {
        shuffle: spotify.shuffle, repeat: Boolean(spotify.repeatMode), onShuffle: spotify.toggleShuffle, onRepeat: spotify.cycleRepeat
      } : undefined}
      track={spotifyAuth.token ? spotify.track : undefined}
      canSkip={spotifyAuth.token ? spotify.canPlay : true}
      canToggle={spotifyAuth.token ? spotify.canPlay && Boolean(spotify.track.uri) : true}
      onPrevious={spotifyAuth.token ? spotify.previous : ()=>act('Conecte o Spotify para trocar de faixa.')}
      onNext={spotifyAuth.token ? spotify.next : ()=>act('Conecte o Spotify para trocar de faixa.')}
      volume={state.volume}
      onToggle={spotifyAuth.token ? spotify.togglePlay : () => dispatch({ type: 'togglePlayback' })}
      onVolume={value => { dispatch({ type: 'setVolume', value }); if (spotifyAuth.token) void spotify.setVolume(value); }}
      onSettings={() => dispatch({ type: 'navigate', page: 'settings' })}
    />
  );
  return (
    <CockpitFrame
      activePage={state.page}
      dispatch={dispatch}
      footer={footer}
      scale={scale}
      overlay={toast && <div className="toast"><I.Check />{toast}</div>}
    >
      <View
        page={state.page}
        state={state}
        dispatch={dispatch}
        act={act}
        number={number}
        setNumber={setNumber}
        spotify={spotify}
        spotifyAuth={spotifyAuth}
        spotifyCatalog={spotifyCatalog}
      />
    </CockpitFrame>
  );
}

function View(p: any) {
  if (p.page === 'home') return <HomeV {...p} />;
  if (p.page === 'spotify') {
    return (
      <SpotifyAppScreen
        state={p.state}
        dispatch={p.dispatch}
        auth={p.spotifyAuth}
        catalog={p.spotifyCatalog}
        player={p.spotify}
      />
    );
  }
  if (p.page === 'media') return <MediaV {...p} />;
  if (p.page === 'navigation') return <NavV {...p} />;
  if (p.page === 'apps') return <AppsV {...p} />;
  if (p.page === 'phone') return <PhoneV {...p} />;
  if (p.page === 'vehicle') return <VehicleV {...p} />;
  return <SettingsV {...p} />;
}
function HomeV({ state, dispatch, act, spotify, spotifyAuth }: any) {
  return (
    <HomePageView
      player={
        <HomeSpotifyPlayer
          player={spotify}
          connected={Boolean(spotifyAuth.token)}
          playing={state.playing} notify={act} onToggle={() => dispatch({ type: 'togglePlayback' })}
          onOpen={() => dispatch({ type: 'openSpotify' })}
        />
      }
      map={<MapGraphic onOpen={() => dispatch({ type: 'navigate', page: 'navigation' })} />}
      apps={<HomeTiles kind="apps" onSelect={name=>name === 'Spotify' ? dispatch({type:'openSpotify'}) : name === 'Mais Apps' ? dispatch({type:'navigate',page:'apps'}) : act(name+' aberto')} />}
      radio={<HomeRadio frequency={state.frequency} tune={frequency=>dispatch({type:'setFrequency',frequency})} />}
      sound={<button className="homeSoundOpen" aria-label="Ajustar equalizador personalizado" onClick={()=>dispatch({type:'navigate',page:'media'})}><img src="/cockpit/home/equalizer.webp" alt="" /></button>}
      connectivity={<HomeTiles kind="connections" onSelect={name=>act(name+' selecionado')} />}
    />
  );
}
function MediaV({ state, dispatch, act, spotify, spotifyAuth }: any) {
  const sources = [
    'Spotify',
    'Apple Music',
    'YouTube Music',
    'Deezer',
    'Bluetooth',
    'USB',
    'AUX',
  ];
  const library = [
    [I.ListMusic, 'Playlists'],
    [I.Heart, 'Favoritos'],
    [I.CircleUserRound, 'Artistas'],
    [I.Disc3, 'Álbuns'],
    [I.Music2, 'Músicas'],
    [I.Podcast, 'Podcasts'],
  ];
  return (
    <MediaPageView
      player={
        <HomeSpotifyPlayer
          player={spotify}
          connected={Boolean(spotifyAuth.token)}
          playing={state.playing} notify={act} onToggle={() => dispatch({ type: 'togglePlayback' })}
          onOpen={() => dispatch({ type: 'openSpotify' })}
        />
      }
      radio={<Radio state={state} dispatch={dispatch} />}
      sources={
        <div className="cockpitSourceRail">
          {sources.map((name, index) => (
            <button className={index === 0 ? 'chosen' : ''} key={name} onClick={() => name === 'Spotify' ? dispatch({ type: 'openSpotify' }) : act(`${name} selecionado`)}>{name === 'Bluetooth' ? <I.Bluetooth /> : name === 'USB' ? <I.Usb /> : name === 'AUX' ? <I.Cable /> : <img src={`/cockpit/${encodeURIComponent(name)}.webp`} alt="" />}{name}</button>
          ))}
        </div>
      }
      library={
        <div className="cockpitLibraryRail">
          {library.map(([Icon, name]: any) => <button key={name} onClick={() => act(name)}><Icon />{name}</button>)}
        </div>
      }
      sound={
        <div className="cockpitSoundPanel">
          <label>Volume <b>{state.volume}%</b></label>
          <input type="range" value={state.volume} onChange={(event) => dispatch({ type: 'setVolume', value: event.target.value })} />
          <Eq />
          <div className="mediaSoundPreset"><span>Padrão:</span><button onClick={() => act('Preset Personalizado')}>Personalizado <I.ChevronDown /></button></div>
          <button className="mediaSoundAction" onClick={() => act('Balanço / Fader')}><I.Crosshair />Balanço / Fader<I.ChevronRight /></button>
          <button className="mediaSoundAction" onClick={() => act('Efeitos de Áudio')}><I.AudioWaveform />Efeitos de Áudio<I.ChevronRight /></button>
        </div>
      }
    />
  );
}
function NavV({ act }: any) {
  const [selectedRoute, selectRoute] = useState(0);
  const routeNames = ['Rota Principal · 27 min', 'Rota Rápida · 24 min', 'Rota Alternativa · 32 min'];
  const destinations = [[I.Map, 'Google Maps'], [I.Navigation, 'Waze'], [I.MapPin, 'HERE WeGo'], [I.Map, 'Mapas Offline'], [I.Search, 'Buscar Destino'], [I.Home, 'Casa'], [I.Briefcase, 'Trabalho'], [I.Plus, 'Adicionar']];
  return (
    <NavigationPageView
      map={<MapGraphic />}
      routes={<div className="cockpitStack">{routeNames.map((route, index) => <button className={'routeOpt ' + (index === selectedRoute ? 'picked' : '')} onClick={() => selectRoute(index)} key={route}><I.Car />{route}<span>{index === selectedRoute ? '✓' : '○'}</span></button>)}</div>}
      instructions={<div className="cockpitStack"><button className="routeOpt picked" onClick={() => act('Instrução selecionada')}><I.CornerUpRight />500 m · Vire à direita em Av. Pedro Vicentini</button><button className="routeOpt" onClick={() => act('Próxima instrução')}><I.ArrowUp />1,8 km · Siga em frente</button><button className="routeOpt" onClick={() => act('Instrução alternativa')}><I.CornerUpLeft />3,5 km · Vire à esquerda na SP-326</button></div>}
      destinations={<div className="cockpitIconRail">{destinations.map(([Icon, name]: any) => <button key={name} onClick={() => act(name)}><Icon />{name}</button>)}</div>}
      onTab={(tab) => act(`${tab} aberto`)}
    />
  );
}
function AppsV({ act, dispatch }: any) {
  const openApp = (message: string) => message.startsWith('Spotify') ? dispatch({type:'openSpotify'}) : act(message);
  return (
    <AppsPageView
      favorites={<Apps list={apps.slice(0, 6)} onOpen={openApp} />}
      store={<div className="cockpitStore"><div>V</div><h2>Vorax Store</h2><p>Aplicativos otimizados para sua central.</p><button onClick={() => act('Vorax Store aberta')}>Explorar loja <I.ChevronRight /></button></div>}
      installed={<Apps list={apps.slice(6)} onOpen={openApp} />}
      storage={<div className="cockpitStorage"><strong>12,4 GB</strong><span>de 64 GB utilizados</span><div className="storage"><span /></div></div>}
      updates={<div className="cockpitStats"><strong>Sistema atualizado</strong><span>4 apps atualizados hoje</span><button onClick={() => act('Atualizações verificadas')}>Verificar agora</button></div>}
      onCategory={(category) => act(`Categoria ${category}`)}
    />
  );
}
function PhoneV({ number, setNumber, act }: any) {
  return (
    <PhonePageView
      dialer={<div className="cockpitDialer"><div className="number">{number}<button onClick={() => setNumber(number.slice(0, -1))}><I.Delete /></button></div><div className="keypad">{['1','2','3','4','5','6','7','8','9','*','0','#'].map((digit) => <button key={digit} onClick={() => setNumber((number + digit).slice(-19))}>{digit}</button>)}</div><button className="call" onClick={() => act(`Ligando para ${number}`)}><I.PhoneCall /> Ligar</button></div>}
      device={<><div className="cockpitDevice"><I.Smartphone /><h2>iPhone 14</h2><p>Luiz Felipe</p><strong>● Conectado</strong></div><div className="cockpitIconRail">{[[I.RefreshCw,'Sincronizar'],[I.Contact,'Contatos'],[I.MessageSquare,'Mensagens'],[I.Bluetooth,'Bluetooth'],[I.PhoneForwarded,'Transferir'],[I.Settings,'Opções']].map(([Icon,name]: any) => <button key={name} onClick={() => act(name)}><Icon />{name}</button>)}</div></>}
      recent={<div className="cockpitCompactList">{['Carlos Oficina','Mãe','Entrega'].map((name) => <Row key={name} icon={I.PhoneCall} label={name} sub="Hoje, 15:42" onClick={() => act(`Ligando para ${name}`)} />)}</div>}
      favorites={<div className="cockpitCompactList">{['Mãe','Pai','Namorada ❤️','Amigo Lucas'].map((name) => <Row key={name} icon={I.CircleUserRound} label={name} right={<I.PhoneCall />} onClick={() => act(`Ligando para ${name}`)} />)}</div>}
      messages={<div className="cockpitCompactList"><Row icon={I.MessageSquare} label="Mãe" sub="O jantar tá pronto." /><Row icon={I.MessageSquare} label="iFood" sub="Pedido saiu para entrega!" /></div>}
    />
  );
}
function VehicleV({ state, dispatch, act }: any) {
  const [gear,setGear] = useState('D');
  const controls = [[I.Lock,'Travar'],[I.Unlock,'Destravar'],[I.DoorOpen,'Vidros'],[I.Monitor,'Retrovisores'],[I.Power,'Start/Stop'],[I.Car,'Controle de Tração'],[I.Snowflake,'Ar-condicionado']];
  return (
    <VehiclePageView
      overview={<div className="cockpitVehicleHero"><div><h2>Onix Plus 2021</h2><p>1.0 Turbo AT</p><p>117.000 km</p><b className="green"><I.Check /> Veículo em ordem</b></div></div>}
      tires={<button aria-label="Calibrar pneus" onClick={()=>act('Calibrar pneus')}><img src="/cockpit/tires.webp" alt="Pressão dianteira 32 psi e traseira 31 psi" /></button>}
      lighting={<div className="lightingOptions">{['Faróis','DRL','Neblina','Interna (LED)'].map(name=><button key={name} onClick={()=>act(name)}>{name}</button>)}</div>}
      maintenance={<Row label="Próxima revisão" sub="122.000 km" />}
      status={<div className="cockpitCompactList">{['Motor','Câmbio (AT)','Turbo','Injeção Eletrônica','ABS / Controle de Tração','Airbag'].map((name) => <Row key={name} label={name} right={<I.Check className="green" />} />)}</div>}
      modes={<><div className="cockpitDriveRail">{['ECO','NORMAL','SPORT'].map((mode) => <button className={state.driveMode === mode ? 'active' : ''} key={mode} onClick={() => dispatch({ type: 'setDriveMode', mode })}><I.Gauge />{mode}</button>)}</div><div className="gearOptions">{['D','N','R'].map(value=><button key={value} aria-pressed={value===gear} onClick={()=>setGear(value)}>{value}</button>)}</div></>}
      sensors={<div className="cockpitMeters">{[['Motor','86 °C'],['Óleo','3,6 bar'],['Bateria','14,2 V']].map(([name,value]) => <div className="meter" key={name}><span>{name}</span><b>{value}</b><i><em /></i></div>)}</div>}
      consumption={<div className="cockpitConsumption"><strong>11,8 <small>km/l</small></strong><span>Autonomia: 527 km</span><span>Média: 12,4 km/l</span></div>}
      controls={<div className="cockpitOptionGrid">{controls.map(([Icon,name]: any) => <button onClick={() => act(`${name} acionado`)} key={name}><Icon />{name}</button>)}</div>}
    />
  );
}
function SettingsV({ state, dispatch, act }: any) {
  const [brightness, setBrightness] = useState(80);
  const [mode, setMode] = useState('Automático');
  const categories = [[I.Settings,'Sistema'],[I.Monitor,'Tela'],[I.Volume2,'Áudio'],[I.Wifi,'Conexões'],[I.Car,'Veículo'],[I.Palette,'Temas']];
  return (
    <SettingsPageView
      system={<div className="cockpitCompactList"><Row icon={I.Monitor} label="Informações do sistema" sub="Vorax OS v1.2.0" /><Row icon={I.Languages} label="Idioma e região" sub="Português (BR)" /><Row icon={I.CloudDownload} label="Atualizações OTA" sub="Sistema atualizado" /></div>}
      display={<div className="cockpitSettingsPanel"><span className="cockpitRangeLabel">Brilho da tela <b>{brightness}%</b></span><input aria-label="Brilho da tela" type="range" value={brightness} onChange={e => setBrightness(Number(e.target.value))} /><div className="displayModes">{['Automático','Claro','Escuro'].map(label=><button key={label} aria-pressed={mode===label} onClick={()=>setMode(label)}>{label}</button>)}</div><Row label="Animações" right={<Toggle label="Animações" on={state.settings.animations} onClick={() => dispatch({ type: 'toggleSetting', key: 'animations' })} />} /></div>}
      personalization={<><img src="/cockpit/theme.webp" alt="Tema do painel Vorax" />{<div className="cockpitIconRail">{categories.map(([Icon,name]: any) => <button key={name} onClick={() => act(name)}><Icon />{name}</button>)}</div>}</>}
      security={<><Row label="Privacidade de Dados" /><Row label="Permissões de Apps" /></>}
      updates={<Row label="Vorax OS v1.2.0" sub="Sistema atualizado" />}
      audio={<div className="cockpitSoundPanel"><label>Volume geral <b>{state.volume}%</b></label><input type="range" value={state.volume} onChange={(event) => dispatch({ type: 'setVolume', value: event.target.value })} /><Eq /><Toggle label="Áudio de navegação" on={state.settings.navigationAudio} onClick={()=>dispatch({type:'toggleSetting',key:'navigationAudio'})} /></div>}
      connectivity={<div className="cockpitCompactList"><Row icon={I.Wifi} label="Wi-Fi" sub="Scanoplan_5G" right={<Toggle label="Wi-Fi" on={state.settings.wifi} onClick={() => dispatch({ type: 'toggleSetting', key: 'wifi' })} />} /><Row icon={I.Bluetooth} label="Bluetooth" sub="iPhone 14" right={<Toggle label="Bluetooth" on={state.settings.bluetooth} onClick={() => dispatch({ type: 'toggleSetting', key: 'bluetooth' })} />} /></div>}
      vehicle={<div className="cockpitOptionGrid"><button onClick={() => act('Portas e travamento')}><I.Lock />Portas</button><button onClick={() => act('Iluminação')}><I.Lightbulb />Luzes</button><button onClick={() => act('Ar-condicionado')}><I.Fan />Clima</button><button onClick={() => act('Assistências')}><I.ShieldCheck />Assistência</button></div>}
    />
  );
}
