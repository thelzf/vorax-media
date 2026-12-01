# Native React Reference Pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild every VORAX route as a page-specific native React layout matching its supplied 1670–1672 × 941 reference while keeping every visible control interactive.

**Architecture:** Keep one 1672 × 941 `CockpitFrame` for header, sidebar, footer and proportional scaling. Replace the generic six-region page grid with page-native view components and route-specific CSS grids; keep domain state in reducer/hooks and pass callbacks into semantic controls.

**Tech Stack:** React, TypeScript, CSS, Lucide React, Node test runner, vinext/Vite.

**Spec:** `docs/superpowers/specs/2026-12-01-native-react-reference-pages-design.md`

## Global Constraints

- The supplied full-page reference PNGs are visual comparison material only; never render them as full-page backgrounds or hotspot overlays.
- Native canvas is 1672 × 941 and scales proportionally without stretching.
- Header, seven-button sidebar and bottom player are the only universally shared layout regions.
- Every visible reference control becomes a semantic React `button`, `input`, `select` or labeled control with a 44 px minimum touch target.
- Preserve existing Spotify authentication, catalog and playback behavior.
- Each route owns a page-specific DOM/CSS grid measured from its own reference.

## Review Focus

- Viewports smaller or wider than 1672 × 941 must preserve aspect ratio and keep the full central visible.
- Switching routes must preserve global playback, Spotify and volume state.
- Rapid repeated control presses must not navigate twice or leave selected states inconsistent.
- Unauthenticated Spotify must show a recoverable connect state without breaking the Home or Multimídia grid.
- Keyboard focus must remain visible on every button, slider, toggle and segmented tab.

---

### Task 1: Page layout contracts and shared primitives

**Files:**
- Create: `lib/vorax-page-layouts.mjs`
- Create: `tests/vorax-page-layouts.test.mjs`
- Create: `components/vorax/cockpit/VoraxPageHeader.tsx`
- Create: `components/vorax/cockpit/VoraxSurface.tsx`
- Modify: `components/vorax/cockpit/CockpitFrame.tsx`
- Modify: `app/globals.css`

**Interfaces:**
- Produces: `voraxPageLayout(page)`, `VORAX_REFERENCE_PAGES`, `VoraxPageHeader`, `VoraxSurface`.
- Consumes: existing `fitScale`, `CockpitHeader`, `CockpitSidebar`, `CockpitBottomPlayer`.

- [ ] **Step 1: Write failing contract tests** for all seven routes, reference canvas 1672 × 941, route-specific layout ids and preserved proportional scaling.
- [ ] **Step 2: Run `node --test tests/vorax-page-layouts.test.mjs`** and verify failure because the module is missing.
- [ ] **Step 3: Implement layout metadata and shared React primitives** with semantic tab buttons and panel surfaces.
- [ ] **Step 4: Run the focused test and `npx oxlint`** on new files; expect zero failures/errors.
- [ ] **Step 5: Record the tested checkpoint** in the plan ledger without mixing unrelated dirty-worktree changes into a commit.

### Task 2: Home and Multimídia reference layouts

**Files:**
- Create: `components/vorax/pages/HomePageView.tsx`
- Create: `components/vorax/pages/MediaPageView.tsx`
- Create: `components/vorax/cockpit/VoraxMediaPlayer.tsx`
- Modify: `app/page.tsx`
- Modify: `app/globals.css`
- Test: `tests/vorax-page-layouts.test.mjs`

**Interfaces:**
- Consumes: Task 1 primitives; existing Spotify hooks, `Radio`, `Eq`, `Apps`, map callbacks.
- Produces: exact Home and Multimídia page DOM structures and callback props used by `View`.

- [ ] **Step 1: Add failing assertions** for Home regions (`spotify,map,apps,radio,sound,connectivity`) and Multimídia regions (`header,player,radio,sources,library,sound`).
- [ ] **Step 2: Run the focused test** and verify the new region expectations fail.
- [ ] **Step 3: Implement Home page-native layout** matching the two-column hero, app rail and three-panel lower row.
- [ ] **Step 4: Implement Multimídia page-native layout** matching the title/tabs, player/radio, two rails and tall sound column.
- [ ] **Step 5: Verify focused tests, lint and production build**; expect all green.

### Task 3: Apps and Navegação reference layouts

**Files:**
- Create: `components/vorax/pages/AppsPageView.tsx`
- Create: `components/vorax/pages/NavigationPageView.tsx`
- Modify: `app/page.tsx`
- Modify: `app/globals.css`
- Test: `tests/vorax-page-layouts.test.mjs`

**Interfaces:**
- Consumes: Task 1 primitives and existing action/toast callbacks.
- Produces: interactive categories/apps/store/storage layout and map/routes/instructions/destinations layout.

- [ ] **Step 1: Add failing assertions** for the reference-specific Apps and Navegação region names and order.
- [ ] **Step 2: Run the focused test** and verify expected mismatch.
- [ ] **Step 3: Implement Apps** with category tabs, favorites, installed grid and stacked right column.
- [ ] **Step 4: Implement Navegação** with large map, alternative routes, instructions and eight-button destination rail.
- [ ] **Step 5: Verify focused tests, lint and build**; expect all green.

### Task 4: Telefone reference layout

**Files:**
- Create: `components/vorax/pages/PhonePageView.tsx`
- Modify: `app/page.tsx`
- Modify: `app/globals.css`
- Test: `tests/vorax-state.test.mjs`
- Test: `tests/vorax-page-layouts.test.mjs`

**Interfaces:**
- Consumes: Task 1 primitives, `number`, `setNumber`, toast callback.
- Produces: dialer, device, recent calls, favorites and messages layout.

- [ ] **Step 1: Add failing reducer/contract tests** for dialer input/delete and phone page region identity.
- [ ] **Step 2: Run both focused tests** and verify failure before behavior/layout implementation.
- [ ] **Step 3: Implement the exact three-column phone composition** with semantic keypad and Call button.
- [ ] **Step 4: Wire number/delete/call/favorite/message actions** and visible feedback.
- [ ] **Step 5: Verify focused tests, lint and build**; expect all green.

### Task 5: Veículo and Configurações reference layouts

**Files:**
- Create: `components/vorax/pages/VehiclePageView.tsx`
- Create: `components/vorax/pages/SettingsPageView.tsx`
- Modify: `lib/vorax-state.mjs`
- Modify: `app/page.tsx`
- Modify: `app/globals.css`
- Test: `tests/vorax-state.test.mjs`
- Test: `tests/vorax-page-layouts.test.mjs`

**Interfaces:**
- Consumes: Task 1 primitives and `voraxReducer` settings/drive state.
- Produces: vehicle diagnostic/control state and dense settings dashboard state.

- [ ] **Step 1: Add failing tests** for drive mode, vehicle toggles, brightness, display mode, connectivity toggles and reference regions.
- [ ] **Step 2: Run focused tests** and verify failures identify missing reducer/layout behavior.
- [ ] **Step 3: Implement Veículo** with hero/status, diagnostics row and bottom control panels.
- [ ] **Step 4: Implement Configurações** with exact dense top/bottom panel grid and real form controls.
- [ ] **Step 5: Verify focused tests, lint and build**; expect all green.

### Task 6: Spotify shell integration and legacy grid removal

**Files:**
- Modify: `components/vorax/spotify/SpotifyAppScreen.tsx`
- Modify: `components/vorax/spotify/SpotifyAppHeader.tsx`
- Modify: `app/page.tsx`
- Modify: `app/globals.css`
- Delete: obsolete `components/vorax/cockpit/*CockpitView.tsx` files superseded by page-native views.
- Test: `tests/spotify-catalog.test.mjs`
- Test: `tests/vorax-page-layouts.test.mjs`

**Interfaces:**
- Consumes: existing Spotify hooks/catalog/player and Task 1 shell primitives.
- Produces: Spotify rendered inside one VORAX shell, no nested shell or generic six-region dependency.

- [ ] **Step 1: Add failing contract assertions** for Spotify shell ownership and absence of generic page-grid routing.
- [ ] **Step 2: Run focused tests** and verify the old shell/grid contract fails.
- [ ] **Step 3: Integrate Spotify routes with the shared shell** while preserving authentication and playback.
- [ ] **Step 4: Remove superseded page-grid components and unused CSS selectors** using non-destructive patches.
- [ ] **Step 5: Run Spotify tests, all tests, focused lint and production build**; expect all green.

### Task 7: Reference-size visual QA and completion

**Files:**
- Modify: page components/CSS only where comparison reveals mismatches.
- Modify: `.superpowers/sdd/2026-12-01-native-react-reference-pages/progress.md`

**Interfaces:**
- Consumes: all page views and the seven supplied UI references.
- Produces: final 1672 × 941 geometry and verification record.

- [ ] **Step 1: Start the local server and capture each route at 1672 × 941** using the explicitly selected Chrome when available.
- [ ] **Step 2: Compare each route to its corresponding reference** for header/sidebar/footer, grid geometry, typography, spacing and active controls.
- [ ] **Step 3: For each behavioral defect, write a failing regression test, then fix it; for pure CSS geometry, patch and re-capture.**
- [ ] **Step 4: Run `git diff --check`, `node --test tests/*.test.mjs`, focused `npx oxlint`, and `npm run build`.**
- [ ] **Step 5: Confirm no full-page reference image occurs in runtime JSX/CSS and record final review rulings.**

