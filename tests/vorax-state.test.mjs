import test from 'node:test'
import assert from 'node:assert/strict'
import { initialState, voraxReducer } from '../lib/vorax-state.mjs'

test('navigates between every main screen', () => {
  const pages = ['home', 'media', 'navigation', 'apps', 'phone', 'vehicle', 'settings']
  for (const page of pages) {
    assert.equal(voraxReducer(initialState, { type: 'navigate', page }).page, page)
  }
})

test('toggles playback without losing the current page', () => {
  const state = { ...initialState, page: 'media', playing: true }
  assert.deepEqual(voraxReducer(state, { type: 'togglePlayback' }), {
    ...state,
    playing: false,
  })
})

test('clamps volume to a safe 0–100 range', () => {
  assert.equal(voraxReducer(initialState, { type: 'setVolume', value: 130 }).volume, 100)
  assert.equal(voraxReducer(initialState, { type: 'setVolume', value: -15 }).volume, 0)
})

test('updates vehicle drive mode and individual switches', () => {
  const sport = voraxReducer(initialState, { type: 'setDriveMode', mode: 'SPORT' })
  assert.equal(sport.driveMode, 'SPORT')
  const wifi = voraxReducer(sport, { type: 'toggleSetting', key: 'wifi' })
  assert.equal(wifi.settings.wifi, false)
  assert.equal(wifi.settings.bluetooth, true)
})
