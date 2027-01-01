# Accessibility Review Rules (WCAG 2.2 AA)

## Ratri Design Context
- Dark and light themes use `--accent` (`#D81B48`) for solid white-text buttons and `--accent-text` (`#FF6B8B` in dark mode) for foreground text/icons on dark surfaces.
- Four room themes in `apps/web/src/components/room/roomThemes.ts` use deepened AA-compliant solid accents (`#D81B48`, `#1D4ED8`, `#6D28D9`, `#047857`).
- Scroll reveals in `useLenisScroll.ts` must keep content visible at rest (`opacity: 1`).

## High-Priority Checks
1. **Keyboard & focus:** Flag `outline-none` without a visible `focus-visible:ring-*` fallback, clickable `<div>`/`<span>` missing keyboard semantics, and modals/dialogs missing Escape handling or focus management.
2. **Contrast & legibility:** Flag white text placed on bright/low-contrast accent fills, dark-mode body text using low-contrast `--accent` instead of `--accent-text`, or functional UI text below `11px`.
3. **Accessible names & forms:** Flag icon-only buttons lacking `aria-label` and inputs lacking associated `<label>`/`sr-only` labels.
4. **Touch & pointer support:** Flag mouse-only drag/gesture handlers missing Pointer Events (`onPointerDown`/`Move`/`Up`/`Cancel`, `touch-action: none`) or undersized interactive controls.
5. **Motion & scrollbars:** Confirm animations respect `prefers-reduced-motion` and do not re-introduce global `scrollbar-width: none` / `display: none` hiding on vertical scroll regions.
6. **Content visibility:** Never hide landing/SEO copy at `opacity: 0` waiting for scroll JS to run.

## Important Scope Note
- Code review does **not** replace physical touch-device verification or NVDA/VoiceOver screen-reader testing.
