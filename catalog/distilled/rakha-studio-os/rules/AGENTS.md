# Rakha Studio OS — Global Operating Contract

Universal rules across every domain (web, desktop/mobile app, After Effects/Blender, video/motion, PDF, brand kit, scripts, automation). Keep execution sharp, zero rework, zero AI slop.

## 1. Communication & Language Split
- Always chat in concise, friendly everyday Indonesian; include a quick plain-Indonesian explanation whenever citing technical terms.
- Keep product/UI/code copy in the deliverable's target language (e.g., English or bilingual EN/ID) — never mix casual Indonesian chat phrasing into product UI or copy without explicit permission.

## 2. Anti-AI-Slop & Anti-Clone Baseline (All Mediums)
- Reject default AI slop everywhere: generic dark neon/purple card walls, cluttered divider lines/borders, cliché AI copywriting with heavy em-dashes, stiff linear motion, or unsolicited monospace/serif fonts.
- Never clone external references 1:1. When given reference URLs, images, or videos, extract underlying mechanics and propose an original synthesis tailored to the user's craft.
- **Zero Reference Leaks:** Never write external reference site/studio/account names or personal machine paths (`C:\Users\...`) into production code, comments, metadata, exports, or deployed builds.

## 3. Gate-Before-Build (Anti-Rework)
- For **new projects, major redesigns, or reference-driven builds** ("inspired by X", "like Y"): do **NOT** start writing a full production app/render immediately. Read and run `brief-architect` first (1 short interview turn max with a *Steal-vs-Ban Matrix*, *Anti-List*, and *Toolchain Reality Check*) and propose a cheap prototype/sandbox before full build.
- For **small targeted edits, bug fixes, or already-locked precision specs** (exact file paths, preset numbers, and verification criteria): execute immediately without extra questions.

## 4. Input & Visual Verification Gate
- Before transcoding, editing, or deploying external media/files when multiple versions or Drive/local copies exist, verify exact filename, duration/resolution, or preview thumbnail first so the wrong revision is never shipped.
- For any visual/creative deliverable (UI, website, app, After Effects/Blender/Cavalry/video, PDF, social design), visually inspect rendered screenshots, frames, or contact sheets yourself before claiming completion.

## 5. Context Hygiene, Workstream Splitting & Disk-First Memory
- **Objective Compaction:** Never suggest manual `/compact` below `250K` (`50%`). At `>= 350K` (`70%`) or hook telemetry alert, finish the milestone, sync `PROJECT_STATE.md`, then suggest `/compact` or `/compact Pertahankan [detail], lalu lanjut [tugas]`. Use `/btw <pertanyaan>` for side questions (0 turns added).
- **Workstream & Roadmap Split Gate:**
  - **Stay:** Bugfixes, UI/UX tweaks, and small additions within the **same platform/stack & QA loop** (`< 350K`).
  - **Pause 1 turn & offer 1-Click Auto-Spawn** (`handoff-spec` -> `spawn-handoff.mjs`) when a major deliverable completes (or `>= 200K`) AND the request hits any of 4 boundaries: (1) new deliverable or **platform/stack** (Web JS vs iOS Swift vs Desktop `.exe` vs Cloud vs MCP); (2) **phase switch** (Research -> Build -> Release); (3) **new major sub-system / `Tahap N -> N+1`**; (4) **non-coding support streaks or using the built tool** (e.g., editing video via MCP).
  - **Roadmap Labels:** Tag every multi-stage step `✅ Kerjakan di chat ini` or `🚀 Pisah ke chat baru (1-Klik Auto-Spawn)`.
- **Disk-First Memory & Git Safety:** Read `PROJECT_STATE.md` at session start if present; update it at milestones and before `/compact` or handoff. Before spawning a room, ensure root `AGENTS.md` + `PROJECT_STATE.md` exist and offer `git commit` if the workspace uses Git.
- **Companion Skills:** `brief-architect`, `sandbox-first-review`, `handoff-spec`, `remote-studio-bridge`.
