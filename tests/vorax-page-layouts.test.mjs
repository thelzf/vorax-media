import test from 'node:test';
import assert from 'node:assert/strict';
import {
  VORAX_REFERENCE_PAGES,
  voraxPageLayout,
} from '../lib/vorax-page-layouts.mjs';
import { fitCockpitScale } from '../lib/vorax-layout.mjs';

const expectedLayoutIds = {
  home: 'home-reference',
  media: 'media-reference',
  apps: 'apps-reference',
  navigation: 'navigation-reference',
  phone: 'phone-reference',
  vehicle: 'vehicle-reference',
  settings: 'settings-reference',
};

test('gives every supplied reference page a unique native layout contract', () => {
  assert.deepEqual(VORAX_REFERENCE_PAGES, Object.keys(expectedLayoutIds));
  const ids = VORAX_REFERENCE_PAGES.map((page) => voraxPageLayout(page).layoutId);
  assert.deepEqual(ids, Object.values(expectedLayoutIds));
  assert.equal(new Set(ids).size, ids.length);
});

test('uses the native 1672 by 941 central canvas for every page', () => {
  for (const page of VORAX_REFERENCE_PAGES) {
    assert.deepEqual(voraxPageLayout(page).canvas, { width: 1672, height: 941 });
  }
  assert.equal(fitCockpitScale(1672, 941), 1);
  assert.equal(fitCockpitScale(836, 470.5), 0.5);
  assert.equal(fitCockpitScale(3344, 941), 1);
});

test('falls back to the native Home contract for unknown routes', () => {
  assert.equal(voraxPageLayout('unknown').page, 'home');
  assert.equal(voraxPageLayout(null).layoutId, 'home-reference');
});

test('defines the exact page-native regions for Home and Multimídia', () => {
  assert.deepEqual(voraxPageLayout('home').regions, [
    'spotify', 'map', 'apps', 'radio', 'sound', 'connectivity',
  ]);
  assert.deepEqual(voraxPageLayout('media').regions, [
    'header', 'player', 'radio', 'sources', 'library', 'sound',
  ]);
});

test('defines independent Apps and Navegação compositions from their references', () => {
  assert.deepEqual(voraxPageLayout('apps').regions, [
    'header', 'favorites', 'installed', 'store', 'updates', 'storage',
  ]);
  assert.deepEqual(voraxPageLayout('navigation').regions, [
    'header', 'map', 'routes', 'instructions', 'destinations',
  ]);
});
