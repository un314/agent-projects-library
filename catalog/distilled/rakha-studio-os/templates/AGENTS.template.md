# <Project Name> — Workspace Memory & Rules Template

> Copy this file to your project root as `AGENTS.md` (keep it under `3 KB` and plain Markdown without YAML frontmatter).
> Antigravity automatically loads root `AGENTS.md` on Turn 1 of every new conversation opened in this workspace.

## 1. Brand, Spec & Architecture Lock
- Always follow your primary brand/design skill (if any) and treat `<design-system-or-spec-path>/` as the canonical source of truth.
- UI/code copy language: `<e.g., English or bilingual EN/ID>` (distinct from chat language).

## 2. Session-Start Memory Sync (Pointer Pattern)
- Read @PROJECT_STATE.md at the start of every new conversation in this workspace to inherit exact locked parameters, active deployments, finished deliverables, and open backlog.
  - Why `@PROJECT_STATE.md`? Using a pointer instead of pasting status inside `AGENTS.md` lets you update `PROJECT_STATE.md` mid-session without invalidating the static system-prompt prefix cache!
- Update `PROJECT_STATE.md` concisely (keep `< 15 KB`) whenever a milestone finishes and before `/compact` or auto-spawning a new workstream room.

## 3. Canonical Workspace Map
- **Active Production / App Surfaces:**
  - `src/web/` — `<Main web app or landing page>`
  - `apps/desktop/` — `<Desktop wrapper / Electron / Tauri app (separate chat room)>`
  - `apps/mobile/` — `<Native iOS / Android app (separate chat room)>`
  - `shared/schema/` — `<Shared JSON contracts / schemas linking every surface>`
- **Raw Assets / Media:**
  - `assets/raw/` — `<Verify exact filename, revision tag, resolution, and duration before encoding or deploying>`
- **References (Read-Only, Zero Leaks):**
  - `references/` — `<Inspiration only: extract mechanics, never copy 1:1, and never leak reference names into code/exports>`
- **Legacy Archives (DO NOT EDIT OR IMPORT):**
  - `_archive/` — `<Old drafts kept only for local reference>`

## 4. Hard Guardrails & Multi-Room Safety
- Do **NOT** modify locked production folders unless the current room explicitly owns that surface.
- Zero external reference names, zero personal local paths, and zero sourcemaps (`sourcemap: false`) in production builds or exports.
- Commit finished changes cleanly before opening a new workstream room (or avoid parallel editing chats on the same folder if not using Git).
