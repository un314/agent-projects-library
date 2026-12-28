---
name: handoff-spec
description: >-
  Use when packaging an approved sandbox prototype, research result, or cross-conversation task
  into a self-contained 1-shot executable specification for a fresh conversation, peer agent, or
  subagent (either copy-paste Mode A or 1-Click Auto-Spawn Mode B via spawn-handoff.mjs),
  preventing rework and bloated thread cache costs.
---

# Handoff Spec (1-Shot Packager & 1-Click Auto-Spawn)

Turn approved explorations, finished project phases, or long-thread breakthroughs into a crisp, zero-ambiguity execution brief that starts cleanly in a fresh room without losing a single locked detail.

## When to Trigger
- Moving an approved `scratch/` preview or brand asset into a separate production codebase.
- Triggering any of the **4 Workstream Split Boundaries** after a completed phase/deliverable (or when context `>= 200K`): (1) platform/tech-stack switch, (2) phase transition (Research -> Build -> Release), (3) new major sub-system / next roadmap stage, or (4) non-coding support or using a built tool (e.g., MCP editing).
- Closing out a heavy thread (`>= 350K` / `>= 70%`) instead of piling unrelated projects onto stale cache.

## Mandatory Pre-Flight Checklist (Run BEFORE Mode A or Mode B)
1. **Bootstrap & Sync Disk Memory First:** Check the active workspace root for `AGENTS.md` and `PROJECT_STATE.md`. If missing, create them (`AGENTS.md` ~`2 KB` pointing to `@PROJECT_STATE.md`, plus `PROJECT_STATE.md` `< 15 KB`) **before** spawning a new room. If already present, update `PROJECT_STATE.md` with all newly locked decisions, preset numbers, paths, and next backlog item.
2. **Git Safety Check:** If the workspace is a Git repository with uncommitted finished changes from the current room, commit (or confirm commit) before starting a parallel build/porting room so changes stay cleanly isolated.
3. **Project Sidebar Link Check:** Confirm the target workspace folder is already attached to the active Antigravity **Project** (or pass `--project-id <id>` to `spawn-handoff.mjs` when targeting a newly created sidebar Project). If a new project folder was created mid-conversation outside an attached Project, remind the user to link it via **Projects (`+`)** first so future auto-spawned rooms stay grouped inside the Project rather than sitting under top-level `Conversations`.

## Mandatory 5-Part Brief Structure

Format the brief with these exact 5 concrete sections — replace vague adjectives ("bagus", "agak terang", "mirip dikit") with exact paths, numbers, strings, and verification gates:

### 1. Exact Source Assets & Context Files
- Point to workspace `AGENTS.md`, `PROJECT_STATE.md`, any governing brand skill (e.g., `your-brand-skill`), and locked schemas/contracts (e.g., `shared/schema/...`).
- Full absolute file paths to approved inputs/references, expected file sizes, and explicit copy/read-only rules (e.g., *"copy to `public/assets/`; do not edit original source files"*).
- If multiple versions exist (e.g., `REV01CL` vs raw), specify exact filenames/byte sizes so wrong versions cannot be picked.

### 2. Exact Locked Parameters & Behavior
- Numeric presets, CSS custom properties, typography weights/sizes, timings, aspect ratios, and exact approved copywriting strings (EN / ID).
- Explicit interaction/motion states (e.g., `prefers-reduced-motion: reduce`, scroll triggers, cleanup/destroy behavior).

### 3. Target Files & Strict Boundaries
- Exact repository root and target files/stack to create or update.
- Explicit list of files/directories that must **NOT** be touched, plus debug/preview UI that must **NOT** be carried over.

### 4. Non-Negotiable Guardrails
- Zero leaks: no external reference names, personal paths, or sourcemaps (`sourcemap: false`) in production code/metadata/exports.
- Typography & aesthetic bans (e.g., zero monospace/serif in UI, clean intentional palette).
- Runtime limits (e.g., static hosting per-file asset limits, zero horizontal overflow).

### 5. Objective Verification Gates
- Exact build/typecheck command (`tsc --noEmit && vite build`, `pnpm run build`, unit tests, `node --check`, etc.).
- Automated audit checks (asset sizes, ref-leak grep, font check, media `ffprobe`).
- Visual QA & deploy check: Desktop + Mobile browser screenshots inspected, `0` console/HTTP errors, and live deployment URL verification if deploying.

---

## Mode A — Copy-Paste 1-Shot Spec (Manual)
Present the 5-part brief directly in chat (or save to an artifact) when the user wants to review/edit the prompt before opening a thread manually.

## Mode B — 1-Click Auto-Spawn New Chat (Recommended After User Confirms)
Once the user confirms moving to a new room:
1. Complete the **Mandatory Pre-Flight Checklist** (`AGENTS.md` + `PROJECT_STATE.md` synced; Git clean if applicable).
2. Save the complete 5-part brief to `<artifactDirectoryPath>/scratch/handoff-brief.md` via `write_file`.
3. Spawn the new conversation and dispatch Turn 1 automatically:
   - **Windows PowerShell:**
     ```powershell
     node "$env:USERPROFILE\.gemini\config\plugins\rakha-studio-os\scripts\spawn-handoff.mjs" --title "<Short Room Title>" --brief-file "<artifactDirectoryPath>/scratch/handoff-brief.md"
     ```
   - **macOS / Linux:**
     ```bash
     node "$HOME/.gemini/config/plugins/rakha-studio-os/scripts/spawn-handoff.mjs" --title "<Short Room Title>" --brief-file "<artifactDirectoryPath>/scratch/handoff-brief.md"
     ```
   - Omit `--model` unless the user asks for another tier (defaults to high-tier `pro` / `gemini-4-neon-xhigh` with automatic fallback to `"pro"`, and automatically appends a **Parent Conversation Fallback** block linking the old `conversationId` and `transcript.jsonl`). Optionally pass `--project-id <id>` when targeting a specific sidebar Project other than `$ANTIGRAVITY_PROJECT_ID`.
   - If the terminal sandbox blocks `localhost` HTTP (`Port ... not allowed` / HTTP 403), rerun only that spawn command outside the sandbox per `conversations/SKILL.md`.
4. Return the clickable **`[Buka Chat Baru: <Title>](conversation://<id>)`** link from stdout plus a 1-line summary confirming Turn 1 has already started.
