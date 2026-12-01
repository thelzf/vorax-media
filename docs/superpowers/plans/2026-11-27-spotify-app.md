# VORAX Spotify App Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a complete in-VORAX Spotify experience backed by the user's real Spotify account, with search, library, playlist/artist/album detail pages, immediate playback, and persistent touch controls.

**Architecture:** Keep OAuth and playback in the existing hooks, add testable pure adapters for Web API data and playback commands, and add a catalog hook that owns request/caching/pagination state. The VORAX reducer owns the Spotify route stack, while focused React screen components render each route and reuse one persistent player instance from `app/page.tsx`.

**Tech Stack:** React 19, TypeScript, Vinext/Vite, Spotify Web API, Spotify Web Playback SDK, Lucide React, existing global CSS, Node's built-in test runner.

**Spec:** `docs/superpowers/specs/2026-11-27-spotify-app-design.md`

## Global Constraints

- Keep the application at the native 1672 × 941 cockpit canvas and preserve the existing VORAX black/red visual language.
- Use the existing React/Vinext stack and global CSS; do not introduce Tailwind classes or another UI framework for this feature.
- Never add a Spotify Client Secret or store audio. Continue Authorization Code with PKCE using public client ID `c975847d539940a4846dd05cd39914ba`.
- Spotify playback remains Premium-only and must always target the Web Playback SDK device named `VORAX OS`.
- Add `playlist-read-private`, `playlist-read-collaborative`, `user-read-recently-played`, and `user-top-read` to the existing OAuth scopes.
- All visible copy remains Portuguese; every interactive touch target is at least 48 × 48 px and has an accessible name and visible focus state.
- A track row starts playback immediately. Playlist, album, and artist navigation remains inside VORAX; unavailable content is explained instead of opening an external application automatically.
- Keep the bottom player mounted and synchronized while navigating inside Spotify and when returning to VORAX home.
- Preserve all unrelated and pre-existing dirty-worktree changes. Stage only task-owned files if commits are requested during execution.

## Review Focus

- A stored token from the old scope set must trigger exactly one reauthorization prompt, preserve the pending Spotify route, and never loop after the new callback succeeds.
- Out-of-order debounced search responses must not replace newer results; an aborted request must not surface as an error.
- Spotify responses with null items, missing images/artists, `204`, or February 2026 playlist `items` fields must normalize to stable empty/fallback UI data.
- `401`, `403`, and `429` must produce distinct Portuguese recovery states: reconnect, explain access/Premium, and retry later.
- Playback requests made before the SDK device is ready must stay disabled and must never call `/me/player/play` without a `device_id`.

---

### Task 1: Catalog data contracts and defensive Spotify adapters

**Files:**
- Create: `lib/spotify-catalog.mjs`
- Create: `tests/spotify-catalog.test.mjs`

**Interfaces:**
- Consumes: Raw Spotify Web API JSON payloads.
- Produces: `normalizeProfile(raw)`, `normalizeTrack(raw)`, `normalizePlaylistItem(raw)`, `normalizePlaylist(raw)`, `normalizeAlbum(raw)`, `normalizeArtist(raw)`, `normalizeRecentlyPlayed(raw)`, `normalizeSearch(raw)`, `normalizePage(raw, itemNormalizer)`, `spotifyApiError(status, retryAfter?)`, and normalized objects with stable `id`, `uri`, `name`, image, subtitle, and duration/count fields.

- [ ] **Step 1: Write failing adapter tests**

  Cover profile first-name extraction; track artist joins; playlist `items.total`; playlist-item and recently-played wrapper objects; search groups capped at ten; album/artist metadata; missing images; null playlist entries; and `204`-equivalent empty input. Assert exact normalized objects, not snapshots.

- [ ] **Step 2: Run the focused test and verify failure**

  Run: `node --test tests/spotify-catalog.test.mjs`

  Expected: FAIL because `lib/spotify-catalog.mjs` does not exist.

- [ ] **Step 3: Implement the pure normalization interfaces**

  Use empty strings/arrays instead of throwing for absent optional data, keep Spotify URIs intact, preserve the largest available image URL, and return `{ items, total, next }` from `normalizePage`.

- [ ] **Step 4: Add failing API-error classification tests**

  Assert `401 → reconnect`, `403 → forbidden`, `429 → rate-limit` with retry metadata, and every other non-success status → `generic`, each with Portuguese user-facing copy.

- [ ] **Step 5: Implement `spotifyApiError(status, retryAfter?)` and rerun tests**

  Run: `node --test tests/spotify-catalog.test.mjs`

  Expected: all catalog tests PASS.

- [ ] **Step 6: Create a task checkpoint**

  If commits are requested: `git add lib/spotify-catalog.mjs tests/spotify-catalog.test.mjs && git commit -m "feat: add Spotify catalog adapters"`.

### Task 2: OAuth scope migration and route restoration

**Files:**
- Modify: `lib/spotify-auth.mjs`
- Modify: `components/vorax/useSpotifyAuth.ts`
- Modify: `tests/vorax-state.test.mjs`

**Interfaces:**
- Consumes: Existing PKCE token storage and a serializable pending Spotify route.
- Produces: `SPOTIFY_SCOPE_VERSION`, `SPOTIFY_SCOPE_VERSION_KEY`, `SPOTIFY_RETURN_ROUTE_KEY`, `spotifyNeedsScopeUpgrade(storedVersion)`, `saveSpotifyReturnRoute(route, storage?)`, `consumeSpotifyReturnRoute(storage?)`, plus `useSpotifyAuth().needsAuthorization` and `useSpotifyAuth().pendingRoute`.

- [ ] **Step 1: Extend failing auth tests**

  Assert the four new scopes exist, current version does not require migration, missing/older version does, a valid pending Spotify route survives the redirect storage round-trip, malformed routes are discarded, and a callback token is considered upgraded only after the current scope version is persisted. Simulate two restores to prove migration does not loop once the current version exists.

- [ ] **Step 2: Run the focused test and verify failure**

  Run: `node --test tests/vorax-state.test.mjs`

  Expected: FAIL on missing scope-version exports and scopes.

- [ ] **Step 3: Implement pure scope-version constants and comparison**

  Use a new version value independent from token expiry. Refreshing an old token must not mark the new scopes as granted.

- [ ] **Step 4: Extend `useSpotifyAuth` for one-time reauthorization**

  `login(returnRoute?)` stores the serialized route before redirect. Callback success persists the current scope version and exposes the consumed return route; old tokens are removed once and surface `needsAuthorization` with copy `Autorizar biblioteca do Spotify`.

- [ ] **Step 5: Add unauthorized-session clearing**

  Expose `invalidateSession(message?)` to remove token/version state on API `401`, retain a Portuguese explanation, and avoid clearing unrelated local storage.

- [ ] **Step 6: Run auth tests**

  Run: `node --test tests/vorax-state.test.mjs`

  Expected: all auth and existing VORAX tests PASS.

- [ ] **Step 7: Create a task checkpoint**

  If commits are requested: stage only the three task files and commit `feat: migrate Spotify authorization scopes`.

### Task 3: Playback commands for tracks and contexts

**Files:**
- Modify: `lib/spotify-player.mjs`
- Modify: `components/vorax/useSpotifyPlayer.ts`
- Modify: `tests/vorax-state.test.mjs`

**Interfaces:**
- Consumes: `deviceId`, a track URI, or a context URI with optional offset URI.
- Produces: `buildPlayCommand({ deviceId, trackUri?, contextUri?, offsetUri? })`, plus hook fields `deviceId`, `canPlay`, `playTrack(uri)`, and `playContext(contextUri, offsetUri?)`.

- [ ] **Step 1: Write failing playback-command tests**

  Assert a track builds `{ path: '/me/player/play?device_id=…', body: { uris: [trackUri] } }`; a playlist/album builds `{ context_uri, offset?: { uri } }`; and an empty `deviceId` returns a typed `player-not-ready` result without a request.

- [ ] **Step 2: Run the focused test and verify failure**

  Run: `node --test tests/vorax-state.test.mjs`

  Expected: FAIL because `buildPlayCommand` is missing.

- [ ] **Step 3: Implement the pure command builder**

  URL-encode only the query value, reject mutually ambiguous inputs, and keep request body shape compatible with Spotify Player API.

- [ ] **Step 4: Expose device-aware commands from `useSpotifyPlayer`**

  `playTrack` and `playContext` call the existing authenticated API helper with `PUT`, JSON content type, and the command body. While status is not `ready`, expose `canPlay: false` and return without a network request.

- [ ] **Step 5: Preserve immediate UI synchronization**

  After a successful play request, fetch current playback once if the SDK event has not arrived; SDK `player_state_changed` remains the source of truth for the bottom and home players.

- [ ] **Step 6: Run tests**

  Run: `node --test tests/vorax-state.test.mjs`

  Expected: all playback and existing tests PASS.

- [ ] **Step 7: Create a task checkpoint**

  If commits are requested: stage the three task files and commit `feat: add Spotify catalog playback commands`.

### Task 4: Spotify catalog HTTP client and session hook

**Files:**
- Create: `lib/spotify-api.mjs`
- Create: `components/vorax/useSpotifyCatalog.ts`
- Create: `tests/spotify-api.test.mjs`

**Interfaces:**
- Consumes: Access token, normalizers from Task 1, `AbortSignal`, and `onUnauthorized(message)`.
- Produces: `spotifyApiRequest({ token, path, signal?, fetchImpl? })`, `buildSpotifySearchPath(query)`, `createLatestRequestGuard()`, `isSpotifyAbort(error)`, and `useSpotifyCatalog(token, { onUnauthorized })` with `profile`, `home`, `library`, `search`, `details`, `loadHome()`, `searchFor(query)`, `loadLibrary(kind, append?)`, `loadPlaylist(id, append?)`, `loadArtist(id, append?)`, `loadAlbum(id)`, `retry()`, and per-slice loading/error state.

- [ ] **Step 1: Write failing HTTP-client tests**

  Assert bearer headers; empty `204`; parsed JSON success; distinct `401/403/429`; retry-after propagation; URL-encoded search; `type=track,artist,album,playlist`; `limit=10`; AbortError recognition; and that a latest-request guard rejects completion from an older request after a newer request begins.

- [ ] **Step 2: Run the focused test and verify failure**

  Run: `node --test tests/spotify-api.test.mjs`

  Expected: FAIL because `lib/spotify-api.mjs` does not exist.

- [ ] **Step 3: Implement the fetch wrapper and search-path builder**

  Throw the structured error from Task 1 for non-success statuses; treat `204` as `null`; pass through `AbortError` unchanged. The request guard returns monotonically increasing IDs and `isCurrent(id)`.

- [ ] **Step 4: Implement initial home aggregation in the hook**

  Load `/me`, `/me/playlists?limit=10`, `/me/tracks?limit=10`, `/me/player/recently-played?limit=10`, and `/me/top/tracks?limit=10` concurrently. Cache successful slices in memory for the mounted session and never substitute mock data.

- [ ] **Step 5: Implement debounced, abortable search**

  A 350 ms debounce cancels the previous controller. Only the latest request ID may publish results; an abort resets loading without producing an error.

- [ ] **Step 6: Implement paginated library and detail loaders**

  Library kinds map to `/me/playlists`, `/me/tracks`, and `/me/albums`; detail loaders use playlist `items`, artist profile/albums plus artist-filtered search tracks, and album profile/tracks. `append` concatenates de-duplicated IDs and updates `next`.

- [ ] **Step 7: Add hook-facing recovery behavior**

  Invoke `onUnauthorized` once for `401`; retain structured `403` and `429` state for screen rendering; expose `retry` for the last failed command.

- [ ] **Step 8: Run API and full pure test suites**

  Run: `node --test tests/spotify-api.test.mjs tests/spotify-catalog.test.mjs tests/vorax-state.test.mjs`

  Expected: all tests PASS.

- [ ] **Step 9: Create a task checkpoint**

  If commits are requested: stage the three task files and commit `feat: add Spotify catalog client`.

### Task 5: Spotify route stack in the VORAX reducer

**Files:**
- Modify: `lib/vorax-state.mjs`
- Modify: `tests/vorax-state.test.mjs`
- Modify: `components/vorax/ExactHomeScreen.tsx`
- Modify: `app/page.tsx`

**Interfaces:**
- Consumes: Route objects `{ kind: 'root', tab }`, `{ kind: 'playlist', id }`, `{ kind: 'artist', id }`, or `{ kind: 'album', id }`.
- Produces: `state.page === 'spotify'`, `state.spotifyRoute`, `state.spotifyStack`, and actions `openSpotify`, `spotifySelectTab`, `spotifyOpen`, `spotifyBack`, `restoreSpotifyRoute`, and existing `navigate` behavior.

- [ ] **Step 1: Write failing navigation tests**

  Assert opening Spotify from home; selecting each tab; `search → artist → album`; back to artist, then search; back at the root returns VORAX home; lateral `navigate home` returns directly home; and restoring a serialized route rejects malformed data safely.

- [ ] **Step 2: Run the reducer test and verify failure**

  Run: `node --test tests/vorax-state.test.mjs`

  Expected: FAIL on the new actions.

- [ ] **Step 3: Implement reducer routes and stack transitions**

  Keep playback state untouched during every navigation action. `spotifySelectTab` replaces the root and clears the internal stack; `spotifyOpen` pushes the current route.

- [ ] **Step 4: Wire all Spotify entry points**

  The main Spotify card and Spotify favorite-app button dispatch `openSpotify`; their playback controls retain their existing handlers and stop propagation. The generic media Spotify source also dispatches `openSpotify`.

- [ ] **Step 5: Restore the OAuth return route in `app/page.tsx`**

  When `useSpotifyAuth` exposes a pending route, dispatch `restoreSpotifyRoute` once. Do not remount `useSpotifyPlayer` when page or Spotify route changes.

- [ ] **Step 6: Run reducer tests**

  Run: `node --test tests/vorax-state.test.mjs`

  Expected: all tests PASS.

- [ ] **Step 7: Create a task checkpoint**

  If commits are requested: stage the four task files and commit `feat: add Spotify app navigation`.

### Task 6: Spotify app shell, persistent navigation, and shared components

**Files:**
- Create: `components/vorax/spotify/SpotifyAppScreen.tsx`
- Create: `components/vorax/spotify/SpotifyAppHeader.tsx`
- Create: `components/vorax/spotify/SpotifyArtwork.tsx`
- Create: `components/vorax/spotify/SpotifyMediaCard.tsx`
- Create: `components/vorax/spotify/SpotifyTrackRow.tsx`
- Create: `components/vorax/spotify/SpotifyStatusPanel.tsx`
- Create: `components/vorax/spotify/SpotifyBottomPlayer.tsx`
- Modify: `app/page.tsx`
- Modify: `app/globals.css`

**Interfaces:**
- Consumes: Reducer route/actions, `useSpotifyCatalog`, `useSpotifyPlayer`, and auth callbacks.
- Produces: One 1672 × 941 Spotify application screen with internal header/back action, tab navigation, profile, route content slot, and persistent synchronized bottom player.

- [ ] **Step 1: Build the semantic application shell**

  Render the existing VORAX header, a Spotify app surface, a 48 px minimum back button labeled `Voltar`, tabs `Início`, `Buscar`, `Sua Biblioteca`, profile action, and the current route content. Root back dispatches `navigate home`; detail back dispatches `spotifyBack`.

- [ ] **Step 2: Build shared artwork, card, row, and status components**

  Artwork uses `object-fit: contain` for album covers and a neutral VORAX fallback on image error. Track rows accept `active`, `disabled`, and `onPlay`; status panels cover loading skeleton, empty, reconnect, forbidden/Premium, rate limit, and generic retry.

- [ ] **Step 3: Build the persistent bottom player**

  Reuse live cover/title/artist, previous/play/next, seek, and volume visuals without creating another SDK instance. Controls stay disabled with `Preparando player…` until `canPlay` is true.

- [ ] **Step 4: Add VORAX/Spotify visual tokens and touch motion**

  Extend `app/globals.css` with scoped `.spotifyApp*` rules: black glass panels, red neon selection, original cover ratios, 8 px spacing rhythm, 160–220 ms pressed transitions, 48 px touch targets, visible `:focus-visible`, and scroll areas that do not move the global cockpit canvas.

- [ ] **Step 5: Render connection/migration states instead of catalog UI**

  Logged-out users see `Conectar ao Spotify`; old-scope users see `Autorizar biblioteca do Spotify`; neither state leaks the previous mocked player/catalog.

- [ ] **Step 6: Run static checks and build**

  Run: `npm run lint`

  Expected: no new lint errors.

  Run: `npm run build`

  Expected: production build succeeds.

- [ ] **Step 7: Create a task checkpoint**

  If commits are requested: stage the new shared components plus `app/page.tsx` and `app/globals.css`, then commit `feat: add Spotify app shell`.

### Task 7: Home, Search, and Library screens

**Files:**
- Create: `components/vorax/spotify/SpotifyHomeView.tsx`
- Create: `components/vorax/spotify/SpotifySearchView.tsx`
- Create: `components/vorax/spotify/SpotifyLibraryView.tsx`
- Modify: `components/vorax/spotify/SpotifyAppScreen.tsx`
- Modify: `app/globals.css`

**Interfaces:**
- Consumes: Home/search/library slices and commands from `useSpotifyCatalog`, player commands, and `spotifyOpen`.
- Produces: Complete root-tab views; every track calls `playTrack(uri)` and every artist/album/playlist card dispatches its matching detail route.

- [ ] **Step 1: Implement the home view**

  Show `Boa tarde, {firstName}`, Músicas Curtidas, user playlists, top tracks, and `Tocados recentemente`. Track/card presses have immediate feedback; track presses call `playTrack` once.

- [ ] **Step 2: Implement the search view**

  Use one labeled search input, clear button, initial guidance, debounce loading state, no-results state, and grouped tracks/artists/albums/playlists. Pressing a track plays it; other result types navigate internally.

- [ ] **Step 3: Implement the library view**

  Add touch tabs `Playlists`, `Músicas Curtidas`, and `Álbuns salvos`. Preserve each tab's loaded results during switching and render `Carregar mais` only when `next` exists.

- [ ] **Step 4: Verify state and accessibility manually in local browser**

  At 1672 × 941, verify initial/loading/empty/error/success states; keyboard focus order; minimum touch targets; search clearing; and that rapid queries show only the final response.

- [ ] **Step 5: Run tests and production build**

  Run: `node --test tests/*.test.mjs`

  Expected: all tests PASS.

  Run: `npm run build`

  Expected: production build succeeds.

- [ ] **Step 6: Create a task checkpoint**

  If commits are requested: stage only Task 7 files and commit `feat: add Spotify home search and library`.

### Task 8: Playlist, artist, and album detail experiences

**Files:**
- Create: `components/vorax/spotify/SpotifyPlaylistView.tsx`
- Create: `components/vorax/spotify/SpotifyArtistView.tsx`
- Create: `components/vorax/spotify/SpotifyAlbumView.tsx`
- Modify: `components/vorax/spotify/SpotifyAppScreen.tsx`
- Modify: `app/globals.css`

**Interfaces:**
- Consumes: Detail slices/loaders, `playTrack`, `playContext`, current track URI, and internal navigation actions.
- Produces: Full playlist, artist, and album routes with immediate playback, active-track indication, pagination, and internal cross-navigation.

- [ ] **Step 1: Implement playlist detail**

  Render cover, name, description, count, context play button, active track, paginated rows, and `Carregar mais`. On playlist-content `403`, retain context play and show the in-VORAX explanation from the spec.

- [ ] **Step 2: Implement artist detail**

  Render artist image/name, a primary play action using the first available track, top/found tracks, and paginated album grid. Track press plays immediately; album press opens its route.

- [ ] **Step 3: Implement album detail**

  Render contained cover, album metadata/year/count, artist link, context play, numbered tracks, durations, and current-track emphasis. Artist press opens the full artist route.

- [ ] **Step 4: Verify route stack and player continuity**

  Test `Buscar → Artista → Álbum → voltar → voltar`, `Início → Playlist → voltar`, lateral `Início`, and returning from Spotify to the VORAX home while audio and bottom-player state continue.

- [ ] **Step 5: Run full automated checks**

  Run: `node --test tests/*.test.mjs`

  Expected: all tests PASS.

  Run: `npm run lint`

  Expected: no new lint errors.

  Run: `npm run build`

  Expected: production build succeeds.

- [ ] **Step 6: Create a task checkpoint**

  If commits are requested: stage only Task 8 files and commit `feat: add Spotify catalog detail screens`.

### Task 9: Browser integration, visual QA, and regression hardening

**Files:**
- Modify as required by findings: `app/globals.css`
- Modify as required by findings: `components/vorax/spotify/*.tsx`
- Modify as required by findings: `tests/*.test.mjs`

**Interfaces:**
- Consumes: Completed Spotify application and a real Premium account authorized on `http://127.0.0.1:3000/`.
- Produces: Verified real-data experience and documented recovery behavior with no regression to the exact VORAX home screen.

- [ ] **Step 1: Start the local app and inspect the target viewport**

  Run: `npm run dev`

  Open `http://127.0.0.1:3000/` at 1672 × 941 and capture home, Spotify root, search, library, playlist, artist, and album states.

- [ ] **Step 2: Run the real-account interaction checklist**

  Verify card/icon entry, one-time new-scope authorization, return-route restoration, real profile/playlists/liked/recent/top data, search, instant track play, context play, seek, previous/next, favorite, and player continuity after back/home.

- [ ] **Step 3: Exercise recovery paths**

  Verify disconnected, expired/invalid token, player connecting, empty account slices, inaccessible playlist, and rate-limit UI using controlled test fixtures or request stubs where the live API cannot safely trigger the state.

- [ ] **Step 4: Compare visual composition with the approved VORAX direction**

  Check header/neon continuity, back-button placement, card density, cover clarity, red selection glow, no overlapping mock layers, large touch targets, and no horizontal/outer-page scroll. Fix only scoped Spotify rules.

- [ ] **Step 5: Run final verification from a clean process**

  Run: `node --test tests/*.test.mjs`

  Expected: all tests PASS.

  Run: `npm run lint`

  Expected: no new lint errors.

  Run: `npm run build`

  Expected: production build succeeds with no missing imports or type errors.

- [ ] **Step 6: Request whole-feature code review**

  Use `superpowers:requesting-code-review` against the approved spec and this plan, address only verified findings, rerun Step 5, and report any Spotify platform limitation separately from implementation defects.
