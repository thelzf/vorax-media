export const COCKPIT_PAGE_IDS = Object.freeze([
  'home',
  'media',
  'navigation',
  'apps',
  'phone',
  'vehicle',
  'settings',
  'spotify',
]);

const COCKPIT_REGIONS = Object.freeze({
  topPrimary: 'topPrimary',
  topSecondary: 'topSecondary',
  middleRail: 'middleRail',
  lowerLeft: 'lowerLeft',
  lowerCenter: 'lowerCenter',
  lowerRight: 'lowerRight',
});

const COCKPIT_ASSIGNMENTS = Object.freeze({
  media: Object.freeze({
    player: 'topPrimary',
    radio: 'topSecondary',
    sources: 'middleRail',
    library: 'lowerLeft',
    sound: 'lowerCenter',
    connectivity: 'lowerRight',
  }),
  navigation: Object.freeze({
    map: 'topPrimary',
    routes: 'topSecondary',
    destinations: 'middleRail',
    favorites: 'lowerLeft',
    traffic: 'lowerCenter',
    options: 'lowerRight',
  }),
  apps: Object.freeze({
    favorites: 'topPrimary',
    store: 'topSecondary',
    categories: 'middleRail',
    installed: 'lowerLeft',
    storage: 'lowerCenter',
    updates: 'lowerRight',
  }),
  phone: Object.freeze({
    dialer: 'topPrimary',
    device: 'topSecondary',
    actions: 'middleRail',
    recent: 'lowerLeft',
    favorites: 'lowerCenter',
    messages: 'lowerRight',
  }),
  vehicle: Object.freeze({
    overview: 'topPrimary',
    status: 'topSecondary',
    modes: 'middleRail',
    sensors: 'lowerLeft',
    consumption: 'lowerCenter',
    controls: 'lowerRight',
  }),
  settings: Object.freeze({
    system: 'topPrimary',
    interface: 'topSecondary',
    categories: 'middleRail',
    audio: 'lowerLeft',
    connectivity: 'lowerCenter',
    vehicle: 'lowerRight',
  }),
});

export function cockpitPageForRoute(route) {
  if (typeof route === 'string' && COCKPIT_PAGE_IDS.includes(route)) return route;
  if (
    route &&
    typeof route === 'object' &&
    ['root', 'playlist', 'artist', 'album'].includes(route.kind)
  ) {
    return 'spotify';
  }
  return 'home';
}

export function cockpitGridForPage(page) {
  const normalizedPage = cockpitPageForRoute(page);
  return Object.freeze({
    page: normalizedPage,
    regions: COCKPIT_REGIONS,
    assignments: COCKPIT_ASSIGNMENTS[normalizedPage] || Object.freeze({}),
  });
}

export function cockpitFrameForPage(page) {
  return Object.freeze({
    className: 'cockpitFrame',
    activePage: cockpitPageForRoute(page),
  });
}

export const fitCockpitScale = (width, height) =>
  Math.min(Math.max(0, Number(width)) / 1672, Math.max(0, Number(height)) / 941);
