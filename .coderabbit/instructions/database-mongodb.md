# Database & MongoDB Rules (Mongoose 9 — `apps/api`)

## Schema & Lifecycle Context
- Mongoose `^9.10.4` schemas in `apps/api/src/rooms/schemas/` (`room.schema.ts`, `message.schema.ts`) and `apps/api/src/admin/schemas/` (`admin-user`, `admin-audit-log`, `analytics-event`, `system-error-log`, `system-setting`).
- Room lifecycle (`RoomsService`): `roomCode` unique, `maxParticipants` default `4`, `expiresAt` (24h max lifetime), `purgeAt` TTL (`expires: 0`), `emptySince` (5m empty grace period swept every 30s).

## High-Priority Checks
1. **Duplicate indexes:** Flag any field declaring both `index: true` / `unique: true` in `@Prop(...)` AND an equivalent `schema.index(...)` (causes Mongoose duplicate-index warnings and ignored options).
2. **Atomic capacity & state transitions:** Check concurrent joins against `maxParticipants`, host handoff (`hostVersion`), and `EXPIRED`/`ENDED` transitions for atomic conditional updates (`$lt`, `$exists`, `status: { $nin: [...] }`) rather than check-then-write races.
3. **Expiry & TTL consistency:** Verify `expiresAt`, `purgeAt`, and `emptySince` are set/cleared consistently so active rooms are never prematurely expired and empty rooms always clean up.
4. **Query safety & projections:** Flag unbounded `find()` queries without limits/pagination, N+1 loops, and queries returning `passwordHash` or internal hashes to API callers.
5. **Input sanitization:** Ensure dynamic query values (`roomCode`, emails, filters) are validated/escaped before passing to Mongoose (no operator injection such as `$ne`/`$gt`).
6. **Lean reads & indexing:** Check newly added sort/filter fields on high-growth collections (`analytics-event`, `admin-audit-log`, `system-error-log`, `message`) for appropriate indexes and `.lean()` on read-only paths.
