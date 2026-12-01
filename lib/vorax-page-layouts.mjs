export const VORAX_REFERENCE_PAGES = Object.freeze([
  'home',
  'media',
  'apps',
  'navigation',
  'phone',
  'vehicle',
  'settings',
]);

const CANVAS = Object.freeze({ width: 1672, height: 941 });

const PAGE_REGIONS = Object.freeze({
  home: Object.freeze(['spotify', 'map', 'apps', 'radio', 'sound', 'connectivity']),
  media: Object.freeze(['header', 'player', 'radio', 'sources', 'library', 'sound']),
  apps: Object.freeze(['header', 'favorites', 'installed', 'store', 'updates', 'storage']),
  navigation: Object.freeze(['header', 'map', 'routes', 'instructions', 'destinations']),
  phone: Object.freeze(['header', 'dialer', 'device', 'recent', 'favorites', 'messages']),
  vehicle: Object.freeze(['header', 'overview', 'status', 'sensors', 'tires', 'consumption', 'modes', 'controls', 'lighting', 'maintenance']),
  settings: Object.freeze(['header', 'system', 'display', 'audio', 'connectivity', 'vehicle', 'personalization', 'security', 'updates']),
});

const PAGE_LAYOUTS = Object.freeze(Object.fromEntries(
  VORAX_REFERENCE_PAGES.map((page) => [
    page,
    Object.freeze({
      page,
      layoutId: `${page}-reference`,
      canvas: CANVAS,
      regions: PAGE_REGIONS[page] || Object.freeze([]),
    }),
  ]),
));

export function voraxPageLayout(page) {
  return PAGE_LAYOUTS[typeof page === 'string' ? page : 'home'] || PAGE_LAYOUTS.home;
}
