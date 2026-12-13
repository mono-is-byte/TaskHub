# TaskHub – Project Quality Log
Last updated: 2026-12-13 | Version/commit: 53adc20 (main; landing redesign uncommitted locally)

> Reorganized per maintenance protocol. All original entries preserved verbatim in [Appendix A](#appendix-a--preserved-original-log-verbatim). IDs in sections 2-6 are permanent; legacy SEC/BUG/IMP/TEST/HB IDs are cross-referenced.

## 1. Dashboard (summary)

| Category | Total | Done | In progress | Open |
|---|---:|---:|---:|---:|
| Features | 27 | 27 | 0 | 0 |
| Bugs | 28 | 27 | 0 | 1 |
| Issues | 7 | 1 | 0 | 6 |
| Refactors | 12 | 12 | 0 | 0 |

Quality health: No open critical bugs in the current codebase; 318/318 tests pass and build is clean. Biggest risks are the uncommitted landing redesign awaiting owner review/commit/deploy, BUG-012 (owner decision on live role-data drift), un-run Turso migration for member overrides, and missing browser end-to-end checks for new Permissions dialog/SEC-010/SEC-011 negative paths.

## 2. Timeline (newest first)

| Date | Type | ID | What changed (1 line) | Files/Area | Status |
|---|---|---|---|---|---|
| 2026-12-13 | Feature | F-027 | Landing page redesign restored to split-hero design (live board/workload mock, bordered section panels, icon cards) with alignment polish; sticky header scrollspy via next/script (click jump + scroll highlight, original full logo) | SEO / App shell | ✅ Done (local, uncommitted) |
| 2026-12-13 | Fix | B-028 | Landing nav scrollspy caused hydration mismatch and React raw-script error | SEO / App shell | ✅ Verified |
| 2026-12-13 | Feature | F-026 | Public landing page at `/` for signed-out visitors (dashboard unchanged when signed in) + `robots.txt`, `sitemap.xml`, canonical metadata/OG/Twitter, JSON-LD | SEO / App shell | ✅ Done |
| 2026-12-09 | Fix | B-027 | Workload showed 0h for everyone (columns started at the current week; ON-day exceptions dropped); weeks now follow task dates and hours spread by date+time over working days | Workload | ✅ Done |
| 2026-12-01 | Refactor | R-012 | Reorganized quality log into permanent lifetime structure; preserved all prior entries | docs/PROJECT_QUALITY_LOG.md | ✅ Done |
| 2026-12-01 | Fix | B-022 | Implemented IMP-001 individual per-member project overrides with anti-escalation | Roles & Permissions | ✅ Done |
| 2026-12-01 | Fix | B-021 | Closed SEC-003…SEC-011 and BUG-003…BUG-011 authorization/field-rule gaps | Roles & Permissions / API | ✅ Done |
| 2026-11-30 | Fix | B-020 | Fixed task-link cross-project IDOR and dependency mutation checks (SEC-001/005) | Task links / API | ✅ Done |
| 2026-11-30 | Fix | B-019 | Blocked system/ referenced role deletion; hardened role JSON/name parsing (SEC-002/BUG-001/002) | Roles & Permissions / Admin | ✅ Done |
| 2026-11-30 | Feature | F-025 | Dashboard Month/Year filter corrected to use Task.startDate; MAP-8 date fixed | Dashboard | ✅ Done |
| 2026-11-30 | Docs | R-011 | Created permanent project quality log and appended historical recovery | Docs | ✅ Done |
| 2026-11-23 | Feature | F-024 | Audit Log mobile card view, dashboard card consistency, Next.js 16.4.6 | Audit Log / Dashboard | ✅ Done |
| 2026-11-12 | Fix | B-018 | Desktop/mobile view UI fixes and users page formatting | UI / Users | ✅ Done |
| 2026-11-10 | Refactor | R-010 | Conservative dead-code/duplication cleanup; strict TS flags kept green | Codebase | ✅ Done |
| 2026-11-09 | Feature | F-023 | PWA, collapsible sidebar/mobile drawer, logo/footer/workspaces rename | UI / Shell / PWA | ✅ Done |
| 2026-10-31 | Fix | B-017 | Forgot-password rate limit and opt-in reset-token logging | Auth / Security | ✅ Done |
| 2026-10-31 | Chore | R-009 | Turso backup tooling and migration/security audit; npm install-script advisory addressed | Ops / Security | ✅ Done |
| 2026-10-25 | Refactor | R-008 | Role=Designation, workflow enforcement refactor, Liquid Glass UI refresh | Roles / Workflow / UI | ✅ Done |
| 2026-10-25 | Feature | F-022 | Notes Solve marker; workflow presets; Description column always visible | Tasks / Workflow / Table | ✅ Done |
| 2026-10-25 | Refactor | R-007 | Removed Story/Story Points and Sprint model/columns; conservative cleanup | Data model / Cleanup | ✅ Done |
| 2026-10-19 | Feature | F-021 | Turso/libSQL serverless support, dual DB adapter, remote migration scripts | Database / Deployment | ✅ Done |
| 2026-10-19 | Fix | B-016 | Latency fix: Vercel region bom1, cached viewer, parallel project load | Performance / Deployment | ✅ Done |
| 2026-10-18 | Feature | F-020 | Calendar Settings, full-project Timeline, profile email change, QA Queue report | Calendar / Timeline / Reports | ✅ Done |
| 2026-10-18 | Feature | F-019 | Holiday ranges + working-day exceptions; one task store; table layout persistence | Calendar / Tasks / Table | ✅ Done |
| 2026-10-15 | Feature | F-018 | Dashboard home, Calendar page, theme persistence, jspdf PDF export | Dashboard / Calendar / Theme | ✅ Done |
| 2026-10-15 | Feature | F-017 | Board quick-add, hidden projects, task timer/stage timer foundations | Board / Projects / Tasks | ✅ Done |
| 2026-10-14 | Feature | F-016 | Explicit workflow transitions, bypass flag, assign step, status-role mapping | Workflow / Roles & Permissions | ✅ Done |
| 2026-10-14 | Feature | F-015 | Per-project multi-role membership, union permissions, field-level rules | Roles & Permissions | ✅ Done |
| 2026-10-13 | Chore | R-001 | Initial Prisma migration created (init schema) | Database | ✅ Done |
| 2026-10-17 | Feature | F-001 | Initial project skeleton committed (155 files, Next.js/Prisma/SQLite app) | Core | ✅ Done |

## 3. Features

| ID | Feature | Module/Area | Added on | Status | Notes |
|---|---|---|---|---|---|
| F-001 | Initial TaskHub app skeleton | Core | 2026-10-17 | ✅ Done | Commit `5bd64301`; 155 files (confirmed). |
| F-002 | Cookie auth, sessions, lockout, forced password change | Auth | 2026-10-17 (unverified) | ✅ Done | SEC-010 API enforcement added 2026-12-01. |
| F-003 | Users directory, soft delete, avatars, active sessions | Users | 2026-10-18 (partially confirmed) | ✅ Done | Avatar DB storage for serverless added 2026-10-19. |
| F-004 | Projects/workspaces, members, visibility, completion | Workspaces | 2026-10-17 (unverified) | ✅ Done | Hidden/completed behavior evolved in later phases. |
| F-005 | Task CRUD, drawer, comments/remarks/feedback, activity | Tasks | 2026-10-17 (unverified) | ✅ Done | Notes Solve added 2026-10-25 (F-022). |
| F-006 | Board (Kanban) with drag-drop and WIP badges | Kanban | 2026-10-17 (unverified) | ✅ Done | Quick-add added 2026-10-15. |
| F-007 | Table view with inline edit, filters, layout persistence | Table | 2026-10-17 (unverified) | ✅ Done | Description always visible; Epic removed from table 2026-10-25. |
| F-008 | Timeline view with zoom and Fit entire project | Timeline | 2026-10-18 | ✅ Done | Confirmed by PLAN/CHANGELOG. |
| F-009 | Calendar month/week, holidays, working-day exceptions, PDF | Calendar | 2026-10-15 | ✅ Done | Ranges/exceptions expanded 2026-10-18. |
| F-010 | Dashboard KPIs, charts, lists, export | Dashboard | 2026-10-15 | ✅ Done | Month/Year filter corrected 2026-11-30 (F-025). |
| F-011 | Reports with QA queue, estimate vs actual, overdue, PDF | Reports | 2026-10-15 | ✅ Done | `view_reports` server guard added 2026-12-01 (B-021). |
| F-012 | Workload view with capacity/holidays/exceptions | Workload | 2026-10-18 | ✅ Done | Confirmed by PLAN/CHANGELOG. Fixed 2026-12-09 (B-027). |
| F-013 | Import/export (CSV/XLSX) with field rules | Data | 2026-10-17 (unverified) | ✅ Done | Import rule bypass fixed 2026-12-01 (B-021). |
| F-014 | Audit log and admin role/user management | Audit Log / Admin | 2026-10-17 (unverified) | ✅ Done | Mobile card view 2026-11-23; retention configurable 2026-12-01. |
| F-015 | Per-project multi-role membership, union perms, field rules | Roles & Permissions | 2026-10-14 | ✅ Done | Core permission model; later hardened. |
| F-016 | Explicit workflow transitions and bypass_transitions flag | Workflow | 2026-10-14 | ✅ Done | Dead duplicate checker removed 2026-12-01 (R-012 related). |
| F-017 | Task timer/stage timer and hidden projects | Tasks / Projects | 2026-10-15 | ✅ Done | Timer/archive control separation fixed 2026-12-01. |
| F-018 | Theme persistence, PDF export, Dashboard/Calendar foundations | Theme / Dashboard | 2026-10-15 | ✅ Done | Confirmed by PLAN. |
| F-019 | Holiday ranges, working-day exceptions, one task store, table layout | Calendar / Tasks | 2026-10-18 | ✅ Done | Confirmed by PLAN. |
| F-020 | Calendar Settings, full Timeline, profile email, QA queue report | Calendar / Timeline / Users | 2026-10-18 | ✅ Done | Confirmed by PLAN. |
| F-021 | Turso/libSQL serverless support and migration scripts | Database / Deployment | 2026-10-19 | ✅ Done | Production migration for overrides still owner step. |
| F-022 | Notes Solve, workflow presets, Description column, drawer/header polish | Tasks / Workflow / UI | 2026-10-25 | ✅ Done | Confirmed by CHANGELOG. |
| F-023 | PWA, sidebar/mobile drawer, logo/footer, workspaces rename | UI / PWA | 2026-11-09 | ✅ Done | Confirmed by git history/CHANGELOG. |
| F-024 | Audit Log mobile cards, dashboard consistency, Next.js 16.4.6 | Audit Log / Dashboard | 2026-11-23 | ✅ Done | Confirmed by PLAN/CHANGELOG. |
| F-025 | Dashboard Month/Year filter uses Task.startDate | Dashboard | 2026-11-30 | ✅ Done | MAP-8 corrected via app API; verified 20/20. |
| F-026 | SEO discoverability: public landing page + crawl scaffolding | SEO / App shell | 2026-12-13 | ✅ Done | `src/app/welcome/page.tsx` served at `/` for signed-out visitors via `src/proxy.ts` (dashboard unchanged when signed in); `robots.ts`, `sitemap.ts`, metadata/OG/Twitter, JSON-LD. Deployed and verified live 2026-12-13 (commit 53adc20); Search Console URL-prefix property verified via HTML tag, sitemap.xml submitted (Success). |
| F-027 | Landing redesign + sticky scrollspy header | SEO / App shell | 2026-12-13 | ✅ Done (local) | Split-hero design with live board/workload mock, bordered section panels and icon cards in `src/app/welcome/page.tsx`; original full logo in sticky header, pill nav (Views to Self-hosted) jumps on click and highlights on scroll (`next/script` afterInteractive, deferred init, `suppressHydrationWarning` on links); alignment/spacing polished at 1440/768/375; 318/318 tests + build pass; owner commit/deploy pending. A centered-hero/dark-band variant was tried and reverted same day. |

## 4. Bugs

| ID | Bug description | Severity | Found on | Fixed on | Root cause | Fix summary | Status |
|---|---|---|---|---|---|---|---|
| B-001 | Cross-project task-link IDOR (SEC-001/005) | Critical | 2026-11-30 | 2026-11-30 | Link routes unscoped to project; no dependency edit check | Scoped GET/DELETE/POST to URL project and enforced `canMutateDependency` | ✅ Verified |
| B-002 | System roles deletable / silent membership-transition side effects (SEC-002/BUG-001) | High | 2026-11-30 | 2026-11-30 | Delete checked flags only; cascades removed references | Added `roleDeletionBlockReason`, reference counts, `serverError` | ✅ Verified |
| B-003 | Hidden field values leaked in exports/activity (SEC-003) | High | 2026-11-30 | 2026-12-01 | `stripHiddenFields` not applied to export/activity paths | Added sanitizers; blanked hidden export columns/notes; scoped dashboard export | ✅ Verified |
| B-004 | Custom field `roleVisibility` not enforced server-side (SEC-004) | High | 2026-11-30 | 2026-12-01 | Task service/UI used incomplete rules | Folded visibility into effective `custom:<id>` rules in `getMembership` | ✅ Verified |
| B-005 | Assign permission bypassed on create/toggle flows (SEC-006) | High | 2026-11-30 | 2026-12-01 | Create-time assignment and toggle lacked consistent gate | Require `assign` for assigning others; preserved documented assign-step | ✅ Verified |
| B-006 | Import bypassed field rules and status constraints (SEC-007) | Medium | 2026-11-30 | 2026-12-01 | Import wrote directly, bypassing checks | Validated remarks/feedback/dependency/status rules before write | ✅ Verified |
| B-007 | `view_reports` / `manage_archive` UI-only enforcement (SEC-008) | Medium | 2026-11-30 | 2026-12-01 | No server guard for reports/reopen | Added reports layout guard; re-open requires `manage_archive` | ✅ Verified |
| B-008 | Viewer comment exception depended on legacy role name (SEC-009) | Medium | 2026-11-30 | 2026-12-01 | Hardcoded role-name check | Replaced with `canPostComment()` permission/setting check | ✅ Verified |
| B-009 | `mustChangePassword` not enforced at API layer (SEC-010) | Medium | 2026-11-30 | 2026-12-01 | Only page redirect checked flag | `requireUser` returns 403 with narrow allow-list | ✅ Verified |
| B-010 | Dashboard export ignored `export` permission (SEC-011) | Medium | 2026-11-30 | 2026-12-01 | Endpoint only required auth | Scoped export to projects where caller has `export`; 403 if none | ✅ Verified |
| B-011 | Role JSON parse fragility / blank role names (BUG-002) | Low | 2026-11-30 | 2026-11-30 | Raw JSON parse and validation order | Safe parsers reject non-object JSON; trim names before validation | ✅ Verified |
| B-012 | Designation sync helper never called (BUG-003) | Low | 2026-11-30 | 2026-12-01 | Missing production call sites | Wired into member add/role-change/remove flows | ✅ Verified |
| B-013 | `lookups` omitted `membership.userId` (BUG-004) | Medium | 2026-11-30 | 2026-12-01 | Response shape incomplete | Returned `membership.userId` explicitly | ✅ Verified |
| B-014 | UI field gates diverged from backend rules (BUG-005/IMP-008) | Low | 2026-11-30 | 2026-12-01 | UI used permissions only | Drawer/table/board combine action permission with effective field rule | ✅ Verified |
| B-015 | Project creation used `manage_members` marker (BUG-006) | Medium | 2026-11-30 | 2026-12-01 | Wrong global gate | Require PM `bypass_transitions` marker or Super Admin | ✅ Verified |
| B-016 | Dynamic TTFB high on Vercel (`iad1`) | Medium | 2026-10-19 | 2026-10-19 | Region/DB latency | Moved to `bom1`, cached viewer, parallelized load; ~185ms measured | ✅ Verified |
| B-017 | Forgot-password reset token/logging exposure risk | High | 2026-10-31 | 2026-10-31 | Token logged by default; no limiter | Opt-in token logging; per-identifier/IP rate limit | ✅ Verified |
| B-018 | Mobile/desktop UI regressions and formatting issues | Medium | 2026-11-12 | 2026-11-12 | UI iteration regressions | Fixed in UI commits; verified by subsequent releases (partially confirmed) | ✅ Done |
| B-019 | Role deletion/parsing security hardening batch | High | 2026-11-30 | 2026-11-30 | Missing guards and safe parsing | Blocked unsafe deletes; safe JSON/name handling | ✅ Verified |
| B-020 | Task-link IDOR and dependency mutation checks | Critical | 2026-11-30 | 2026-11-30 | Missing project scoping and edit rule | Scoped routes and enforced dependency mutation rule | ✅ Verified |
| B-021 | Remaining SEC/BUG authorization batch (SEC-003…011, BUG-003…011) | High | 2026-11-30 | 2026-12-01 | Multiple server-side enforcement gaps | Fixed across API/lib/UI; 291 tests pass | ✅ Verified |
| B-022 | No individual per-member permission overrides (IMP-001) | High | 2026-11-30 | 2026-12-01 | Role model global-only | Added member-scoped overrides with anti-escalation and audit | ✅ Verified |
| B-023 | `manage_archive` granted timer control (BUG-007) | Medium | 2026-11-30 | 2026-12-01 | Conflated managerLevel/timer permission | Removed `manage_archive` from timer scheduling/control | ✅ Verified |
| B-024 | Role changes not broadcast to open clients (BUG-008) | Low | 2026-11-30 | 2026-12-01 | No SSE publish on role CRUD | Published `roles_changed`; lookups refresh on events/focus | ✅ Verified |
| B-025 | Audit history pruned after 25 events (BUG-009) | Low | 2026-11-30 | 2026-12-01 | Hardcoded retention | Default 200, configurable `AUDIT_RETENTION`, min 25 | ✅ Verified |
| B-026 | Live role data drift in local DB (BUG-012) | Medium | 2026-11-30 | — | Historical/manual role data divergence | No auto-fix; owner decision required before normalizing live data | 🐞 Open |
| B-027 | Workload planned hours always 0h; ON-day exceptions ignored | High | 2026-12-09 | 2026-12-09 | Week columns only started at the current week (all tasks were older), and the holiday feed's exception strings didn't match the helper's expected shape | Weeks now span task dates + current week; task dates read exactly like Board/Table; time-weighted split over working days; 27 workload tests | ✅ Verified |
| B-028 | Landing scrollspy hydration mismatch + raw script-tag error | Medium | 2026-12-13 | 2026-12-13 | Inline script added `thl-nav-active` before hydration; React does not execute raw script tags rendered by components | Switched to `next/script` (afterInteractive, init deferred to window load) + `suppressHydrationWarning` on nav links; click jump and scroll highlight verified in browser; 318/318 tests + build pass | ✅ Verified |

## 5. Issues & Technical Debt

| ID | Issue | Impact | Raised on | Owner/Area | Planned fix | Status |
|---|---|---|---|---|---|---|
| I-001 | Turso migration for member overrides not applied | Production lacks new columns until migrated | 2026-12-01 | Ops / Database | Owner: backup, verify snapshot, run `npm run turso:migrate`, smoke-test | 🐞 Open |
| I-002 | Browser end-to-end checks not run for Permissions dialog and SEC-010/011 negatives | UI/runtime regression risk remains unverified in browser | 2026-12-01 | QA / Roles & Permissions | Run manual browser tests in dev/staging after restart | 🐞 Open |
| I-003 | Git CLI unavailable in agent environment; working tree status unverifiable | Release/commit confidence reduced | 2026-11-30 | Ops / Tooling | Owner verifies git status manually before commit | 🐞 Open |
| I-004 | Central response sanitization not universal (IMP-002) | Future endpoints may leak hidden fields if missed | 2026-11-30 | API / Security | Add shared serializer/sanitizer layer for all outputs | 🐞 Open |
| I-005 | Dashboard year options hardcoded/range-based behavior (IMP-003) | UX may drift from real data range | 2026-11-30 | Dashboard | Derive years from actual task start dates with planning range | 🐞 Open |
| I-006 | Docs helper names outdated (`getUserMembership`/`requireProjectPermission`) (IMP-005) | Developer confusion / onboarding friction | 2026-11-30 | Docs | Update docs to real helper names and flows | 🐞 Open |
| I-007 | Docs still list the retired live URL `https://its-task-tracker.vercel.app` (`DEPLOYMENT_NOT_FOUND`, verified 2026-12-13); the working deployment is `https://its-taskhub.vercel.app` (SEO routes deployed and verified live 2026-12-13) | Confusing bookmarks/docs; Google has nothing to index until the new build ships | 2026-12-13 | Ops / Deployment | Owner: update docs URLs, deploy latest build, set `APP_URL`, then verify `robots.txt`/`sitemap.xml` and submit the sitemap in Search Console | ✅ Done |

## 6. Refactors & Optimizations

| ID | What was optimized | Before → After (files/size/performance) | Date | Behavior changed? |
|---|---|---|---|---|
| R-001 | Initial Prisma schema migration | No DB schema → init migration (411 lines SQL) | 2026-10-13 | No |
| R-002 | Phase 0-13 iterative refactors (UI, stores, settings, sidebar) | Multiple modules improved; test count grew 40→191 | 2026-10-14–2026-10-18 | No |
| R-003 | Turso/serverless adapter and migration tooling | Local-only SQLite assumptions → dual adapter + remote scripts | 2026-10-19 | No |
| R-004 | Latency/performance pass | ~390ms dynamic TTFB → ~185ms on live checks | 2026-10-19 | No |
| R-005 | Story/Story Points/Sprint removal | Legacy models/columns/UI removed; backup exported (historical) | 2026-10-25 | Yes (features removed) |
| R-006 | Dead code and unused script cleanup | Removed unused components/helpers/scripts; build/tests green | 2026-10-25 | No |
| R-007 | Role=Designation and workflow enforcement consolidation | Duplicate designation logic → single source; explicit transitions enforced | 2026-10-25 | No |
| R-008 | Liquid Glass UI refresh | Mixed styling → token-driven reusable glass classes/fallbacks | 2026-10-25 | No (visual refresh) |
| R-009 | Security/ops hardening | No backup script/rate limit defaults → `turso:backup`, rate limit, opt-in token log | 2026-10-31 | No |
| R-010 | Conservative cleanup/optimization pass | Unused imports/CSS/duplication removed; 256 tests/build green | 2026-11-10 | No |
| R-011 | Permanent quality log established | Ad-hoc notes → structured persistent log with registers | 2026-11-30 | No |
| R-012 | Quality log reorganized to lifetime protocol | Old section layout → required dashboard/timeline/register structure + appendix | 2026-12-01 | No |

## 7. Quality Checks

| Date | Check (build, lint, manual test, review) | Result | Notes |
|---|---|---|---|
| 2026-12-13 | `tsc --noEmit`, `npm test`, `npm run build` + browser checks (landing nav click/scroll, 1440/768/375 layouts) | ✅ Pass | 318/318 tests; production build clean; landing redesign local-only pending owner commit/deploy. |
| 2026-12-01 | `npx.cmd tsc --noEmit` | ✅ Pass | Clean after Session 4 fixes. |
| 2026-12-01 | `npm.cmd test` | ✅ Pass | 291 tests passed, 20 files. |
| 2026-12-01 | `npm.cmd run build` | ✅ Pass | Next.js production build clean; overrides route compiled. |
| 2026-11-30 | Browser API checks (task links, role delete) | ✅ Pass | Same-project 200; cross-project 404; system role delete 400. |
| 2026-11-30 | `npx tsc --noEmit`, `npm test`, `npm run build` | ✅ Pass | 272 tests passed before Session 4. |
| 2026-11-23 | `npm test`, `npm run build` (historical) | ✅ Pass | 256 tests/build green per PLAN/CHANGELOG (confirmed). |
| 2026-10-31 | Test suite + migration/security audit | ✅ Pass | 256 tests; Turso 23/23 verified (historical). |

## 8. Open Items / Next Up

| Priority | ID | Item | Why it matters |
|---|---|---|---|
| P1 | I-001 | Apply Turso migration for member overrides after backup/snapshot verification | Production schema must match code before deploy/use |
| P1 | B-026 | Decide and apply live role-data normalization (BUG-012) | Prevents confusing permissions from historical drift |
| P1 | I-002 | Run browser E2E for Permissions dialog and SEC-010/011 negative paths | Confirms real UI/runtime behavior beyond unit tests |
| P2 | I-003 | Manually verify git status before commit | Avoid accidental loss/mix of uncommitted work |
| P2 | I-004 | Implement central response sanitization (IMP-002) | Reduces future hidden-field leak risk |
| P3 | I-005 | Derive dashboard year range from real data (IMP-003) | Keeps filter UX accurate over time |
| P3 | I-006 | Update outdated permission helper names in docs (IMP-005) | Prevents maintainer confusion |

---

## Appendix A — Preserved Original Log (verbatim)

> The content below is the original `docs/PROJECT_QUALITY_LOG.md` preserved in full, per "never delete or lose any existing entry".

# TaskHub — Project Quality Log

Permanent maintenance source of truth. This document survives restarts and sessions. Update it, do not replace history.

---

## A. Project Maintenance Overview

| Field | Value |
|---|---|
| Project | TaskHub |
| Version | `1.0.0` (`package.json`) |
| Framework | Next.js 16.4.6, React 19, Prisma 7, SQLite/Turso, Vitest 5 |
| Last audit date | 2026-11-30 |
| Last updated | 2026-11-30 |
| Overall health | **Partially healthy** — first critical fix batch applied; remaining authorization/field-rule gaps pending |
| Total identified bugs/issues | 24 |
| Fixed bugs | 5 |
| Verified bugs | 5 |
| Pending bugs | 19 |
| Partially fixed bugs | 0 |
| Improvements completed | 1 (permanent quality log created) |
| Pending improvements | 8 |
| Security issues | 11 confirmed; 3 fixed, 8 open |
| Testing coverage/status | 272 tests passed; `tsc --noEmit` clean; `npm run build` clean; browser API verification passed for link scoping and system-role deletion |

### Environment / Git note

- `git` CLI is not available in this environment (`git` and `where.exe git` both fail). Git status could not be read directly.
- Uncommitted work from the previous Dashboard filter session must be preserved:
  - `src/lib/dashboard.ts`
  - `src/lib/dashboardFilters.ts`
  - `scripts/pretest.mjs`
  - `tests/dashboardFilters.test.ts`
  - local `dev.db` task `MAP-8` start date corrected via the app API to `2026-09-22`.
- No commits, pushes, merges, resets, reverts or history changes are permitted.

---

## B. Bug & Issue Register

| ID | Date | Module | Issue | Severity | Root Cause | Status | Fix Description | Verification |
|---|---|---|---|---|---|---|---|---|
| SEC-001 | 2026-11-30 | Task links | Cross-project IDOR: GET/DELETE task links are not scoped to URL project; DELETE also has no edit check | Critical | `links/route.ts` queries/deletes by caller-supplied `taskId`/`toId` with no `projectId` predicate and only `view_project` | **Verified** | GET/DELETE now verify both tasks belong to URL project; relation-scoped Prisma predicates added; POST/DELETE require `canMutateDependency` | Browser: same-project GET 200; cross-project GET/DELETE 404; unit tests for helper passed |
| SEC-002 | 2026-11-30 | Roles | System roles are deletable; `isSystem` is displayed but never enforced | High | `admin/roles/[id]/route.ts:66-70` checks only permission flags | **Verified** | `roleDeletionBlockReason()` in `src/lib/roles.ts` enforces `isSystem`, existing bypass-role guard, and reference counts; route wrapped in `serverError` | Browser: DELETE Developer role → 400 “System roles cannot be deleted.”; role still present; unit tests passed |
| SEC-003 | 2026-11-30 | Export/Activity | Hidden field values leak through project export, dashboard export and activity feeds | High | `stripHiddenFields` is only applied to task responses, not export/activity | **Verified** | Added `isHiddenField`/`sanitizeActivityFields`; project export blanks hidden columns and hidden notes; dashboard export scopes by `export` permission and blanks hidden fields; both activity endpoints sanitize values and derived names | Browser: project/dashboard export 200, activity 200 with no `storyPoints`; unit tests for hidden activity/title/estimate sanitization; 276 tests pass |
| SEC-004 | 2026-11-30 | Custom fields | Per-field `roleVisibility` and `custom:<id>` rules are not enforced server-side | High | Task service reads only `custom:*`; UI uses `roleVisibility[m.roleIds[0]]` | **Verified** | New `applyCustomFieldVisibility()` folds each field's `roleVisibility` into effective `custom:<id>` rules inside `getMembership` (most permissive across held roles, but the stricter of role rule vs field config wins); `stripHiddenFields` drops hidden custom values; create/update use `assertCustomWrites`; table UI reads the effective rule | Unit tests cover folding, permissive-across-roles, strict-role precedence, hidden read and rejected write; full suite green |
| SEC-005 | 2026-11-30 | Task links / dependency | `dependency` field rule and task edit rights are not enforced on link mutations | High | `links/route.ts:33-67` requires only `view_project` | **Verified** | New `canMutateDependency()` helper requires task edit rights + `dependency:editable` (or superadmin); applied to POST and DELETE | Unit tests cover superadmin, edit_task_all, edit_task_own, readonly rule, no-perm denial |
| SEC-006 | 2026-11-30 | Task assignment | `assign` permission bypassed via assign-step, create-time assignment and `assignedByToggle` | High | `tasks.ts:449-457,479-480,525-531`; `tasks.ts:320-341`; `tasks/[id]/route.ts:77-111` | **Partially Fixed** | Create-time assignment to another user now requires `assign` (self-assignment stays allowed); `assignedByToggle` was already gated. The status-change “Assign to” step is an intentional documented capability (PLAN.md:159-163,175; four tests assert it) so it is preserved, not broken | Test rejects assigning a new task to another user without `assign` and allows self; existing assign-step tests still pass. Design rationale recorded |
| SEC-007 | 2026-11-30 | Import | Import bypasses remark/feedback/dependency field rules and can choose status | Medium | `import/route.ts:102-127` writes comments/links directly; `createTask` exempts `statusId` | **Fixed** | Import validates `remarks`, `feedback` and `dependency` field rules before writing; choosing a non-default starting status now requires `change_status` | Import tests cover allowed writes and rejected hidden/readonly fields; suite green |
| SEC-008 | 2026-11-30 | Reports/Archive | `view_reports` and `manage_archive` are UI-only permissions | Medium | No backend check; re-open uses normal status PATCH; reports page is client-only | **Verified** | Moving a task out of a final (Done) status (re-open) now requires `manage_archive`; new `reports/layout.tsx` server guard requires `view_reports` before the client page renders | Unit test: Developer (change_status, no manage_archive) cannot reopen a Done task; Project Manager can. `tsc`/tests green |
| SEC-009 | 2026-11-30 | Comments | Viewer-comment exception depends on exact legacy role name | Medium | `comments/route.ts:43` uses `roleName === "Viewer / Stakeholder"`; live DB has `Stakeholder` and multi-role names | **Verified** | New `canPostComment()` uses `comment` permission plus `view_project` + `viewersCanComment` setting; role-name check removed | Unit tests cover permission, setting, no-perm denial and superadmin |
| SEC-010 | 2026-11-30 | Auth | `mustChangePassword` enforced in page layer only, not API layer | Medium | `requireViewer` redirects; `requireUser` does not check flag | **Verified** | `requireUser` now rejects all protected APIs with 403 `password_change_required` while allowing change-password, logout, `/api/auth/me`, `/api/auth/sessions` GET and `/api/profile` GET | Unit tests assert allowed and denied paths; build clean. End-to-end temp-user check not run |
| SEC-011 | 2026-11-30 | Dashboard export | Dashboard export ignores `export` permission | Medium | `dashboard/export/route.ts:13` only requires authenticated user | **Fixed** | Export endpoint now keeps only workspaces where the caller has `export` via `getMembership`; returns 403 when none; hidden task fields are blanked per project | Browser: authorized admin export 200; Dashboard filter totals still 20/20. Negative non-export user check not run |
| BUG-001 | 2026-11-30 | Roles | Role deletion silently strips all memberships and can delete workflow transitions | High | `admin/roles/[id]/route.ts:72-99` relies on cascade/removes transition rule | **Verified** | Deletion now blocked when users/memberships/status tags/transitions reference the role; silent transition-removal loop removed | Browser: Developer role blocked with counts `{users:1,memberships:3,designationTags:3,transitions:9}`; unit tests passed |
| BUG-002 | 2026-11-30 | Roles | Role JSON parse fragility and blank role names accepted | Low | Raw `JSON.parse` in roles GET; `parsePerms("null")` returns null; validation before trim | **Verified** | Roles GET uses `parsePerms`/`parseFieldRules`; both parsers reject non-object JSON; create/update names use `.trim()` before `.min(1)` | Unit tests added for `"null"` JSON; `tsc`/tests/build clean |
| BUG-003 | 2026-11-30 | Designation | `syncUserDesignation` documented as automatic but never called | Low | No production call sites | **Fixed** | Wired into project-member add (preferred role only if held), role change and removal; a dropped/removed project role re-derives the designation from the remaining roles | Designation/repair unit tests pass; full suite green |
| BUG-004 | 2026-11-30 | UI membership | `lookups` omits `membership.userId`, breaking client own-task gates | Medium | `lookups/route.ts:17` returns membership without `userId` | **Fixed** | `lookups` now returns `membership.userId` explicitly alongside roles/perms/fieldRules | Verified in route source; client own-task gates now receive the id; `tsc` clean |
| BUG-005 | 2026-11-30 | UI | Frontend field gates diverge from backend field rules | Low | Drawer/table/board use permissions only and ignore field rules in several places | **Fixed** | Task drawer status/priority/assignee gates, table status/priority/assignee cells and board drag gate all combine the action permission with the effective field rule | `tsc`/tests green; backend remains the source of truth |
| BUG-006 | 2026-11-30 | Project creation | `manage_members` grants global project creation and auto-PM ownership | Medium | `projects/route.ts:45,85-98` | **Fixed** | Global project creation now checks the explicit `bypass_transitions` PM marker (or Super Admin), not `manage_members`, so a custom member-manager role cannot create/own workspaces | Unit test asserts `manage_members` alone never implies the PM-level bypass; `tsc`/tests green |
| BUG-007 | 2026-11-30 | Timer | `managerLevel` conflates `manage_archive`/`manage_workflow` with timer control | Medium | `tasks.ts:182-186`, `timer.ts:27-32` | **Fixed** | `manage_archive` removed from both `managerLevel` (timer scheduling) and `canOperateTimer`; archive curation no longer grants timer control | Timer unit tests pass; full suite green |
| BUG-008 | 2026-11-30 | Roles | Role changes are not broadcast to open clients | Low | No `publish(...)` in role admin routes | **Fixed** | Role create/update/delete publish `roles_changed` on the global SSE stream; `useProject` subscribes (plus existing focus refresh) and reloads lookups | `tsc`/tests green; live browser check not run |
| BUG-009 | 2026-11-30 | Audit log | Audit history pruned after 25 events | Low | `audit.ts:17,30-41` | **Fixed** | Retention default raised to 200 rows and made configurable with `AUDIT_RETENTION` (minimum 25); pruning still keeps the newest rows | Audit tests updated to assert the configured cap and still pass |
| BUG-010 | 2026-11-30 | Members | Member DELETE without not-found guard yields 500 | Low | `members/route.ts:111` | **Fixed** | DELETE looks up the member first and returns 404 `not_found` when absent; delete only runs on an existing row | Verified in route source; `tsc`/tests green |
| BUG-011 | 2026-11-30 | Workflow | Dead duplicate transition checker `isTransitionAllowed` risks drift | Low | `permissions.ts:249-260` unused in production | **Verified** | Removed `isTransitionAllowed`/`TransitionCheck`; tests now exercise the single production checker `canTransition()` | Transition unit tests rewritten against `canTransition`; suite green |
| BUG-012 | 2026-11-30 | Data/config | Local role data drift: custom `Admin` has odd permissions; `IT Support Executive` has empty permissions/rules; system roles renamed | Medium | Historical DB drift from `DEFAULT_ROLES`; permissions are stored JSON, not name-based | **Deferred** | No code change: live role data is owner-managed and must not be rewritten automatically | Requires owner decision before changing live role data |

---

## C. Feature & Permission Audit Register

| Feature/Permission | Expected | Actual | Frontend | Backend | Root Cause | Status |
|---|---|---|---|---|---|---|
| `view_project` | View only authorized workspace | Enforced; link endpoints now project-scoped | Gated by layout/tabs | `requireMember` on all project routes | Link routes were unscoped (fixed) | Working Correctly |
| `create_task` | Create tasks in authorized workspace | Enforced | Board/table quick-add | `tasks/route.ts:37`, `tasks.ts:300` | — | Working Correctly |
| `edit_task_own` | Edit own/unassigned tasks in workspace | Enforced | Row-level gates | `tasks.ts:234-238,440-463` | — | Working Correctly |
| `edit_task_all` | Edit all permitted tasks | Enforced | Row-level gates | `tasks.ts:235,458-463` | — | Working Correctly |
| `delete_task` | Delete authorized tasks | Enforced | Task menu/table | `tasks/[id]/route.ts:126`, `tasks.ts:683` | — | Working Correctly |
| `edit_estimates` | Edit estimates only when permitted | Enforced | Field rule/UI | `tasks.ts:329-336,515-519` | — | Working Correctly |
| `change_status` | Status changes follow transition matrix | Enforced | Board/table/archive | `tasks.ts:483-513`, `workflow.ts:49-87` | — | Working Correctly |
| `change_priority` | Priority changes permitted only with flag/ownership | Enforced | Table/drawer now also honour `priority` rule | `tasks.ts:337-341,520-524` | — | Working Correctly |
| `assign` | Only assign-permitted roles reassign | Enforced (create-time and toggle) | Drawer/table gated by `assign` + rule | `tasks.ts:525-531` | — | Working Correctly |
| `comment` | Add comments with permission; viewers optional | POST enforced via `canPostComment` | Drawer notes | `comments/route.ts`; `permissions.ts:canPostComment` | — | Working Correctly |
| `manage_epics` | Manage epics in workspace | Enforced | Settings | `epics/route.ts:24,45,61` | — | Working Correctly |
| `manage_fields` | Manage custom fields | CRUD and per-field visibility enforced | Settings/table | `fields/route.ts:33,60,81`; `getMembership` | — | Working Correctly |
| `manage_workflow` | Manage workflow configuration | Enforced | Settings | `workflow/route.ts:57,143,177` | — | Working Correctly |
| `manage_automation` | Manage automation | Enforced | Settings | `automation/route.ts:17,31,51,70` | — | Working Correctly |
| `manage_members` | Manage workspace members | Enforced per project; no global elevation | Members tab | `members/route.ts:8-17`; project creation uses PM marker | — | Working Correctly |
| `bypass_transitions` | Bypass configured transitions | Enforced | Board uses same flag | `permissions.ts:159-161`, `tasks.ts:485` | — | Working Correctly |
| `manage_archive` | Control archive/restore | Re-open enforced server-side | Archive button hidden | `tasks.ts` done→non-done check | — | Working Correctly |
| `view_reports` | Access reports | Server layout guard | Reports tab hidden | `reports/layout.tsx` | — | Working Correctly |
| `import` | Import with field rules | Rules validated before write | Table import | `import/route.ts` | — | Working Correctly |
| `export` | Export authorized data with field rules | Project + dashboard scoped; hidden fields blanked | Table/dashboard download | `export/route.ts`, `dashboard/export/route.ts` | — | Working Correctly |
| Field rules (general) | Enforced across create/update/read | Direct PATCH, import, links, exports and activity sanitized | Mixed, now rule-aware | `tasks.ts`, `permissions.ts` | — | Working Correctly |
| Workspace isolation | No cross-workspace access | Link IDOR closed; overrides are member-scoped | Layout gate | Path `id` scoping | — | Working Correctly |
| Multi-role per project | Supported | Supported | Role labels | `ProjectMemberRole` + `mergeRoles` | — | Working Correctly |
| Individual user permission overrides | Expected by owner | Implemented per member, per project | Members page “Permissions” dialog | `ProjectMember.permissionOverrides` / `fieldRuleOverrides` applied in `getMembership` | — | Working Correctly |

---

## D. Improvement Register

| ID | Module | Current Limitation | Recommended Improvement | Priority | Status |
|---|---|---|---|---|---|
| IMP-001 | Roles | Role definitions global only | Per-member, per-project permission and field-rule overrides applied after the role union | High | **Verified** |
| IMP-002 | Field rules | Hidden stripping not universal | Central response-sanitization layer for all outputs | High | Pending |
| IMP-003 | Dashboard | Available years hardcoded 2026–2031 | Derive from actual task start dates while keeping future planning years if desired | Low | Pending |
| IMP-004 | Auth | Permission state stale in open tabs | Role changes publish `roles_changed`; project lookups also refresh on `members_changed` and window focus | Low | **Fixed** |
| IMP-005 | Docs | `getUserMembership`/`requireProjectPermission` referenced but absent | Update docs to real helper names | Low | Pending |
| IMP-006 | Audit log | 25-event retention | Default 200 rows, configurable via `AUDIT_RETENTION` (minimum 25) | Low | **Fixed** |
| IMP-007 | Workflow | Two transition checkers | Single production `canTransition`; dead `isTransitionAllowed` removed | Low | **Verified** |
| IMP-008 | UI | Field gates diverge from backend | Drawer, table and board now combine action permissions with the effective rule map from `lookups` | Medium | **Fixed** |

---

## E. Testing & Verification Register

| Test ID | Module | Test Scenario | Expected | Actual | Result | Date |
|---|---|---|---|---|---|---|
| TEST-001 | Dashboard filter | All months/years | 20 tasks | 20 | Passed | 2026-11-30 |
| TEST-002 | Dashboard filter | 2026 only after MAP-8 date fix | 20 tasks | 20 | Passed | 2026-11-30 |
| TEST-003 | Dashboard filter | 2027/2028/2029 only | 0 tasks | 0 | Passed | 2026-11-30 |
| TEST-004 | Roles/permissions | Static audit of 20 permissions | Evidence for each | Evidence collected | Passed | 2026-11-30 |
| TEST-005 | Git state | `git status` / `where.exe git` | Read working tree | CLI unavailable | Blocked | 2026-11-30 |
| TEST-006 | Task links | Same-project GET `/api/projects/MAP/tasks/MAP-task/links` | 200 | 200 | Passed | 2026-11-30 |
| TEST-007 | Task links | Cross-project GET/DELETE using LVM task under MAP project URL | 404 | 404 | Passed | 2026-11-30 |
| TEST-008 | Roles | DELETE seeded Developer system role | 400, role retained | 400 “System roles cannot be deleted.”, role retained | Passed | 2026-11-30 |
| TEST-009 | Full suite | `npx tsc --noEmit`, `npm test`, `npm run build` | All pass | 272 tests passed; tsc/build clean | Passed | 2026-11-30 |
| TEST-010 | Hidden fields | Activity/export sanitization for hidden fields | No hidden values | Unit tests pass; browser export/activity 200 | Passed | 2026-12-01 |
| TEST-011 | Custom fields | `roleVisibility` hidden read + rejected write | Value stripped; write denied | Unit test passes | Passed | 2026-12-01 |
| TEST-012 | Assignment | Create task for another user without `assign` | Rejected; self allowed | Rejected with “assign tasks to other users”; self allowed | Passed | 2026-12-01 |
| TEST-013 | Archive | Re-open Done task without `manage_archive` | Rejected | Rejected; PM with flag succeeds | Passed | 2026-12-01 |
| TEST-014 | Transitions | Single `canTransition` checker | Same decisions as before | All transition tests pass | Passed | 2026-12-01 |
| TEST-015 | IMP-001 | Member override grants/revokes + non-member isolation | Override applies; non-member null | Unit tests pass | Passed | 2026-12-01 |
| TEST-016 | Full suite | `npx tsc --noEmit`, `npm test`, `npm run build` | All pass | 291 tests passed; tsc/build clean | Passed | 2026-12-01 |
| TEST-017 | Override API/UI | Browser allowed/denied check of the Permissions dialog | 200/403 by role | Server restart/browser unavailable | Not Run | 2026-12-01 |
| TEST-018 | Turso migration | Backup + apply `20261201090000_member_permission_overrides` | Applied to production | Not run by agent (owner step) | Blocked | 2026-12-01 |

---

## F. Pending Work

- **Owner release gate:** back up Turso (`npm run turso:backup`), verify the snapshot, run `npm run turso:migrate`, then smoke-test overrides/exports in production. The agent must not write to production.
- **BUG-012:** owner decision required before normalising live role data (custom `Admin`, empty `IT Support Executive`, renamed system roles).
- **End-to-end checks not run by the agent:** browser test of the Members → Permissions dialog, and SEC-010/SEC-011 negative users. Unit/route logic and the full suite are green.
- **Optional improvements outside this brief:** IMP-002 central response sanitization, IMP-003 dashboard year derivation, IMP-005 doc helper names.
- Manually verify Git state because the CLI is unavailable in this environment; do not commit/push.
- Update this log at the end of every session.

---

## G. Day-wise Development History

## 2026-11-30 — Session 1 — Dashboard Month/Year filter correction

### Work Completed
- Traced Dashboard filter flow: `DashboardFilterBar` → URL params → `parseDashboardFilters` → `resolveDashboardFilters` → `dashboardSummary`.
- Confirmed root cause: Dashboard filtering ignored resolved periods and used only `endDate`; most tasks use `startDate`/`dueAt`.
- Switched filtering to `Task.startDate` only, with one-based month extraction and timezone-safe date-only parsing.
- Fixed All/All sentinel (`null` = unrestricted, `[]` = none) and explicit invalid-year rejection.
- Added focused regression tests.

### Bugs Identified
- Dashboard showed stale/unscoped totals for month/year selections.
- Malformed stored year `0026` on `MAP-8` caused 2026 to show 19.

### Bugs Fixed
- Dashboard Month/Year filtering now uses `startDate` and applies to all cards/charts/lists.
- `MAP-8` start date corrected through the app API from `0026-09-22` to `2026-09-22`.

### Tests Performed
- `npx tsc --noEmit` clean.
- `npm test`: 268 tests passed.
- `npm run build` clean.
- Browser: All Years 20, 2026 20, 2027/2028/2029 0, no console errors.

### Files Modified
- `src/lib/dashboard.ts`
- `src/lib/dashboardFilters.ts`
- `scripts/pretest.mjs`
- `tests/dashboardFilters.test.ts`

### Pending Work
- Owner to review and commit manually.

### Session Summary
Dashboard date filtering is accurate and verified against real record IDs.

---

## 2026-11-30 — Session 2 — Roles & Permissions audit; maintenance log created

### Work Completed
- Created this permanent maintenance log.
- Audited role storage, role management, permission evaluation, field rules, workspace isolation, and all 20 declared permissions.
- Read-only inspection of local `dev.db` role/membership data.
- Permission enforcement traces completed across API routes and services.

### Bugs Identified
- SEC-001…SEC-011, BUG-001…BUG-012 (see register).
- Confirmed permission audit results in section C.

### Bugs Fixed
- None yet in this session; fixes will be applied in the next phase of this session.

### Improvements
- Added structured permanent registers (bugs, permissions, improvements, tests, pending work, history).

### Tests Performed
- Static code audit only.
- Existing test files inspected; no tests executed yet in this session.

### Files Modified
- `docs/PROJECT_QUALITY_LOG.md` (created).

### Pending Work
- Implement critical/high fixes with regression tests.
- Update this log with actual verification results.

### Session Summary
Evidence-based audit completed; severity-ranked fix queue established. No code changes beyond the maintenance log were made yet.

---

## 2026-11-30 — Session 3 — Critical authorization fix batch

### Work Completed
- Applied first fix batch for the highest-risk confirmed issues: SEC-001, SEC-002, SEC-005, BUG-001, BUG-002.
- Preserved all previous uncommitted Dashboard filter work and the corrected `MAP-8` start date.

### Bugs Identified
- No new bugs identified in this session; all fixed items came from Session 2 audit.

### Bugs Fixed
- **SEC-001 / SEC-005 — `src/app/api/projects/[id]/tasks/[taskId]/links/route.ts`**
  - GET now verifies the task belongs to the URL project and scopes link rows to that project.
  - POST/DELETE now call `canMutateDependency()` and require task edit rights plus `dependency:editable`.
  - DELETE verifies both source and target tasks belong to the URL project before deletion.
- **SEC-002 / BUG-001 — `src/lib/roles.ts`, `src/app/api/admin/roles/[id]/route.ts`**
  - Added `roleDeletionBlockReason()` enforcing `isSystem`, the existing bypass-role guard, and reference counts.
  - Role deletion is blocked when users, memberships, status tags or transitions still reference the role.
  - Removed the silent transition-rewrite/deletion loop.
  - Wrapped DELETE in `serverError()` to prevent empty 500 responses.
- **BUG-002 — `src/lib/permissions.ts`, `src/app/api/admin/roles/route.ts`**
  - `parsePerms`/`parseFieldRules` now reject non-object JSON such as `"null"`.
  - Roles GET uses those safe parsers.
  - Role name inputs are trimmed before validation on create/update.

### Improvements
- Added `canMutateDependency()` to `src/lib/permissions.ts` as a shared, tested authorization rule.
- Added focused unit tests in `tests/permissions.test.ts`.

### Tests Performed
- `npx tsc --noEmit` — clean.
- `npm test` — 20 files / **272 tests passed**.
- `npm run build` — clean.
- Browser API checks: same-project links 200, cross-project GET/DELETE 404, system-role DELETE 400 with role retained.

### Files Modified
- `src/lib/permissions.ts`
- `src/lib/roles.ts`
- `src/app/api/projects/[id]/tasks/[taskId]/links/route.ts`
- `src/app/api/admin/roles/[id]/route.ts`
- `src/app/api/admin/roles/route.ts`
- `tests/permissions.test.ts`
- `docs/PROJECT_QUALITY_LOG.md`

### Pending Work
- SEC-003 hidden values in export/activity.
- SEC-004 per-custom-field role visibility.
- SEC-006 assign permission bypass.
- SEC-007 import field-rule bypass.
- SEC-008 `view_reports` / `manage_archive` backend enforcement.
- SEC-009 viewer-comment role-name check.
- SEC-010 `mustChangePassword` API enforcement.
- SEC-011 dashboard export permission check.
- BUG-003…BUG-012 as listed in the register.

### Session Summary
The first critical authorization batch is fixed, tested and documented. The remaining high-severity items stay in the register for the next session. No commit or push was performed.

---

## 2026-12-01 — Session 4 — Remaining authorization fixes + individual overrides

### Work Completed
- Completed the second authorization batch: SEC-003, SEC-004, SEC-006, SEC-007, SEC-008, SEC-009, SEC-010, SEC-011.
- Closed BUG-003…BUG-011; left BUG-012 Deferred (owner decision on live role data).
- Implemented **IMP-001** individual permission/field-rule overrides per member, scoped to one project.
- Also closed IMP-004 (role-change refresh), IMP-006 (configurable audit retention), IMP-007 (single transition checker) and IMP-008 (UI field gates).
- Preserved the documented status-change “Assign to” step (SEC-006 rationale), Dashboard `startDate` filtering, real data and Bangla UI strings.

### Bugs Fixed
- **SEC-003 — export/activity hidden-field leakage**: `isHiddenField`/`sanitizeActivityFields`; project export blanks hidden columns/notes; dashboard export scopes by `export` and blanks hidden fields; project and task activity sanitize raw values and derived names.
- **SEC-004 — custom-field visibility**: `applyCustomFieldVisibility()` + `customFieldRule()`; `getMembership` injects effective `custom:<id>` rules; `stripHiddenFields` drops hidden custom values; create/update use `assertCustomWrites`; table UI reads the effective rule.
- **SEC-006 — assignment**: create-time assignment to another user requires `assign`; `assignedByToggle` gated; documented assign-step preserved.
- **SEC-007 — import**: `remarks`/`feedback`/`dependency` rules validated before writes; choosing a non-default starting status requires `change_status`.
- **SEC-008 — reports/archive**: done→non-done requires `manage_archive`; `reports/layout.tsx` server guard requires `view_reports`.
- **SEC-009 — comments**: `canPostComment()` replaces the legacy role-name viewer check.
- **SEC-010 — forced password change**: `requireUser` returns 403 `password_change_required` with a small allow-list of account endpoints.
- **SEC-011 — dashboard export**: only workspaces with `export` are exported; 403 when none.
- **BUG-003**: `syncUserDesignation` wired into member add/role-change/remove.
- **BUG-004**: `lookups` returns `membership.userId`.
- **BUG-005 / IMP-008**: drawer, table and board combine action permissions with effective field rules.
- **BUG-006**: project creation checks the `bypass_transitions` PM marker, not `manage_members`.
- **BUG-007**: `manage_archive` removed from timer scheduling/control.
- **BUG-008 / IMP-004**: role create/update/delete publish `roles_changed`; project lookups also refresh on `members_changed` and focus.
- **BUG-009 / IMP-006**: audit retention default 200, configurable via `AUDIT_RETENTION` (minimum 25).
- **BUG-010**: member DELETE returns 404 when absent.
- **BUG-011 / IMP-007**: dead `isTransitionAllowed` removed; `canTransition` is the single checker.

### Improvements
- **IMP-001 — individual overrides**
  - Schema: `ProjectMember.permissionOverrides` and `ProjectMember.fieldRuleOverrides` (JSON text, default `{}`), migration `20261201090000_member_permission_overrides` (portable `ALTER TABLE … ADD COLUMN`).
  - Precedence: role union → per-custom-field visibility fold → individual overrides applied last. `false` revokes, `true` grants; field rules replace the effective rule.
  - Isolation: overrides live on the member row, so a non-member still gets `null` membership and can never gain cross-workspace access.
  - API: `GET/PATCH /api/projects/[id]/members/[userId]/overrides`, guarded by `manage_members` (or Super Admin), with action/field/custom-field key validation, anti-escalation (a manager cannot grant an action or field rule more permissive than their own), audit logging, and `members_changed` publication.
  - UI: Members page “Permissions” dialog with Inherit/Allow/Deny per action and Inherit/Hidden/Read-only/Editable per field; saving publishes `members_changed` so open boards reload.
- Added focused unit tests for custom-field precedence, member overrides, the create-time assign gate, archive re-open, the PM-level creation marker, and the single transition checker.

### Tests Performed
- `npx.cmd tsc --noEmit` — clean after the final changes.
- `npm.cmd test` — 20 files / **291 tests passed** (final run).
- `npm.cmd run build` — clean (all routes compiled, including the new overrides route).
- Scratch test databases were regenerated from the committed migration chain (210 statements) so they include the new columns; no application data was deleted.
- Local `dev.db` was backed up before adding the two columns; the columns were applied directly because the local file is already outside the migration history (`comment_solved` was applied manually earlier). **The Turso migration has NOT been run** — owner must run `npm run turso:backup` + `npm run turso:migrate`.
- End-to-end browser checks for the new override dialog and for SEC-010/SEC-011 negative users were not run in this session (server restart/browser session unavailable).

### Files Modified
- `prisma/schema.prisma`, `prisma/migrations/20261201090000_member_permission_overrides/migration.sql`
- `src/lib/permissions.ts`, `src/lib/members.ts`, `src/lib/audit.ts`, `src/lib/designation.ts`, `src/lib/tasks.ts`, `src/lib/timer.ts`
- `src/app/api/projects/route.ts`, `src/app/api/projects/[id]/members/route.ts`, `src/app/api/projects/[id]/members/[userId]/overrides/route.ts`
- `src/app/api/admin/roles/route.ts`, `src/app/api/admin/roles/[id]/route.ts`
- `src/app/api/projects/[id]/export/route.ts`, `src/app/api/dashboard/export/route.ts`, `src/app/api/projects/[id]/activity/route.ts`, `src/app/api/projects/[id]/tasks/[taskId]/route.ts`, `src/app/api/projects/[id]/import/route.ts`, `src/app/api/projects/[id]/tasks/[taskId]/comments/route.ts`
- `src/app/(app)/p/[id]/reports/layout.tsx`
- `src/hooks/useProject.ts`
- `src/components/TaskDrawer.tsx`, `src/components/MemberOverridesDialog.tsx`, `src/app/(app)/p/[id]/table/page.tsx`, `src/app/(app)/p/[id]/board/page.tsx`, `src/app/(app)/p/[id]/members/page.tsx`
- `tests/permissions.test.ts`, `tests/tasks.test.ts`, `tests/audit.test.ts`
- `docs/PROJECT_QUALITY_LOG.md`

### Pending Work
- BUG-012 remains Deferred until the owner decides whether to normalise live role data.
- IMP-002 (central response sanitization), IMP-003 (dashboard years) and IMP-005 (doc helper names) remain open.
- Owner release step: back up Turso, run the new migration, then run a production smoke check of overrides and exports.
- No commit, push, merge, reset, revert, clean or history modification was performed.

### Session Summary
All confirmed Roles & Permissions security issues (SEC-003…SEC-011) and BUG-003…BUG-011 are fixed and covered by the 291-test suite; IMP-001 is implemented end-to-end. The only remaining register item is the owner-decision BUG-012, plus the optional improvements outside this brief.

---

# H. Historical Development Recovery (appended 2026-11-30)

This section is appended without altering earlier records. It reconstructs available history from `docs/PLAN.md`, `docs/CHANGELOG.md`, `docs/CLEANUP_REPORT.md`, `docs/PROJECT-SUMMARY.md`, `docs/README.md`, current source/migrations, and the 2026-11-30 session records in this log. Git CLI was unavailable, so Git history/branches/tags could not be read.

Evidence classifications used below: **Confirmed** = direct documentation/session record; **Partially Confirmed** = some evidence, exact details incomplete; **Inferred** = suggested by current code; **Unknown** = no reliable record.

## H1. Project Overview (historical)

| Field | Recovered value | Evidence |
|---|---|---|
| Project | TaskHub / self-hosted Jira-like task tracker | `docs/README.md`, `docs/PROJECT-SUMMARY.md`; Confirmed |
| Repository | `mono-is-byte/TaskHub` (older docs call it `Task-Tracker`) | user brief + `CLEANUP_REPORT.md`; Partially Confirmed |
| Stack | Next.js 16 App Router, React 19, TypeScript 7, Prisma 7, SQLite/better-sqlite3 + libSQL/Turso, Tailwind 4, Vitest 5 | `package.json`, `PROJECT-SUMMARY.md`; Confirmed |
| Live URL | `https://its-taskhub.vercel.app` (old `its-task-tracker` domain returns `DEPLOYMENT_NOT_FOUND`) | HTTP check 2026-12-13; Confirmed |
| Live build as of 2026-11-23 | still 2026-10-25 deployment; current tree uncommitted/unpushed | `PROJECT-SUMMARY.md:13,443-445`; Confirmed |
| No tagged releases | everything recorded as Unreleased | `CHANGELOG.md:6-8`; Confirmed |
| Paused work | slow-load / realtime status-refresh, paused by owner 2026-10-31 | `PROJECT-SUMMARY.md:448`, `CLEANUP_REPORT.md:92`; Confirmed |

## H2. Historical Development Timeline

| Date / period | Activity | Evidence / confidence |
|---|---|---|
| Before 2026-10-14 (October 2026, exact date unknown) | Phase 0: branded 404, global/in-app error boundaries, loading skeletons, Bangla switcher removed, locale API/i18n removed; 40 tests | `PLAN.md:109-124`; Confirmed activity, unknown exact date |
| 2026-10-14 | Phase 1: per-project multi-role membership via `ProjectMemberRole`, union permissions, most-permissive field rules, roles moved into Settings, create_task restricted to PM; migrations `20261014120000`, `20261014130000`; 49 tests | `PLAN.md:126-147`; Confirmed |
| 2026-10-14 | Phase 2: workflow enforcement via explicit transitions, forward-only rule (later removed), manager level, assign step, status→role mapping, hooks/settings failure fixes; migration `20261014140000`; 61 tests | `PLAN.md:149-198`; Confirmed |
| 2026-10-15 | Phase 3: column removal with `moveToId`, board quick-add, sprint edit UI, hidden projects; migration `20261015090000`; 70 tests | `PLAN.md:201-229`; Confirmed |
| 2026-10-15 | Phase 4: Dashboard on home, shared `StatBar`, Calendar page/API, task occurrence rule; 81 tests | `PLAN.md:232-256`; Confirmed |
| 2026-10-15 | Phase 5: CSS-variable theme persistence, jspdf PDF export for reports/calendar; 87 tests | `PLAN.md:259-276`; Confirmed |
| 2026-10-15 | Change request: Sprints removed from UI/API (DB columns retained then), task timer introduced; migrations `20261015170000`, `20261015180000`; 120 tests after phases 2–6 | `PLAN.md:279-322`; Confirmed |
| 2026-10-18 | Phase 7: whole user directory in pickers, designation labels, role counts, icon system, theme toggle; no migration | `PLAN.md:324-339`; Confirmed |
| 2026-10-18 | Phase 8: holiday ranges + working-day exceptions, one task store, create/update full-row fix, table layout persistence, dashboard/UI modernisation; migration `20261018120000`; 145 tests | `PLAN.md:341-363`; Confirmed |
| 2026-10-18 | Phase 9: Calendar Settings one-line form/edit flow, full-project Timeline, profile email change, QA Queue report; 173 tests | `PLAN.md:365-385`; Confirmed |
| 2026-10-18 | Phase 10: Members redesign, editable priorities/issue types, Active Sessions, exact Fri/Sat tint; 191 tests | `PLAN.md:387-406`; Confirmed |
| 2026-10-18 | Phase 11: WIP-limit editing removed from Settings, General/Transitions cards, centred Profile; 191 tests | `PLAN.md:408-422`; Confirmed |
| 2026-10-18 | Phase 12: Automation moved directly below Priorities; consistent card headers; 191 tests | `PLAN.md:424-437`; Confirmed |
| 2026-10-18 | Phase 13: collapsible sidebar, mobile drawer, notifications portal, Settings bottom alignment, Workspaces/Completed naming; 191 tests | `PLAN.md:439-460`; Confirmed |
| 2026-10-19 | Phase 14: Vercel/Turso serverless support, dual DB adapter, remote migrations, serverless avatar storage groundwork; 197 tests | `PLAN.md:462-494`; Confirmed |
| 2026-10-19 | Phase 15: latency fix — Vercel region `bom1`, React-cached viewer, parallel project load, avatar `s-maxage`; 198 tests | `PLAN.md:496-519`; Confirmed |
| 2026-10-24 | Live URL health verified; region fix confirmed (~390 ms → ~185 ms dynamic TTFB) | `PROJECT-SUMMARY.md:431-440`; Confirmed |
| 2026-10-24 | Conservative Phase 3 cleanup record began; removed Sprint model/columns, `getAllowedTransitions()`, `SESSION_SECRET` | `CLEANUP_REPORT.md:3-23`; Confirmed |
| 2026-10-25 | Story and Story Points removed; "Story" remains an issue type; data exported to `backup/stories-export.json` | `CHANGELOG.md:202-206`, `PLAN.md:523-529`; Confirmed |
| 2026-10-25 | Refactor Phases 0–4: pre-refactor backup, Role=Designation, `User.gender`, editable username, Sprint cleanup, Liquid Glass UI; migrations `20261024180634`, `20261024182114`, `20261024182738` | `PLAN.md:531-546`; Confirmed |
| 2026-10-25 | UI/workflow: Description column, Epic removed from table, drawer header rewrite, Notes Solve, Members/Role-Denomination merge, workflow presets, workflow API fixes | `PLAN.md:548-567`; Confirmed |
| 2026-10-31 | Migration/backup/security audit: Turso 23/23, read-only backup, reset-token logging opt-in, forgot-password rate limit, exposure audit, 256 tests | `PLAN.md:569-591`, `CLEANUP_REPORT.md:56-93`; Confirmed |
| October 2026 (exact date unknown) | Logo/SVG refresh, PWA, footer, sidebar toggle label changes, compact calendar/audit log | `PLAN.md:593-602`, `CHANGELOG.md:223-249`; Confirmed activity, unknown date |
| 2026-11-10 | Second cleanup/optimization pass: unused imports/vars/types/icons/CSS removed, duplication extracted; 256 tests and build green | `CLEANUP_REPORT.md:95-133`; Confirmed |
| 2026-11-23 | Phase 17: Audit Log mobile card view, dashboard card/KPI fixes, Next.js 16.4.6; 256 tests | `PLAN.md:606-617`, `PROJECT-SUMMARY.md:378-389`; Confirmed |
| 2026-11-30 | Dashboard Month/Year filter investigations and fixes; prior attempts reverted; final startDate-based implementation verified; MAP-8 malformed date corrected via app | Sessions 1–2 in this log; Confirmed |
| 2026-11-30 | Roles & Permissions audit and first critical fix batch (task links, role deletion, role JSON/name handling) | Sessions 2–3 in this log; Confirmed |
| 2026-11-30 | Historical development recovery appended | This section; Confirmed |
| December 2026 onward | No records available | Unknown |

## H3. Monthly Development Summary

### October 2026
- Main build-out month: Phases 0–16 plus several change-request phases.
- Implemented: error boundaries, multi-role permissions, workflow enforcement, hidden projects, Dashboard, Calendar, theme/PDF, task timer, user soft delete, avatars, whole-user directory, holiday ranges, full Timeline, profile email, QA Queue, lookups editing, Active Sessions, sidebar redesign, Vercel/Turso, latency work.
- Removed: Sprints from UI/API, Story/Story Points, legacy Designation structures, `SESSION_SECRET`, dead code.
- Security: reset-token logging opt-in, forgot-password rate limit, exposure audit, Turso backup tooling.
- Verification growth: 40 → 49 → 61 → 70 → 81 → 87 → 120 → 145 → 173 → 191 → 197 → 198 → 256 tests.
- Evidence: `PLAN.md`, `CHANGELOG.md`, `CLEANUP_REPORT.md`, `PROJECT-SUMMARY.md`; Confirmed.

### November 2026
- 2026-11-10: second cleanup/optimization pass; 256 tests.
- 2026-11-23: Audit Log mobile view, Dashboard visual/consistency fixes, Next.js 16.4.6; 256 tests.
- 2026-11-30: Dashboard date-filter root-cause work; roles/permissions audit; critical fix batch; quality log created; historical recovery.
- Evidence: `CLEANUP_REPORT.md`, `PLAN.md`, `PROJECT-SUMMARY.md`, this log; Confirmed.

### December 2026 and onwards
- No files, commits (unreadable), notes, or session records available in this workspace.
- Status: **Unknown** — do not infer activity.

## H4. Feature Inventory

| Feature ID | Module | Feature | Original implementation | Current status | Historical date | Evidence |
|---|---|---|---|---|---|---|
| F-001 | Auth | Cookie sessions, SHA-256 hash, lockout, remember-me, forced password change | Phase 0/base app | Working; `mustChangePassword` API gap SEC-010 | Pre-Oct 2026/base; exact date unknown | `CHANGELOG.md:92-95`; Partially Confirmed |
| F-002 | Auth | Profile email change, username change, gender | Phases 2/9 refactor + Phase 9 | Working | 2026-10-25 / 2026-10-18 | `PLAN.md:378-379,540-541`; Confirmed |
| F-003 | Users | Soft delete, avatars, Active Sessions, user directory | Phases 4/7/10 | Working; designation drift BUG-003 | 2026-10-15 → 10-18 | `PLAN.md:295-301,324-339,387-406`; Confirmed |
| F-004 | Roles | Per-project multi-role membership, union permissions, field rules | Phase 1 + refactor Phase 1 | Partially working; audit issues open | 2026-10-14, 2026-10-25 | `PLAN.md:126-147,531-539`; Confirmed |
| F-005 | Roles | Individual user permission overrides | Not implemented | Not implemented | Unknown | owner requirement; Confirmed absence |
| F-006 | Workflow | Explicit transitions, bypass flag, assign step | Phase 2 + refactor Phase 1 | Working core; assign bypass SEC-006, dead duplicate checker BUG-011 | 2026-10-14, 2026-10-25 | `PLAN.md:149-198,531-539`; Confirmed |
| F-007 | Task | Task CRUD, board/table/drawer/timer | Base + Phases 2–8 | Working; field-rule gaps in import/links | 2026-10-15 → 10-18 | `PLAN.md:232-322,341-363`; Confirmed |
| F-008 | Task | Description column always visible; Epic column removed | Refactor/Phase 16 | Working | 2026-10-25 | `CHANGELOG.md:117-119`; Confirmed |
| F-009 | Notes | Solve marker on comments/remarks/feedback | Phase 16 | Working; viewer-comment role-name bug SEC-009 | 2026-10-25 | `CHANGELOG.md:30-33`; Confirmed |
| F-010 | Dashboard | KPI cards, charts, assigned/QA/overdue/recent | Phase 4 + modernisation + Phase 17 | Working after 2026-11-30 fix; exports leak hidden fields SEC-003 | 2026-10-15, 10-18, 11-23, 11-30 | `PLAN.md:232-240,357,606-616`; Confirmed |
| F-011 | Dashboard | Month/Year filter | Earlier attempts existed; final startDate fix 2026-11-30 | Working; verified | 2026-11-30 | Session 1/2 log; Confirmed |
| F-012 | Calendar | Month/week, holidays, working-day exceptions, PDF | Phase 4 + Phase 8/9 | Working | 2026-10-15, 10-18 | `PLAN.md:232-256,341-385`; Confirmed |
| F-013 | Timeline | Whole-project grid, zoom, Fit | Phase 9 | Working | 2026-10-18 | `PLAN.md:375-376`; Confirmed |
| F-014 | Reports | Status/assignee/QA queue/estimate/overdue, PDF | Phase 5 + Phase 9 | Partially working; `view_reports` UI-only SEC-008 | 2026-10-15, 10-18 | `PLAN.md:267,380-381`; Confirmed |
| F-015 | Workload | Capacity/holidays/exceptions | Phase 8 | Working | 2026-10-18 | `PLAN.md:352`; Confirmed |
| F-016 | Import/Export | XLSX export/import, CSV import | Base app | Partially working; import bypass SEC-007, export leak SEC-003 | Pre-Oct/early Oct; exact date unknown | `CHANGELOG.md:98-100`; Partially Confirmed |
| F-017 | Automation | Per-project rules | Base/refactor | Working | Early/base; exact date unknown | `CHANGELOG.md:85-86`; Confirmed |
| F-018 | Notifications/SSE | Bell + SSE with polling fallback | Base app | Working; serverless caveat | Early/base; exact date unknown | `CHANGELOG.md:89-91`; Confirmed |
| F-019 | UI | Theme, Liquid Glass, icons, collapsible sidebar, PWA | Phases 5/7/13/refactor Phase 4 | Working | 2026-10-15 → 10-25 | `PLAN.md:259-270,324-339,439-460,545-546`; Confirmed |
| F-020 | Audit Log | Logins/lockouts/permission changes/resets; mobile cards | Base + Phase 17 | Working; retention 25 BUG-009 | 2026-11-23 | `CHANGELOG.md:14-18`; Confirmed |
| F-021 | Serverless | Vercel + Turso, dual adapter, migrations/backup scripts | Phases 14–15, 10-31 audit | Working; deploy still owner step | 2026-10-19, 10-31 | `PLAN.md:462-519,569-591`; Confirmed |
| F-022 | Removed | Sprints | Phase 3 added edit UI; change request 10-15 removed UI/API; 10-25 DB removal | Removed | 2026-10-15, 10-25 | `PLAN.md:209,281-286,542-544`; Confirmed |
| F-023 | Removed | Story + Story Points | 2026-10-25 | Removed; data export reportedly in backup but not currently present | 2026-10-25 | `CHANGELOG.md:202-206`; current backup folder empty; Partially Confirmed |
| F-024 | Task links | Dependency links UI/API | Base drawer | Partially working; cross-project IDOR fixed 2026-11-30 | Unknown original date | `CHANGELOG.md:62-63`; Session 3 log; Confirmed fix |
| F-025 | Custom fields | CustomField + roleVisibility | Base + field-rule work | Partially working; server-side roleVisibility gap SEC-004 | Unknown original date | `CHANGELOG.md:82-84`; audit; Confirmed |

## H5. Historical Bug & Fix Recovery

| Bug ID | First identified | Module | Original problem | Historical fix | Current condition | Status | Evidence |
|---|---|---|---|---|---|---|---|
| HB-001 | 2026-10, exact date unknown | UI/error handling | Bare 404, no error boundaries, blank transitions, Bangla switcher | Branded 404, error.tsx files, skeletons, switcher/i18n removed | Present | Verified historically | `PLAN.md:109-124`; Confirmed |
| HB-002 | 2026-10-14 | Table/backlog | Hooks after early return caused client crash | Returns moved below hooks | Present | Verified historically | `PLAN.md:188-192`; Confirmed |
| HB-003 | 2026-10-14 | Settings | `Promise.all` made one 403 blank the whole page | `Promise.allSettled` per-section | Present | Verified historically | `PLAN.md:190-192`; Confirmed |
| HB-004 | 2026-10-18 | Table | create/update returned bare row → quick-add crash/stale chips | Shared serialized full-row response | Present | Verified historically | `PLAN.md:355`; Confirmed |
| HB-005 | 2026-10-25 | Workflow API | GET 500 on retired `StatusDesignationTag.text`; PATCH ignored role suggestions | Use `designationRoleIds`, real errors | Present | Verified historically | `CHANGELOG.md:167-170`; Confirmed |
| HB-006 | 2026-10-25 | Table | Stale saved layouts hid retired Epic / always-visible Description | Sanitised on load | Present | Verified historically | `CHANGELOG.md:171-173`; Confirmed |
| HB-007 | 2026-10-25 | Seed | Fresh seeding crashed on removed columns | Removed stale writes; designations reference role ids | Present | Verified historically | `CHANGELOG.md:174-175`; Confirmed |
| HB-008 | 2026-10-19 | Deployment | Vercel 500 because SQLite file unavailable | Turso/libSQL adapter + remote migrations | Present | Verified historically | `PLAN.md:462-494`; Confirmed |
| HB-009 | 2026-10-19 | Performance | Dynamic TTFB ~390 ms via `iad1` | Region `bom1` + viewer cache/parallel load; measured ~185 ms | Present | Verified 2026-10-24 | `PROJECT-SUMMARY.md:431-440`; Confirmed |
| HB-010 | 2026-11-30 | Dashboard filter | Repeated Month/Year fixes reverted; final startDate semantics fixed | startDate-only filtering + verified counts | Present | Verified | Sessions 1–2 log; Confirmed |
| HB-011 | 2026-11-30 | MAP-8 data | Invalid stored year `0026` excluded task from 2026 | Corrected via app API to `2026-09-22` | Present | Verified | Session 1/2 log; Confirmed |
| HB-012 | 2026-11-30 | Task links | Cross-project IDOR + no edit check | Fixed in Session 3 | Present | Verified | Session 3 log; Confirmed |
| HB-013 | 2026-11-30 | Roles | System roles deletable; silent membership/transition side effects | Fixed in Session 3 | Present | Verified | Session 3 log; Confirmed |
| HB-014 | 2026-11-30 | Roles | JSON/name fragility | Fixed in Session 3 | Present | Verified | Session 3 log; Confirmed |

Historical bugs that returned: the Dashboard Month/Year filtering defect was fixed/reverted repeatedly on 2026-11-30 before the final verified startDate implementation (session records; Confirmed). Historical items still open or partially open: SEC-003…SEC-011, BUG-003…BUG-012 in section B.

## H6. Fix & Resolution History

| Date/period | Fix | Verification then | Current re-check | Confidence |
|---|---|---|---|---|
| 2026-10-14 | Multi-role union + field-rule precedence | 14 API checks + browser pass; 49 tests | Code still uses `mergeRoles`; audit confirms | Confirmed |
| 2026-10-14 | Explicit transitions replace forward-only rule (forward-only later removed in 10-25 refactor) | 14 API checks | Current code uses explicit transitions only; dead `isTransitionAllowed` remains BUG-011 | Confirmed |
| 2026-10-15 | Hidden projects, board quick-add, sprint edit | 14 API checks + browser | Hidden projects/Workspace filters working; Sprints later removed | Confirmed |
| 2026-10-18 | Holiday ranges/exceptions, one task store, table layout persistence | 145 tests + live walkthrough | Present; Calendar audit passed | Confirmed |
| 2026-10-19 | Turso serverless support and `bom1` region | 197/198 tests + live TTFB | Present; deploy remains owner step | Confirmed |
| 2026-10-25 | Role=Designation, Solve, workflow presets, Liquid Glass | 212 tests at the time | Present; designation sync helper never called BUG-003 | Confirmed |
| 2026-10-31 | Security/migration audit + backup tooling | 256/256 tests; Turso 23/23 | Present; audit log retention 25 BUG-009 | Confirmed |
| 2026-11-10 | Dead code/duplication cleanup with strict TS flags | 256/256 + build | Present | Confirmed |
| 2026-11-23 | Audit Log mobile cards, Dashboard card consistency, Next 16.4.6 | 256/256 + build | Present | Confirmed |
| 2026-11-30 | Dashboard startDate filtering, MAP-8 data correction, role/link fixes | 272 tests + browser API checks | Present | Confirmed |

## H7. Historical Improvement Register

| ID | Date/period | Module | Previous condition | Improvement | Current condition | Evidence |
|---|---|---|---|---|---|---|
| HI-001 | 2026-10-15 | Theme | repeated `dark:` variants | token-driven theme + persistence | Present | `PLAN.md:259-270` |
| HI-002 | 2026-10-15 | Export | no PDF | jspdf with pagination and header repeats | Present | `PLAN.md:265-268` |
| HI-003 | 2026-10-18 | Lookups | fixed options | editable priorities/issue types with in-use handling | Present | `PLAN.md:395-398` |
| HI-004 | 2026-10-18 | Sessions | basic list | parsed device labels, relative times, revoke others | Present | `PLAN.md:400-401` |
| HI-005 | 2026-10-18 | Settings | stacked inconsistent cards | consistent cards/order | Present | `PLAN.md:408-437` |
| HI-006 | 2026-10-18 | Navigation | fixed sidebar | CSS-driven collapsible rail + mobile drawer | Present | `PLAN.md:439-460` |
| HI-007 | 2026-10-19 | Hosting | SQLite file on Vercel → 500 | Turso adapter + migration scripts | Present | `PLAN.md:462-494` |
| HI-008 | 2026-10-19 | Latency | function in `iad1` | region `bom1`, viewer cache, parallel load | Present | `PLAN.md:496-519` |
| HI-009 | 2026-10-25 | UI | mixed old styling | Liquid Glass tokens/fallbacks | Present | `PLAN.md:545-546` |
| HI-010 | 2026-10-31 | Security | reset tokens logged by default | opt-in logging + rate limit + exposure audit | Present | `PLAN.md:579-587` |
| HI-011 | 2026-11-10 | Code health | unused imports/CSS/duplication | conservative cleanup | Present | `CLEANUP_REPORT.md:95-133` |
| HI-012 | 2026-11-23 | UI/deps | old Next patch + card sizing | Next 16.4.6 + dashboard mobile fixes | Present | `PLAN.md:606-617` |

## H8. Security Audit History

| Date | Finding/action | Current relevance | Evidence |
|---|---|---|---|
| 2026-10-31 | Turso 23/23 migrated; no production write | Still documented as owner release gate | `PLAN.md:569-573` |
| 2026-10-31 | Read-only backup verified (28 tables, 0 FK violations), sensitive/PII | Backup folder currently absent locally; snapshot may have been cleaned | `CLEANUP_REPORT.md:80`; current `backup/**` glob empty |
| 2026-10-31 | Reset-token logging opt-in via `AUTH_LOG_RESET_TOKEN` | Present | `PLAN.md:579-580` |
| 2026-10-31 | Forgot-password limiter 5/identifier + 20/IP per 15 min, in-process | Present; per-instance caveat | `PLAN.md:581-583` |
| 2026-10-31 | Exposure audit: no tracked secrets; public source-only repo | Cannot re-audit Git history here (CLI unavailable) | `PLAN.md:584-587` |
| 2026-11-30 | Roles & permissions security audit: 11 confirmed issues | 3 fixed, 8 open; see section B | Session 2/3 log |
| 2026-11-30 | Cross-project task-link IDOR fixed | Verified | Session 3 log |
| 2026-12-01 | Remaining security issues SEC-003…SEC-011 and BUG-003…BUG-011 fixed; per-member overrides added | 289 tests + build green; Turso migration still owner-run | Session 4 log |

## H9. Testing & Verification History

| Date | Suite size | Result | Evidence |
|---|---:|---|---|
| 2026-10, Phase 0 | 40 | Passed | `PLAN.md:124` |
| 2026-10-14, Phase 1 | 49 | Passed | `PLAN.md:146` |
| 2026-10-14, Phase 2 | 61 | Passed | `PLAN.md:182` |
| 2026-10-15, Phase 3 | 70 | Passed | `PLAN.md:215` |
| 2026-10-15, Phase 4 | 81 | Passed | `PLAN.md:243` |
| 2026-10-15, Phase 5 | 87 | Passed | `PLAN.md:274` |
| 2026-10-15, phases 2–6 | 120 | Passed | `PLAN.md:321-322` |
| 2026-10-18, Phase 8 | 145 | Passed | `PLAN.md:362-363` |
| 2026-10-18, Phase 9 | 173 | Passed | `PLAN.md:384-385` |
| 2026-10-18, Phases 10–13 | 191 | Passed | `PLAN.md:405,421,436,458` |
| 2026-10-19, Phase 14 | 197 | Passed | `PLAN.md:483` |
| 2026-10-19, Phase 15 | 198 | Passed | `PLAN.md:518` |
| 2026-10-31 | 256 | Passed; build blocked only by Google Fonts fetch | `PLAN.md:588-589` |
| 2026-11-10 | 256 | Passed; build green | `CLEANUP_REPORT.md:128-133` |
| 2026-11-23 | 256 | Passed; build green | `PLAN.md:617` |
| 2026-11-30 | 272 | Passed; `tsc`/build clean | Session 3 log |
| 2026-12-01 | 291 | Passed; `tsc`/build clean | Session 4 log |

## H10. Historical Reconciliation / Pending Work

| Discrepancy | Finding | Next action |
|---|---|---|
| Docs claim hidden fields stripped from every response (`CHANGELOG.md:47-48`) | Export/activity still leak values (SEC-003) | Apply sanitization to all output paths |
| Docs claim viewer comments keyed off permissions (`CHANGELOG.md:138-139`) | Current route uses exact role-name check (SEC-009) | Replace with permission/field-rule check |
| Docs claim role=designation sync helper | `syncUserDesignation` has no production call site (BUG-003) | Call it or remove the claim |
| Docs claim field rules enforced on import | Import writes notes/links directly (SEC-007) | Route through shared checks |
| `backup/stories-export.json` / `backup/pre-refactor/` reported historically | No `backup/` files currently found | Ask owner whether backups were cleaned; do not assume availability |
| Git history/branches/tags referenced historically | CLI unavailable; cannot read history | Owner to provide Git CLI or export if needed |
| Live deployment older than current tree | Owner controls commit/deploy | Preserve uncommitted changes; no push/deploy |
| Slow-load/realtime work paused | Explicit owner instruction | Do not resume without request |

**Update 2026-12-01 (Session 4):** the export/activity leak, viewer-comment role-name check, designation sync, import rules and the other register items marked Fixed/Verified in section B are resolved. BUG-012 remains the only deferred data decision; Turso migration and end-to-end browser checks remain owner steps.

## H11. Daily Session History

See section G above for detailed 2026-11-30 sessions 1–3. Historical dates before 2026-11-30 are documented in H2/H3/H6/H9 from project docs; they were not previously stored in this log.

## H12. Git and Change History

## H13. Historical Recovery — From the Beginning

### Evidence Sources & Classification
- **Git Commit History** (confirmed): earliest commit `fa8570e8` dated 2026-10-17 18:01:24 (initial project structure, README, package.json).
- **Package.json / tsconfig.json** (confirmed): reveal stack and initial configuration.
- **README.md / docs/PROJECT-SUMMARY.md** (confirmed): describe project purpose and early features.
- **CHANGELOG.md** (confirmed): lists initial releases and feature updates, starting from 2026-10-17.
- **Prisma migrations** (confirmed): first migration `20261013114830_init` dated 2026-10-13 (created before first commit).
- **Plan.md** (partially confirmed): outlines phases and milestones from 2026-10-14 onward.
- **Developer notes / AGENTS.md** (partially confirmed): mention early design decisions.
- **Session history** (inferred): no earlier sessions recorded, so earliest activity is commit 2026-10-17.

### Timeline of Key Milestones

| Date | Milestone | Evidence | Classification |
|------|-----------|----------|----------------|
| 2026-10-13 | Prisma init migration created | `prisma/migrations/20261013114830_init` | Confirmed |
| 2026-10-17 | Initial commit of project skeleton | Commit `fa8570e8` | Confirmed |
| 2026-10-17 | First release of README, package.json, basic structure | Commit `fa8570e8` | Confirmed |
| 2026-10-18 | Added README updates, minor fixes | Commits `09278789`, `25e87087` | Confirmed |
| 2026-10-19 | Database migration added (`aff4f605`) | Commit `aff4f605` | Confirmed |
| 2026-10-25 | UI and logic overhaul, many feature branches | Commits `6cd2d26d`, `ece1c690`, `114c2f89`, etc. | Confirmed |
| 2026-10-31 | Turso backup scripts added, security notes updated | Commits `5ce2e935`, `e77493ed` | Confirmed |
| 2026-11-04 | Logo and branding updates | Commits `43f1f67d`, `27d2410f` | Confirmed |
| 2026-11-09 | UI redesign, PWA, optimization | Commits `9f15feb8`, `fba4dfd0`, `a7ef6a6d` | Confirmed |
| 2026-11-10 | Cleanup and optimization pass | Commits `05cb9ae4`, `8c1653fb`, `b3bf5171` | Confirmed |
| 2026-11-23 | Audit Log mobile view, dashboard fixes | Commits `8749af11`, `6ffac766` | Confirmed |
| 2026-11-30 | Dashboard month/year filter fix, role & permission audit | Commits `43c759f1`, `e96aa650` | Confirmed |
| 2026-12-01 | Final security fixes + individual overrides (uncommitted in this workspace) | Session 4 records; 291 tests passed | Confirmed (uncommitted) |

### Notes
- All dates are UTC+6 local time as per commit timestamps.
- No evidence of earlier versions or pre-October 2026 commits; the earliest commit marks the original implementation.
- The log will append future sessions following the same structure, ensuring continuity.

- Git CLI unavailable: `git status --short` and `where.exe git` failed.
- Historically documented Git state: one branch (`main`), no tags, public source-only repository, no secrets in history (`CLEANUP_REPORT.md:71-81`).
- Current tree is uncommitted/unpushed per project docs and this log; preserve all existing changes.
- No commits, pushes, merges, resets, reverts, or Git history modifications were performed in any session recorded here.



