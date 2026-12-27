# seorii.page

Personal portfolio for Seohyun Lee, built with SvelteKit 3 and Svelte 5.
The site is prerendered for GitHub Pages with `@sveltejs/adapter-static`.

## Development

Use Node.js 22.17+ and pnpm 11 (`corepack enable`).

```sh
pnpm install
pnpm dev
```

```sh
pnpm check
pnpm lint
pnpm build
```

The SvelteKit configuration lives in `vite.config.js`, following the
[SvelteKit 3 migration guide](https://svelte.dev/docs/kit/migrating-to-sveltekit-3).
`pnpm page` remains the manual production deployment command; building or
opening a pull request does not deploy the site.

## Offline review

```sh
pnpm review:build
```

Open [`review/seorii-preview.html`](review/seorii-preview.html) directly in a
browser. This is one file containing the application's JavaScript, CSS, original
snowflake image, and favicon. It works without a server or network connection.
The preview mounts the same `Portfolio.svelte` as the real SvelteKit route.
It includes both languages, navigation, and interactive snow. It excludes
analytics. External profile/project links still need an internet connection.
System fonts keep both versions free of remote font dependencies.

Regenerate and commit this file whenever the reviewed UI changes. The pull
request links to the downloadable artifact in this directory.

## Background and content

- The supplied InkSnow 1.3.5 runtime is in `vendor/ink-snow/`; its provenance and
  source archive checksum are documented there.
- `src/lib/snow-settings.json` preserves the supplied settings values.
- The site overrides `scrollMode` to `camera`, reversing the supplied preset's
  `cameraSame` direction: scrolling down moves the snow and clouds upward.
- The renderer paints a 128-logical-pixel margin above and below the viewport.
  A clipped sticky surface scrolls that cached image with the document between
  the preset's 12fps captures. It recenters the reusable margin when the next
  picture is presented. If a large scroll exhausts the margin, that capture
  retains the displacement already shown at the edge and discards the excess
  travel. It does not jump to catch up with an unseen part of the gesture.
  Scrolling therefore responds without a full redraw or a JavaScript animation
  frame. Within the cache, the whole picture moves at the document's 1:1 rate;
  larger bursts move the decorative background by the available reserve.
  The film grain and paper texture follow the same visible displacement when
  the next capture replenishes the margin. Snow, clouds, and film grain keep
  their ordinary animation timing.
  `scrollBlur: 0` avoids expensive speed-dependent exposure while preserving
  the preset's normal falling-snow blur.
- Snow density starts at 100% and drops in four equal steps. At 25, 50, 75,
  and 100lvh of scroll, the targets are 81.25%, 62.5%, 43.75%, and 25% of
  the preset. Further scrolling keeps the 25% reading density. Scrolling
  back up reverses the steps. The thresholds follow the large viewport
  height so opening or closing a mobile toolbar leaves them in place.
  The engine fades particles at each change. Pausing or enabling reduced
  motion holds the current density until animation resumes at the target
  for the current scroll position.
- Natural falling snow re-enters through spaced, inward-moving routes when it
  leaves the view. This prevents depth changes from repeatedly bouncing the
  same particles between opposite edges and concentrating long-running inlets.
  Scroll-driven camera movement keeps its continuous transport behavior.
- The header's light/dark toggle switches the page, symbol, snow scene, and
  browser theme color together. An explicit choice is stored as `seorii-theme`
  for subsequent visits while the system preference is unchanged. A system
  theme change returns the page to that preference, including after a manual
  choice. `seorii-theme-system` records the last system preference so changes
  made while the page is closed also invalidate an older manual choice.
  Existing saved choices are retained when this system record is absent.
  Theme changes keep the existing canvas, scroll density, and pause state.
- Manual and system theme changes crossfade the rendered page over 320ms with
  the View Transitions API. The snow palette is applied before the new view is
  captured, keeping the text, symbol and background together. Rapid changes
  supersede pending transitions. Initial loading, reduced motion and browsers
  without the API apply the selected theme immediately.
- A small head script applies a saved theme before the page renders. The
  standalone review embeds the same script from `src/app.html`. If storage is
  blocked, the toggle still works for the current page.
- The light snow surface uses an inverted bitmap and `difference` blending
  against its CSS backdrop. A white backdrop restores the original scene;
  when a browser darkens that backdrop at paint time, the bright canvas can no
  longer cover it. The static symbol uses the same composition. The native
  dark palette keeps normal composition. No color probe, polling, or additional
  scroll handler is needed, and the existing cached surface stays in place.
- Forced-dark regression tests measure screenshot contrast with a light media
  preference, including the offline HTML. They exercise Chromium's paint
  transformation, not Samsung Internet itself. The earlier CSS system-color
  detector failed on the user's Samsung device and has been removed; this
  composition still needs confirmation on that device.
- The translucent reading surface keeps the snow visible behind the content.
- The snow stage uses the large viewport height (`100lvh`, with a `100vh`
  fallback) inside the page's clipped background. The logical viewport stays
  separate from the drawing margin. Mobile browser toolbars can change the
  visible area without resizing the canvas; window and orientation changes
  still update the scene dimensions. Pausing stops the scene's time while the
  cached surface still follows native document scrolling. Scrolling replenishes
  its reserve at the preset's capture rate without advancing the held film time;
  an idle paused scene schedules no animation frames.
- The mobile introduction follows its content height, keeping the profile
  links close to the introduction instead of leaving a large empty gap.
- The original snowflake symbol is a static image within the first screen.
- The background respects reduced motion, pauses in hidden tabs, and can be
  paused manually. It does not intercept links, keyboard input, or scrolling.
- Manual pause and resume ease the scene clock over 400 milliseconds, slowing
  or accelerating the existing snow, watercolor and film without replacing the
  canvas or fading the picture. Reversing a transition continues from its
  current speed. Reduced motion and hidden pages still stop immediately.
- Korean and English retain the existing biography, projects, open source, and
  awards. Browser language selects the initial language; the KO/EN controls
  persist an explicit preference when storage is available.

## Browser checks

```sh
pnpm exec playwright install chromium
pnpm build
pnpm review:build
pnpm test
```

The Chromium suite checks the production site and the downloaded `file://`
preview, including mobile widths, Korean/English controls, light/dark themes,
scroll-dependent snow count, pause and reduced motion, navigation, and offline
resource loading.
