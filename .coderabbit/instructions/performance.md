# Performance Review Rules

## Context
- `apps/web/vite.config.ts` isolates heavy vendor chunks (`vendor-three`, `vendor-livekit`, `vendor-motion`, `vendor-socket`, `vendor-react`) via `manualChunks`.
- Landing images and 3D mascot PBR textures are optimized as `.webp`; `Rig.fbx` geometry remains FBX.
- Real-time rooms support up to 10 participants via adaptive CSS Grid (`AdaptiveParticipantGrid.tsx`).

## High-Priority Checks
1. **Bundle regressions:** Flag heavy static imports added to `Home`, `Room`, or shared entry chunks that pull Three.js, LiveKit, or unused dependencies into initial page load.
2. **React & animation cost:** Flag expensive unmemoized work in high-frequency room/chat/participant render paths, layout thrashing, and resting `will-change` properties.
3. **3D / WebGL lifecycle:** Flag unreleased Three.js geometries, materials, textures, or `requestAnimationFrame` loops that continue running after unmount or when `prefers-reduced-motion` is enabled.
4. **Media & Socket.IO overhead:** Flag redundant full-room broadcasts, unnecessary `MediaStream` recreation on unrelated state changes, or unbounded in-memory maps/arrays.
5. **Database performance:** Flag N+1 MongoDB queries, missing indexes on new query filters, and unbounded collection scans.
6. **Assets:** Flag large uncompressed PNG/JPG assets added directly to `src/assets/` or `public/` where WebP/AVIF is appropriate.

## Noise Avoidance
- Only recommend optimizations with measurable or plausible runtime/bundle impact — skip premature micro-optimizations.
