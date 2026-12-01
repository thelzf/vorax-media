export const initialState = {
  page: 'home',
  spotifyRoute: { kind: 'root', tab: 'home' },
  spotifyStack: [],
  playing: true,
  volume: 70,
  driveMode: 'NORMAL',
  frequency: 102.7,
  settings: {
    wifi: true,
    bluetooth: true,
    animations: true,
    navigationAudio: true,
  },
};

const validSpotifyRoute = (route) => {
  if (!route || typeof route !== 'object') return false;
  if (route.kind === 'root') {
    return ['home', 'search', 'library', 'playlists', 'podcasts', 'liked'].includes(route.tab);
  }
  return (
    ['playlist', 'artist', 'album'].includes(route.kind) &&
    typeof route.id === 'string' &&
    route.id.length > 0
  );
};

const validSpotifySnapshot = (snapshot) =>
  Boolean(
    snapshot &&
      validSpotifyRoute(snapshot.route) &&
      Array.isArray(snapshot.stack) &&
      snapshot.stack.every(validSpotifyRoute),
  );
export const fitScale = fitCockpitScale;
export const shellLayoutForPage = (page, spotifyConnected = false) => ({
  shellClass: 'shell',
  workClass: `work homeWork${page === 'spotify' ? ' spotifyWork' : ''}`,
  footer: page === 'spotify' && spotifyConnected ? 'spotify' : 'default',
});
export const touchFeedback = (pressed) => (pressed ? 'isPressed' : '');
export function voraxReducer(state, action) {
  if (action.type === 'navigate') return { ...state, page: action.page };
  if (action.type === 'openSpotify') {
    return {
      ...state,
      page: 'spotify',
      spotifyRoute: { kind: 'root', tab: 'home' },
      spotifyStack: [],
    };
  }
  if (
    action.type === 'spotifySelectTab' &&
    ['home', 'search', 'library', 'playlists', 'podcasts', 'liked'].includes(action.tab)
  ) {
    return {
      ...state,
      page: 'spotify',
      spotifyRoute: { kind: 'root', tab: action.tab },
      spotifyStack: [],
    };
  }
  if (action.type === 'spotifyOpen' && validSpotifyRoute(action.route)) {
    return {
      ...state,
      page: 'spotify',
      spotifyStack: [...state.spotifyStack, state.spotifyRoute],
      spotifyRoute: action.route,
    };
  }
  if (action.type === 'spotifyBack') {
    if (state.spotifyStack.length === 0) return { ...state, page: 'home' };
    const spotifyStack = state.spotifyStack.slice(0, -1);
    return {
      ...state,
      page: 'spotify',
      spotifyRoute: state.spotifyStack.at(-1),
      spotifyStack,
    };
  }
  if (
    action.type === 'restoreSpotifyRoute' &&
    validSpotifySnapshot(action.snapshot)
  ) {
    return {
      ...state,
      page: 'spotify',
      spotifyRoute: action.snapshot.route,
      spotifyStack: action.snapshot.stack,
    };
  }
  if (action.type === 'togglePlayback')
    return { ...state, playing: !state.playing };
  if (action.type === 'setVolume')
    return {
      ...state,
      volume: Math.max(0, Math.min(100, Number(action.value))),
    };
  if (action.type === 'setDriveMode')
    return { ...state, driveMode: action.mode };
  if (action.type === 'setFrequency')
    return { ...state, frequency: action.frequency };
  if (action.type === 'toggleSetting')
    return {
      ...state,
      settings: {
        ...state.settings,
        [action.key]: !state.settings[action.key],
      },
    };
  return state;
}
import { fitCockpitScale } from './vorax-layout.mjs';
