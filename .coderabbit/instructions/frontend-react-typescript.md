# Frontend Review Rules — React 19 & TypeScript (`apps/web`)

## Stack Context
- React `^19.2.8`, TypeScript `~6.0.2`, Vite `^8.3.0`, Tailwind CSS `^4.3.3`, React Router `^7.18.4`, Oxlint (`apps/web/.oxlintrc.json`).
- Three.js / React Three Fiber (`components/character/`, `components/hero/`), GSAP + Lenis (`components/landing/`).
- Four runtime room themes in `components/room/roomThemes.ts` (`pink`, `blue`, `purple`, `green`) applied via CSS variables and inline style tokens.

## High-Priority Checks
1. **Stale closures & effect dependencies:** Flag async callbacks, Socket.IO handlers, and WebRTC listeners that read stale React state instead of refs or functional updates.
2. **Effect cleanup & resource leaks:** Flag missing cleanup for `setInterval`/`setTimeout`, window/document listeners, `ResizeObserver`, GSAP `ScrollTrigger` contexts, `MediaStreamTrack.stop()`, and Three.js geometries/materials/textures.
3. **Async races & state transitions:** Check room creation/join/leave, mode switches, and theme switches for out-of-order responses overwriting newer state.
4. **Type safety:** Flag unsafe `as` casts or `any` at API/Socket.IO boundaries where `@ratri/types` or runtime guards belong.
5. **UI states & routing:** Ensure data-driven views handle loading, error, and empty states cleanly, and client routes stay consistent with `apps/web/scripts/prerender-routes.cjs`.

## Noise Avoidance
- Do **not** flag every `useEffect` or inline `style` prop (room theme CSS vars and dynamic transforms are intentional).
- Do **not** flag minor stylistic preferences that Oxlint does not enforce.
