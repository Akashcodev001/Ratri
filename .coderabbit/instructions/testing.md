# Testing & Verification Rules (`apps/api/**/*.spec.ts`, `apps/api/test/**`)

## Current Test Suite
- Backend Vitest (`^4.1.2`) tests: `app.controller.spec.ts`, `rooms.camera.spec.ts`, `rooms.expiration.spec.ts`, `rooms.hardening.spec.ts`, `rooms.screenshare.spec.ts`, `rooms.security.spec.ts`, and `apps/api/test/app.e2e-spec.ts`.
- Frontend (`apps/web`) currently has **no** automated unit test runner (only `tsc -b`, `oxlint`, `vite build`, and `npm run seo:check`).

## High-Priority Checks
1. **Security & concurrency coverage:** When auth, guards, room capacity (`maxParticipants`), expiry (`expiresAt`/`purgeAt`/`emptySince`), or signaling isolation changes, check for corresponding regression tests in `rooms.security.spec.ts`, `rooms.hardening.spec.ts`, or `rooms.expiration.spec.ts`.
2. **WebRTC & screen-share regressions:** Changes to camera or screen-share signaling should include or update assertions in `rooms.camera.spec.ts` / `rooms.screenshare.spec.ts`.
3. **Meaningful assertions:** Flag tests that assert only mocks were called while bypassing the real validation, authorization, or error path, or tests relying on brittle wall-clock sleeps.
4. **Determinism & isolation:** Ensure tests clean up timers/mocks and do not depend on live external services or execution order.
5. **No silent skips:** Flag newly introduced `.skip`, `.only`, or commented-out assertions without documented justification.
