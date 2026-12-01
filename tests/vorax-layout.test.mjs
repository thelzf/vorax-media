import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COCKPIT_PAGE_IDS,
  cockpitFrameForPage,
  cockpitGridForPage,
  cockpitPageForRoute,
  fitCockpitScale,
} from '../lib/vorax-layout.mjs';

const expectedRegions = [
  'topPrimary',
  'topSecondary',
  'middleRail',
  'lowerLeft',
  'lowerCenter',
  'lowerRight',
];

test('normalizes every cockpit destination and Spotify detail route', () => {
  for (const page of [
    'home',
    'media',
    'navigation',
    'apps',
    'phone',
    'vehicle',
    'settings',
    'spotify',
  ]) {
    assert.ok(COCKPIT_PAGE_IDS.includes(page));
    assert.equal(cockpitPageForRoute(page), page);
  }

  for (const kind of ['root', 'playlist', 'artist', 'album']) {
    assert.equal(cockpitPageForRoute({ kind, id: 'catalog-id' }), 'spotify');
  }

  assert.equal(cockpitPageForRoute('unknown'), 'home');
  assert.equal(cockpitPageForRoute(null), 'home');
});

test('provides the complete shared home grid for every page', () => {
  for (const page of [...COCKPIT_PAGE_IDS, 'unknown']) {
    const grid = cockpitGridForPage(page);
    assert.equal(grid.page, page === 'unknown' ? 'home' : page);
    assert.deepEqual(Object.keys(grid.regions), expectedRegions);
    assert.deepEqual(Object.values(grid.regions), expectedRegions);
  }
});

test('fits the native cockpit canvas without changing its aspect ratio', () => {
  assert.equal(fitCockpitScale(1672, 941), 1);
  assert.equal(fitCockpitScale(836, 470.5), 0.5);
  assert.equal(fitCockpitScale(3344, 941), 1);
  assert.equal(fitCockpitScale(1672, 1882), 1);
  assert.equal(fitCockpitScale(0, 941), 0);
});

test('selects one shared React frame for every route and viewport shape', () => {
  for (const page of ['home', 'media', 'spotify', 'unknown']) {
    assert.deepEqual(cockpitFrameForPage(page), {
      className: 'cockpitFrame',
      activePage: page === 'unknown' ? 'home' : page,
    });
  }

  assert.equal(fitCockpitScale(900, 1600), 900 / 1672);
  assert.equal(fitCockpitScale(3200, 900), 900 / 941);
});

test('assigns Multimídia content to the same six regions as the home', () => {
  assert.deepEqual(cockpitGridForPage('media').assignments, {
    player: 'topPrimary',
    radio: 'topSecondary',
    sources: 'middleRail',
    library: 'lowerLeft',
    sound: 'lowerCenter',
    connectivity: 'lowerRight',
  });
});

test('assigns every remaining VORAX page to all six cockpit regions', () => {
  for (const page of ['navigation', 'apps', 'phone', 'vehicle', 'settings']) {
    const assignments = cockpitGridForPage(page).assignments;
    assert.equal(Object.keys(assignments).length, 6);
    assert.deepEqual(
      [...new Set(Object.values(assignments))].sort((left, right) => left.localeCompare(right)),
      [
        'lowerCenter',
        'lowerLeft',
        'lowerRight',
        'middleRail',
        'topPrimary',
        'topSecondary',
      ],
    );
  }
});
