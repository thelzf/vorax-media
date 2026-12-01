# VORAX OS — Native React Reference Pages Design

## Intent

Rebuild the VORAX OS central-multimedia interface as native React, with each route matching its supplied 1670–1672 × 941 reference image. The result must look like the images while behaving like a real system: every visible control is a semantic, focusable React control rather than a hotspot over a screenshot.

## User goal

The user is building an in-car multimedia central. At the 1672 × 941 design canvas, the rendered result should visually align with the reference for the selected page, and navigation between pages should preserve the same VORAX shell.

## Approved approach

### Selected: page-specific native React layouts

Each page receives its own DOM and CSS grid measured from its own reference image. The shared shell is limited to the elements that are genuinely common: top status/header, left navigation, global bottom player, scaling behavior, colors, borders, typography, focus/pressed states and base controls.

### Rejected: one shared six-region content grid

The screenshots do not share one internal grid. Reusing the Home grid changes the information hierarchy and is the direct cause of the current mismatch.

### Rejected: screenshot with clickable hotspots

This can be pixel-identical but is not a real interface. It prevents meaningful dynamic state, accessibility and maintainable behavior.

## Visual contract

- Native design canvas: 1672 × 941. Scale proportionally to the viewport without stretching.
- Shared top header: 78 px high, centered VORAX OS identity, clock/date left, connectivity/temperature right, red neon separator.
- Shared left navigation: 164 px wide; seven large touch buttons with the active route glowing red.
- Shared bottom player: approximately 110–124 px high; artwork/title, previous/play/next, volume, settings and power controls.
- Page content starts to the right of the sidebar and below the header. Every reference is measured independently.
- Black and graphite surfaces, thin grey borders, red active accents, white condensed typography, green connected/success states.
- Minimum touch target: 44 px. All icon-only buttons receive accessible labels and visible focus states.
- The supplied full-page images are comparison references only and must not be rendered as page backgrounds.

## Page contracts

### Home

Reference: `Painel Futurista Vorax OS em Vermelho e Preto.png`.

- Two-column top area: Spotify player left, navigation map right.
- Eight-button application rail below.
- Bottom content row: Radio FM, seven-band sound panel, 2×2 connectivity controls.
- All media, app, map, connectivity and transport elements are clickable.

### Multimídia

Reference: `Central Multimídia VORAX OS.png`.

- Title/description at upper left and six-tab segmented navigation across the top.
- Main left area: Spotify player and Radio FM side-by-side.
- Full-width source rail and library rail underneath.
- Tall sound-control panel on the right with volume, equalizer, preset and audio-option buttons.

### Apps

Reference: `Apps Vorax OS_ Central Multimídia.png`.

- Title/description plus four category tabs.
- Wide favorites panel with seven app buttons.
- Two-row installed-app grid below.
- Right column: store promotion, update status and storage card.
- App buttons, categories, Edit, Add, Store, Update and Storage are interactive.

### Navegação

Reference: `Navegação Vorax OS com Rotas Inteligentes.png`.

- Title/description plus five route tabs.
- Large map surface occupying the left-center area.
- Right column with alternative routes and upcoming instructions.
- Eight large destination/provider buttons across the bottom of the content area.
- Route selection, zoom, map controls, tabs and destination buttons are interactive.

### Telefone

Reference: `Tela Telefone VORAX OS em Neon.png`.

- Title/description plus five phone tabs.
- Left dialer with number field, 3×4 keypad and green Call button.
- Center column: connected device and recent calls.
- Right column: favorites and messages.
- Every number, call target, tab, sync action, favorite and message is clickable.

### Veículo

Reference: `Painel Automotivo VORAX OS em Neon.png`.

- Title/description plus five vehicle tabs.
- Wide vehicle overview hero with model/state and decorative vehicle visual.
- Status list on the right.
- Middle diagnostics row: sensors, tires, consumption and drive modes.
- Bottom control row: vehicle controls, illumination and maintenance.
- Drive mode, transmission, toggles, calibration and vehicle controls update React state.

### Configurações

Reference: `Configurações do Vorax OS.png`.

- Title/description followed by a dense multi-column settings dashboard.
- Top row: System, Display, Audio and equalizer preset.
- Bottom row: Connectivity, Vehicle, Personalization, Security and OTA.
- Sliders, segmented controls, toggles, theme colors and setting rows are real form controls/buttons.

### Spotify

- Retain real Spotify authentication, catalog and playback behavior.
- Place Spotify content inside the same shared VORAX shell and visual language.
- Spotify-specific routes may use their own page layout; they must not reintroduce a second header/sidebar/footer.

## Component architecture

- `CockpitFrame`: responsive 1672 × 941 canvas, shared header/sidebar/footer.
- `VoraxPageHeader`: page title, description and page-specific segmented tabs.
- `VoraxPanel`, `VoraxButton`, `VoraxRow`, `VoraxToggle`, `VoraxSlider`: shared visual primitives.
- Page-native views: `HomePageView`, `MediaPageView`, `AppsPageView`, `NavigationPageView`, `PhonePageView`, `VehiclePageView`, `SettingsPageView`.
- Each page owns a CSS grid class with coordinates measured from its reference.
- Domain behavior remains in the reducer/hooks; visual page components receive state and callbacks.

## Interaction and state

- Sidebar routes navigate between pages and preserve global playback/volume state.
- Pressed buttons provide immediate scale/glow feedback.
- Tabs update active state and may swap relevant panel content.
- Sliders update volume/brightness/equalizer values.
- Toggles update connectivity, vehicle and settings state.
- Dialer digits update the phone number; Call triggers visible feedback.
- App/store/map controls trigger navigation or a visible toast.
- Spotify controls continue to call the existing Spotify hooks.

## Assets

- Full-page references are never used as a rendered background.
- Existing product/album art may be used as ordinary content assets.
- Decorative map/car artwork may be implemented with dedicated assets or layered CSS/SVG, but must not contain baked UI controls or text.
- Brand/app icons may use local assets where available; otherwise use consistent icon components and CSS treatments.

## Testing and acceptance

- Unit tests assert page-to-layout identity and navigation/state behavior.
- Component tests assert that the visible reference controls are semantic buttons/inputs and invoke callbacks.
- Production build and focused lint must pass.
- At 1672 × 941, compare each route against its own supplied reference; fix geometry, typography, spacing and active-state differences before completion.
- Acceptance requires all seven page references to be represented by page-specific React layouts, with no full-screen reference image in the runtime DOM/CSS.

## Non-goals

- No generic dashboard redesign.
- No shared six-box content grid across unrelated pages.
- No image-hotspot implementation.
- No replacement of real Spotify behavior with static mock data when authenticated data is available.

