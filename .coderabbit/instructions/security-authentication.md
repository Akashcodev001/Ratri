# Security & Authentication Rules

## Attack Surface
- Public room creation/join REST API (`apps/api/src/rooms/`), Socket.IO gateways (`rooms.gateway.ts`, `admin.gateway.ts`), LiveKit media token issuance (`apps/api/src/media/`), Admin dashboard auth/RBAC (`apps/api/src/auth/`, `apps/api/src/admin/`), and Express bootstrap (`apps/api/src/main.ts`).

## High-Priority Checks
1. **Access control & IDOR:** Verify every admin route checks `AdminAuthGuard` + `AdminRolesGuard`, and every room action checks active room membership and host authority where required.
2. **JWT & token handling:** Flag weak/default signing secrets, missing algorithm/expiration checks, tokens logged in plain text, or LiveKit tokens minted with excessive grants or long TTLs.
3. **Secrets & environment safety:** Flag hardcoded API keys, MongoDB URIs, JWT keys, TURN secrets, or `.env` files committed to git.
4. **Express ingress & headers (`main.ts`):** Preserve strict `TRUST_PROXY` hop validation (never accept `true` or unvalidated strings), strict `CLIENT_ORIGIN` CORS matching, and Helmet CSP protections.
5. **Injection, XSS & traversal:** Flag unsafe `dangerouslySetInnerHTML`, unsanitized URLs (`javascript:` / `data:` inside video player/links), raw MongoDB operator injection, shell command interpolation, or unvalidated file paths.
6. **Sensitive logging:** Ensure passwords, tokens, IP hashes (where unintended), and PII are never written to `Logger` or `console`.

## Important Scope Note
- Automated code review does **not** replace penetration testing, dependency auditing, or runtime security validation.
