# React Cockpit Shell Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the VORAX interface as a real React system that matches the 1672 × 941 home reference and gives every page the same shell, grid and visual language.

**Architecture:** A shared `CockpitFrame` owns the fixed logical canvas, header, neon divider, dynamic sidebar, page grid and persistent bottom player. Page views only supply content to named grid regions; pure layout helpers define navigation state and permitted panel spans so route behavior is testable independently of CSS.

**Tech Stack:** React 19, TypeScript, Vinext/Vite, CSS, Lucide React, Node test runner, oxlint.

**Spec:** `docs/superpowers/specs/2026-12-01-react-cockpit-shell-design.md`

## Global Constraints

- Logical canvas is exactly 1672 × 941 and scales proportionally as one unit.
- The reference image is comparison material only and must not be a visible final UI layer.
- Header, neon divider, sidebar and bottom player are shared React components on every page.
- Main content uses the home geometry: top pair, middle rail and lower triplet, with explicit cell spanning for detail views.
- Every touch control is at least 44 px, keyboard-focusable and visibly focused.
- Existing navigation, Spotify authentication, catalog data and playback behavior remain functional.
- No page may render the generic `pageHead` tabs or an independent administrative layout.

## Review Focus

- Unknown route/page values must fall back to `home` without leaving the sidebar in an invalid active state; Task 1 tests this.
- Spotify detail routes must keep the Spotify sidebar destination active while their internal back stack works; Task 4 tests this.
- Disconnected Spotify must render a usable connection state without changing the shared shell; Task 4 tests this.
- Long titles and missing artwork must remain inside their grid cell; Tasks 2 and 4 verify truncation/fallback markup and the build.
- Viewports smaller or wider than 1672 × 941 must preserve aspect ratio and center the canvas without clipping logical content; Task 2 tests the scale helper and Task 6 performs visual checks.

---

### Task 1: Define the shared cockpit layout contract

**Files:**
- Create: `lib/vorax-layout.mjs`
- Create: `tests/vorax-layout.test.mjs`
- Modify: `lib/vorax-state.mjs`
- Modify: `tests/vorax-state.test.mjs`

**Interfaces:**
- Produces: `COCKPIT_PAGE_IDS`, `cockpitPageForRoute(page)`, `cockpitGridForPage(page)`, and `fitCockpitScale(width, height)`.
- Consumes: existing route names and the 1672 × 941 canvas contract.

- [ ] **Step 1: Write failing layout-contract tests**

  Assert that every known page maps to a valid sidebar id, Spotify details map to `spotify`, unknown pages map to `home`, every page returns the named regions `topPrimary`, `topSecondary`, `middleRail`, `lowerLeft`, `lowerCenter`, `lowerRight`, and `fitCockpitScale(836, 470.5)` equals `0.5`.

- [ ] **Step 2: Run the focused tests and confirm failure**

  Run: `node --test tests/vorax-layout.test.mjs tests/vorax-state.test.mjs`

  Expected: failure because `lib/vorax-layout.mjs` and the new exports do not exist.

- [ ] **Step 3: Implement the pure layout contract**

  Use exact canvas dimensions `1672` and `941`; return immutable page/grid metadata and a safe `home` fallback. Move `fitScale` compatibility through `fitCockpitScale` without changing current reducer behavior.

- [ ] **Step 4: Run the focused tests**

  Run: `node --test tests/vorax-layout.test.mjs tests/vorax-state.test.mjs`

  Expected: all tests pass.

- [ ] **Step 5: Commit the contract**

  Run: `git add lib/vorax-layout.mjs lib/vorax-state.mjs tests/vorax-layout.test.mjs tests/vorax-state.test.mjs && git commit -m "refactor: define cockpit layout contract"`

### Task 2: Build the shared React frame and reconstruct the home

**Files:**
- Create: `components/vorax/cockpit/CockpitFrame.tsx`
- Create: `components/vorax/cockpit/CockpitHeader.tsx`
- Create: `components/vorax/cockpit/CockpitSidebar.tsx`
- Create: `components/vorax/cockpit/CockpitGrid.tsx`
- Create: `components/vorax/cockpit/CockpitPanel.tsx`
- Create: `components/vorax/cockpit/CockpitBottomPlayer.tsx`
- Create: `components/vorax/cockpit/HomeCockpitView.tsx`
- Modify: `app/page.tsx`
- Modify: `app/globals.css`
- Test: `tests/vorax-layout.test.mjs`

**Interfaces:**
- Consumes: Task 1 page ids and scale helper; existing reducer dispatch and player state.
- Produces: `CockpitFrame`, `CockpitGrid`, `CockpitPanel` and `CockpitBottomPlayer` for all later page migrations.

- [ ] **Step 1: Extend failing tests for shell selection and scaling**

  Assert the shell layout uses the same frame class for `home`, `media`, `spotify` and unknown routes, and assert both portrait and ultrawide scale calculations choose the limiting dimension.

- [ ] **Step 2: Run the focused test and confirm failure**

  Run: `node --test tests/vorax-layout.test.mjs`

  Expected: failure until shared-frame metadata is returned.

- [ ] **Step 3: Implement the frame components**

  `CockpitFrame` accepts `activePage`, `dispatch`, `footer`, `children` and `scale`; `CockpitGrid` exposes the six named regions; `CockpitPanel` accepts `region`, `title`, `icon`, `className` and `children`. Header and sidebar reproduce the reference with live React controls and dynamic active state.

- [ ] **Step 4: Rebuild home content with React components**

  Replace `ExactHomeScreen` in `app/page.tsx` with `HomeCockpitView`; preserve live Spotify, map, app rail, radio, equalizer and connectivity behavior. Add ellipsis and artwork fallbacks for long/missing media content.

- [ ] **Step 5: Implement exact cockpit geometry in CSS**

  Define shared variables for header `94px`, sidebar `164px`, content left `194px`, content right `16px`, top row `316px`, rail `119px`, lower row `190px`, footer top `817px`, and the measured horizontal/vertical gaps from the reference. Remove the visible image layer from the home path.

- [ ] **Step 6: Verify tests, lint and build**

  Run: `node --test tests/vorax-layout.test.mjs && npx oxlint components/vorax/cockpit app/page.tsx lib/vorax-layout.mjs && npm run build`

  Expected: zero test/lint errors and successful build.

- [ ] **Step 7: Commit the shared frame**

  Run: `git add components/vorax/cockpit app/page.tsx app/globals.css tests/vorax-layout.test.mjs && git commit -m "feat: rebuild home with shared React cockpit"`

### Task 3: Migrate Multimídia to the home grid

**Files:**
- Create: `components/vorax/cockpit/MediaCockpitView.tsx`
- Modify: `app/page.tsx`
- Modify: `app/globals.css`
- Test: `tests/vorax-layout.test.mjs`

**Interfaces:**
- Consumes: `CockpitGrid`, `CockpitPanel` and existing player/radio/equalizer controls.
- Produces: the reference implementation for non-home pages using all six regions.

- [ ] **Step 1: Add a failing media-grid assertion**

  Assert media assigns player/radio to the top pair, sources to `middleRail`, and library/sound/connectivity to the lower triplet.

- [ ] **Step 2: Run the focused test and confirm failure**

  Run: `node --test tests/vorax-layout.test.mjs`

- [ ] **Step 3: Implement `MediaCockpitView`**

  Remove `pageHead`, the `Visão Geral/Favoritos/Opções` tabs and `mediaLayout`; place the existing functional controls in the six home regions, using the same panel component and app-rail button style.

- [ ] **Step 4: Verify media layout integration**

  Run: `node --test tests/vorax-layout.test.mjs && npx oxlint components/vorax/cockpit/MediaCockpitView.tsx app/page.tsx && npm run build`

- [ ] **Step 5: Commit media migration**

  Run: `git add components/vorax/cockpit/MediaCockpitView.tsx app/page.tsx app/globals.css tests/vorax-layout.test.mjs && git commit -m "feat: migrate media to cockpit grid"`

### Task 4: Migrate the complete Spotify experience

**Files:**
- Modify: `components/vorax/spotify/SpotifyAppScreen.tsx`
- Modify: `components/vorax/spotify/SpotifyAppHeader.tsx`
- Modify: `components/vorax/spotify/SpotifyHomeView.tsx`
- Modify: `components/vorax/spotify/SpotifySearchView.tsx`
- Modify: `components/vorax/spotify/SpotifyLibraryView.tsx`
- Modify: `components/vorax/spotify/SpotifyPlaylistView.tsx`
- Modify: `components/vorax/spotify/SpotifyArtistView.tsx`
- Modify: `components/vorax/spotify/SpotifyAlbumView.tsx`
- Modify: `lib/spotify-catalog.mjs`
- Modify: `tests/spotify-catalog.test.mjs`
- Modify: `app/globals.css`

**Interfaces:**
- Consumes: shared grid/panel components and existing Spotify auth, catalog and player hooks.
- Produces: Spotify tabs as the middle rail, catalog panels in the home grid and detail views using declared region spans.

- [ ] **Step 1: Write failing Spotify layout tests**

  Extend `spotifyRouteSurface` expectations with a `spotifyGridPreset(route)` contract: home returns `dashboard`, root collection tabs return `collection`, details return `detail`, invalid routes return `collection`; assert detail routes keep `spotify` as the sidebar destination.

- [ ] **Step 2: Run the Spotify tests and confirm failure**

  Run: `node --test tests/spotify-catalog.test.mjs tests/vorax-layout.test.mjs`

- [ ] **Step 3: Implement the Spotify grid preset and middle rail**

  Convert `SpotifyAppHeader` into the home-style middle app rail; keep Back, Início, Buscar, Biblioteca, Playlists and Curtidas as 44px-or-larger controls. The shared VORAX header/sidebar remain outside the Spotify view.

- [ ] **Step 4: Place every Spotify route in shared cockpit regions**

  Home uses top feature/player, top playlists, middle navigation, lower top-tracks/recent/liked. Search and library use collection panels that span declared cells. Playlist, artist and album use the top pair for hero/metadata and the lower regions for tracks/albums, without introducing an independent page shell.

- [ ] **Step 5: Preserve disconnected, loading, empty and error states**

  Render each state inside `CockpitPanel`; retain reconnect actions, artwork fallback, truncation, playback error dismissal and Spotify back-stack behavior.

- [ ] **Step 6: Verify Spotify tests, lint and build**

  Run: `node --test tests/spotify-catalog.test.mjs tests/spotify-api.test.mjs tests/vorax-layout.test.mjs && npx oxlint components/vorax/spotify lib/spotify-catalog.mjs && npm run build`

- [ ] **Step 7: Commit Spotify migration**

  Run: `git add components/vorax/spotify lib/spotify-catalog.mjs tests/spotify-catalog.test.mjs app/globals.css && git commit -m "feat: align Spotify with cockpit grid"`

### Task 5: Migrate the remaining VORAX pages

**Files:**
- Create: `components/vorax/cockpit/NavigationCockpitView.tsx`
- Create: `components/vorax/cockpit/AppsCockpitView.tsx`
- Create: `components/vorax/cockpit/PhoneCockpitView.tsx`
- Create: `components/vorax/cockpit/VehicleCockpitView.tsx`
- Create: `components/vorax/cockpit/SettingsCockpitView.tsx`
- Modify: `app/page.tsx`
- Modify: `app/globals.css`
- Test: `tests/vorax-layout.test.mjs`

**Interfaces:**
- Consumes: shared frame/grid/panel primitives and current page-specific controls.
- Produces: all pages on the same shell with no generic legacy page header.

- [ ] **Step 1: Add failing page-to-grid tests**

  Assert each remaining page has content assignments for all required regions and that no known page selects a legacy layout.

- [ ] **Step 2: Run the layout tests and confirm failure**

  Run: `node --test tests/vorax-layout.test.mjs`

- [ ] **Step 3: Implement each page view without changing its behavior**

  Move map/routes, app categories, dialer/contacts, vehicle telemetry/controls and settings categories into shared panels. Use the middle rail for page-local categories and preserve current event dispatches.

- [ ] **Step 4: Remove generic page-head rendering**

  Delete the shared `pageHead` branch from `app/page.tsx`; every view now supplies only grid content inside `CockpitFrame`.

- [ ] **Step 5: Verify all page migrations**

  Run: `node --test tests/*.test.mjs && npx oxlint components/vorax/cockpit app/page.tsx && npm run build`

- [ ] **Step 6: Commit remaining pages**

  Run: `git add components/vorax/cockpit app/page.tsx app/globals.css tests/vorax-layout.test.mjs && git commit -m "feat: migrate all pages to cockpit shell"`

### Task 6: Remove legacy image-shell code and perform visual QA

**Files:**
- Delete: `components/vorax/ExactHomeScreen.tsx`
- Modify: `app/globals.css`
- Modify: `app/page.tsx`
- Modify: `docs/superpowers/specs/2026-12-01-react-cockpit-shell-design.md`

**Interfaces:**
- Consumes: completed shared React shell and all migrated views.
- Produces: final system with no visible reference-image dependency or legacy layout path.

- [ ] **Step 1: Prove no runtime reference image dependency remains**

  Run: `rg -n "ExactHomeScreen|exactHome|panelReference|vorax-home-reference" app components`

  Expected: no runtime matches after cleanup.

- [ ] **Step 2: Remove legacy home/image and obsolete layout CSS**

  Delete unused touch-zone/image-shell rules, old `mediaLayout`/page-head layout rules and duplicate Spotify shell overrides only after confirming their selectors are unused.

- [ ] **Step 3: Run complete automated verification**

  Run: `git diff --check && node --test tests/*.test.mjs && npm run lint && npm run build`

  Expected: no diff whitespace errors, all tests pass, lint exits zero and build succeeds. If repository-wide lint exposes pre-existing issues, record them and run oxlint on every touched source file as the acceptance gate.

- [ ] **Step 4: Perform 1672 × 941 visual comparison**

  At `http://127.0.0.1:3000/`, capture Home, Multimídia, every Spotify root tab, one Spotify detail of each kind, Navegação, Apps, Telefone, Veículo and Configurações. Compare header/sidebar/footer geometry and the six grid boundaries against `public/vorax-home-reference.png`; correct any offset greater than 2px at native size.

- [ ] **Step 5: Check interaction and accessibility states**

  Keyboard through sidebar, middle rail and page controls; verify visible focus, minimum 44px targets, active state, loading, empty, error and disabled states. Exercise Spotify back navigation and disconnected authorization state.

- [ ] **Step 6: Record completion and commit cleanup**

  Update the spec with final verification notes, then run: `git add app components lib tests docs && git commit -m "refactor: complete React cockpit system"`.

