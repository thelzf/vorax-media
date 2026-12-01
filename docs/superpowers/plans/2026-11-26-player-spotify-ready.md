# Spotify-Ready Touch Player Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a fully interactive Spotify player on the exact VORAX home screen, with a local demo playlist as offline fallback.

**Architecture:** A pure player domain module owns track selection, progress, favorite, shuffle, and repeat behavior. The existing reducer delegates player commands to that module, while focused React overlay components render dynamic cover/text/progress and touchscreen hit targets over the static master artwork. Track data uses the same shape a later Spotify adapter can normalize into.

**Tech Stack:** React 19, TypeScript, Vinext/Vite, CSS, Node test runner

**Spec:** `docs/superpowers/specs/2026-11-26-player-spotify-ready-design.md`

## Global Constraints

- Preserve the native 1672 × 941 home artwork and its idle visual composition.
- Use four local demo tracks with local covers, title, artist, and duration.
- Keep player state synchronized between the main player and footer.
- Use Spotify OAuth Authorization Code + PKCE without exposing a Client Secret.
- Use `http://127.0.0.1:3000/callback` for local authentication.
- Keep local demo data available when Spotify is disconnected.
- All new behavior follows red-green-refactor.

## Review Focus

- Seeking below zero or beyond duration clamps to valid bounds; Task 1 tests both limits.
- Previous at more than three seconds restarts the current track; Task 1 tests the threshold.
- Shuffle never selects the same track when multiple tracks exist; Task 1 tests deterministic injected randomness.
- Track completion respects repeat-off, repeat-all, and repeat-one; Task 1 tests every mode.
- Repeated interval effects do not accelerate playback after re-render; Task 3 validates a single one-second progression in browser.

---

### Task 1: Player Domain and Reducer Commands

**Files:**

- Create: `lib/vorax-tracks.mjs`
- Create: `lib/vorax-player.mjs`
- Modify: `lib/vorax-state.mjs`
- Modify: `tests/vorax-state.test.mjs`

**Interfaces:**

- Produces: `tracks: Track[]`, where `Track` has `id`, `title`, `artist`, `duration`, and `cover`.
- Produces: `createPlayerState()`, `reducePlayer(player, action, random?)`, `formatTime(seconds)`, and `progressPercent(position, duration)`.
- Produces reducer actions: `togglePlayback`, `previousTrack`, `nextTrack`, `toggleFavorite`, `toggleShuffle`, `cycleRepeat`, `seek`, and `tick`.

- [ ] **Step 1: Write failing tests for initial playlist and display helpers**

Assert four normalized tracks, a valid initial track, `formatTime(102) === '1:42'`, and correct clamped percentages for negative and overflow progress.

- [ ] **Step 2: Run tests and verify RED**

Run: `node --test tests/vorax-state.test.mjs`
Expected: FAIL because the track and player modules do not exist.

- [ ] **Step 3: Implement track data and minimal display helpers**

Create the exact exported interfaces above with local `/covers/*.svg` paths.

- [ ] **Step 4: Run tests and verify GREEN**

Run: `node --test tests/vorax-state.test.mjs`
Expected: PASS.

- [ ] **Step 5: Write failing reducer tests for seek, favorite, shuffle, repeat, previous, next, and tick**

Cover both seek limits, the three-second previous rule, deterministic shuffle, all repeat modes, automatic next-track behavior, and pause at the final track with repeat disabled.

- [ ] **Step 6: Run tests and verify RED**

Run: `node --test tests/vorax-state.test.mjs`
Expected: FAIL because player commands are not implemented.

- [ ] **Step 7: Implement `reducePlayer` and delegate player actions from `voraxReducer`**

Keep existing top-level `playing` compatibility only if required by untouched screens; otherwise make `state.player` the single source of truth and update consumers in later tasks.

- [ ] **Step 8: Run tests and verify GREEN**

Run: `node --test tests/vorax-state.test.mjs`
Expected: all tests PASS.

### Task 2: Local Covers and Interactive Home Player Components

**Files:**

- Create: `public/covers/pretos-no-topo.svg`
- Create: `public/covers/cidade-neon.svg`
- Create: `public/covers/pulso-vermelho.svg`
- Create: `public/covers/estrada-noturna.svg`
- Create: `components/vorax/HomeMusicPlayer.tsx`
- Create: `components/vorax/PlayerProgress.tsx`
- Modify: `components/vorax/ExactHomeScreen.tsx`
- Modify: `components/vorax/TouchButton.tsx`
- Modify: `app/globals.css`

**Interfaces:**

- Consumes: `state.player`, player reducer commands, `formatTime`, and `progressPercent` from Task 1.
- Produces: `<HomeMusicPlayer player dispatch />` and `<PlayerProgress player dispatch compact? />`.

- [ ] **Step 1: Add a failing source-contract test for required accessible controls**

Assert the home player source exposes labeled controls for favorite, shuffle, previous, play/pause, next, repeat, and seek.

- [ ] **Step 2: Run tests and verify RED**

Run: `node --test tests/vorax-state.test.mjs`
Expected: FAIL because `HomeMusicPlayer.tsx` does not exist.

- [ ] **Step 3: Add four original local SVG covers**

Use distinct black/red/neon artwork, a square viewBox, and no external resources.

- [ ] **Step 4: Implement `HomeMusicPlayer` and `PlayerProgress` overlays**

Cover only the dynamic artwork/text/progress regions of the static reference; create separate `TouchButton` targets for every icon. The range input accepts touch drag and keyboard input, with its fill driven by player position.

- [ ] **Step 5: Update `ExactHomeScreen` props and replace the old Spotify panel hotspot**

Pass the complete app state into the component and keep the map, apps, menu, and lower panels unchanged.

- [ ] **Step 6: Run tests and verify GREEN**

Run: `node --test tests/vorax-state.test.mjs`
Expected: all tests PASS.

### Task 3: Playback Clock and Footer Synchronization

**Files:**

- Modify: `app/page.tsx`
- Create: `components/vorax/FooterMusicControls.tsx`
- Modify: `app/globals.css`
- Modify: `tests/vorax-state.test.mjs`

**Interfaces:**

- Consumes: `state.player` and all player actions from Task 1.
- Produces: one playback clock effect and `<FooterMusicControls player dispatch />` used on non-home screens; the exact-home footer remains a synchronized overlay.

- [ ] **Step 1: Write a failing state test proving one tick advances exactly one second only while playing**

Assert paused state is unchanged and playing state advances from 102 to 103.

- [ ] **Step 2: Run tests and verify RED**

Run: `node --test tests/vorax-state.test.mjs`
Expected: FAIL until tick behavior is complete.

- [ ] **Step 3: Add one interval effect at the page root**

Create exactly one interval while `state.player.playing` is true, dispatch `tick` every 1000 ms, and clear it on pause/unmount.

- [ ] **Step 4: Implement synchronized footer controls**

The footer displays the current local cover, title, artist, play state, previous, next, and the same position. Home footer hotspots dispatch the same actions as the main player.

- [ ] **Step 5: Run tests and build**

Run: `node --test tests/vorax-state.test.mjs && npm run build`
Expected: tests PASS and build completes without errors.

### Task 4: Browser Interaction Verification

**Files:**

- Modify only if verification exposes a defect in files owned by Tasks 1–3.

**Interfaces:**

- Consumes: completed player UI and local dev server.
- Produces: verified touchscreen behavior at `http://localhost:3000/`.

- [ ] **Step 1: Verify idle visual fidelity**

Reload the home screen and compare the stable layout to the supplied reference at the existing scaled viewport.

- [ ] **Step 2: Verify every player control**

Click favorite, shuffle, previous, play/pause, next, and repeat; confirm each visible state changes and that next/previous replace cover, title, artist, duration, and progress.

- [ ] **Step 3: Verify touch seeking and synchronization**

Set the main progress range to a new position, confirm the time changes, then verify footer state and playback position match.

- [ ] **Step 4: Verify playback clock and logs**

Confirm progress advances by one second while playing, remains fixed while paused, and no browser errors occur.

- [ ] **Step 5: Run final verification**

Run: `node --test tests/vorax-state.test.mjs && npm run build`
Expected: all tests PASS and production build completes.
