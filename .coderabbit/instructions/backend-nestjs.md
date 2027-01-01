# Backend Review Rules — NestJS 12 & REST API (`apps/api`)

## Stack Context
- NestJS `^12.0.1` (`@nestjs/common`, `core`, `jwt`, `mongoose`, `platform-express`, `platform-socket.io`, `websockets`), TypeScript `^6.0.2`, Vitest `^4.1.2`, Oxlint (`apps/api/oxlint.json`).
- Global `ValidationPipe`, `AllExceptionsFilter`, `helmet`, and dynamic `TRUST_PROXY` / CORS validation configured in `apps/api/src/main.ts`.
- Shared contracts live in `packages/types` (`@ratri/types`) and `packages/validation` (`@ratri/validation`).

## High-Priority Checks
1. **Input validation at trust boundaries:** Confirm REST controllers use validated DTOs (`class-validator` or `zod`) and reject unexpected fields/types.
2. **Authorization & ownership:** Verify guards (`AdminAuthGuard`, `AdminRolesGuard`) and room/host ownership checks protect every mutating or sensitive endpoint.
3. **Error handling & data leakage:** Ensure exceptions never leak stack traces, JWTs, `passwordHash`, secrets, or raw MongoDB internals. Verify accurate HTTP status codes (`401`/`403`/`404`/`409`/`429`).
4. **Async safety & floating promises:** Flag unawaited promises and unhandled rejections (especially inside `OnModuleInit` sweeps and event handlers).
5. **Lifecycle cleanup:** Confirm intervals/timers (e.g., `RoomsService.sweepInterval`) are cleared in `OnModuleDestroy`.
6. **Rate limiting:** Verify `@nestjs/throttler` covers public room-creation, login, analytics collection, and media-token endpoints.

## Noise Avoidance
- `apps/api/oxlint.json` intentionally disables `@typescript-eslint/no-explicit-any`; only flag `any` when it hides a real runtime validation or security bug.
