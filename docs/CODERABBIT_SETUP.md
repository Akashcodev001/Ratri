# CodeRabbit Setup & Operations Guide — Ratri

CodeRabbit provides automated, repository-aware pull request reviews for **Ratri** (`Akashcodev001/Ratri`). It supplements — and does **not** replace — deterministic CI checks (`oxlint`, Vitest, TypeScript, Vite build, SEO checks) and human review.

Official documentation:
- Overview: https://www.coderabbit.ai/
- Configuration file reference: https://docs.coderabbit.ai/configuration/file
- Quickstart: https://docs.coderabbit.ai/configuration/quickstart
- Examples: https://docs.coderabbit.ai/configuration/examples

---

## 1. Repository Configuration vs. Hosted Integration

Adding `.coderabbit.yaml` and `.coderabbit/instructions/*.md` only configures CodeRabbit **in Git**. Four separate steps are required for live PR reviews:

1. **Repository configuration** (`.coderabbit.yaml` + `.coderabbit/instructions/*.md`) — committed to Git.
2. **GitHub App installation & repository authorization** — performed by the repository owner in GitHub / CodeRabbit.
3. **Automatic PR reviews enabled** — controlled by `reviews.auto_review` and GitHub App repository access.
4. **Hosted validation on a real PR** — verified by opening a PR and inspecting the review comment + `@coderabbitai configuration`.

---

## 2. Installing the CodeRabbit GitHub App

1. Sign in at https://app.coderabbit.ai/ with the GitHub account that owns or administers `Akashcodev001/Ratri`.
2. Choose **Install GitHub App** and select **Only select repositories** → `Akashcodev001/Ratri` (least-privilege scope).
3. Review the requested GitHub App permissions (read code/metadata, read/write pull requests & review comments, commit statuses). Do **not** supply personal access tokens, API keys, or `.env` secrets.
4. Confirm `Akashcodev001/Ratri` appears as enabled in the CodeRabbit dashboard.

---

## 3. Configuration Architecture (Schema V2)

- **Root config:** `.coderabbit.yaml` (declared with `# yaml-language-server: $schema=https://coderabbit.ai/integrations/schema.v2.json`)
- **Review profile:** `chill` (balanced signal vs. noise; catches real defects without overwhelming style comments)
- **Auto-review:** enabled for non-draft PRs targeting `main`, with incremental reviews and `auto_pause_after_reviewed_commits: 5`
- **Scoped guideline files (`.coderabbit/instructions/`):** explicitly mapped via `knowledge_base.code_guidelines.filePatterns` (`{ files, applyTo }`):
  - `frontend-react-typescript.md` → `apps/web/src/**/*.{ts,tsx}`
  - `backend-nestjs.md` → `apps/api/src/**/*.ts`
  - `realtime-socketio.md` → `rooms.gateway.ts`, `admin.gateway.ts`, `Room.tsx`, `adminSocket.ts`
  - `webrtc-media.md` → `Room.tsx`, `SFUMediaClient.ts`, `components/room/**`, `ParticipantTile.tsx`, `apps/api/src/media/**`
  - `database-mongodb.md` → Mongoose schemas, `rooms.service.ts`, `admin/services/**`
  - `security-authentication.md` → `auth/`, `admin/`, `main.ts`, `media/`, `rooms.gateway.ts`
  - `performance.md` → `apps/web/src/**`, `apps/api/src/**`
  - `accessibility.md` → `apps/web/src/**`
  - `testing.md` → `apps/api/src/**/*.spec.ts`, `apps/api/test/**/*.ts`
- **Built-in static analyzers enabled (`reviews.tools`):** `oxc` (Oxlint), `gitleaks` (Betterleaks secret scanning), `semgrep`, `actionlint`, `hadolint`, `yamllint`.
  - **Note on Semgrep:** CodeRabbit runs Semgrep only when a repository-local `semgrep.yml` config file exists (none is currently committed in Ratri).
- **Excluded paths (`path_filters`):** build outputs, lockfiles, `*.tsbuildinfo`, binary media/3D assets, generated `sitemap.xml`, and local-only directories (`.agents/`, `.impeccable/`, `graphify-out/`, `security/`, `modelss/`).

> **Gitignore note:** `.gitignore` includes explicit negations (`!.coderabbit/instructions/*.md` and `!docs/CODERABBIT_SETUP.md`) so these files can be committed and read by hosted CodeRabbit while all other audit `.md` reports stay ignored.

---

## 4. Pull Request Workflow

1. Create a feature branch from `main`.
2. Make focused changes and run local checks:
   ```powershell
   pnpm --filter web run lint
   pnpm --filter web run seo:check
   pnpm --filter api run lint
   pnpm run test
   pnpm run build
   ```
3. Open a non-draft pull request targeting `main`.
4. Wait for `.github/workflows/ci-cd.yml` **and** CodeRabbit's automatic review comment.
5. Verify each finding independently — fix valid defects, reply with evidence for false positives, and push follow-up commits.
6. A human reviewer approves and merges. **Never** configure auto-merge or require an unverified AI comment as a sole merge gate.

---

## 5. Useful PR Commands

Post these as comments on a GitHub pull request once the app is installed:

- `@coderabbitai configuration` — prints the active resolved configuration CodeRabbit parsed from `.coderabbit.yaml`.
- `@coderabbitai review` — triggers a manual review (useful on draft PRs or after pausing).
- `@coderabbitai full review` — forces a complete re-review instead of an incremental diff.
- `@coderabbitai pause` / `@coderabbitai resume` — pauses or resumes automatic incremental reviews.
- `@coderabbitai summary` — regenerates the PR summary.

---

## 6. Tuning, False Positives & Troubleshooting

- **Change strictness:** edit `reviews.profile` in `.coderabbit.yaml` (`quiet`, `chill`, or `assertive`).
- **Handle false positives:** reply inline explaining *why* the pattern is intentional (or update the matching `.coderabbit/instructions/*.md` rule so the correction persists across PRs).
- **Review did not trigger:**
  1. Confirm the PR is **not** a draft (`auto_review.drafts: false`).
  2. Confirm the base branch is `main` (`base_branches: ["^main$"]`).
  3. Confirm the CodeRabbit GitHub App still has access to `Akashcodev001/Ratri`.
  4. Comment `@coderabbitai configuration` to verify `.coderabbit.yaml` parsed cleanly.
- **Plan & usage limits:** Free/public vs. Pro plans differ on rate limits, review frequency, and advanced features (e.g., V3 cloud editor or extra integrations). Check current limits at https://docs.coderabbit.ai/pricing.

---

## 7. Security & Privacy

- Never commit `.env`, API keys, JWT signing keys, MongoDB URIs, or TURN/LiveKit secrets.
- CodeRabbit's `knowledge_base.opt_out` is `false` so it can learn from PR conventions; set to `true` if repository privacy policy changes.
- Review findings are advisory — keep deterministic CI checks (`lint`, `test`, `build`, `seo:check`) and human approval as your authoritative merge gates.
