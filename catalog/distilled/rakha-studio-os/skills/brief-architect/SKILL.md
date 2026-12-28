---
name: brief-architect
description: >-
  Use at kickoff for any new project, major redesign, or reference-driven build across any domain
  (web, apps, motion graphics, video/3D, brand systems, PDFs, scripts). Resolves reference
  contradictions with a Steal-vs-Ban Matrix, locks Anti-List negative constraints, runs a
  toolchain reality check, and gates full production behind a cheap prototype step.
---

# Brief Architect

Prevent wasted full builds by locking taste boundaries, toolchain fit, and an original synthesis in **at most one focused planning turn** before heavy execution.

## When to Run (and When to Skip)
- **Run** for new projects, redesigns ("rombak", "reset", "buat baru"), or when external references (URLs, screenshots, Pinterest pins, videos) are provided.
- **Skip** for small scoped edits, bug fixes, copy swaps, asset uploads, or 1-shot specs that already specify exact files, numbers, and verification steps.

## Workflow (Complete in 1 Turn)

### Step 1 — Problem & Definition of Done Lock
Identify cleanly in 3–5 bullets:
- Exact deliverable and medium/platform (web, mobile/desktop, AE/Blender/Cavalry, PDF, social asset).
- Target audience + UI/content language (distinct from Indonesian chat language).
- Hard runtime/hosting constraints (e.g., Cloudflare 25 MiB asset limit, free-tier budgets, mobile aspect ratios, resolution/FPS targets).

### Step 2 — Reference Deconstruction Matrix
Whenever the user provides external references, build this 3-column table **before** designing or coding — explicitly resolving "like X, but don't copy X":

| Referensi | Ambil Mekaniknya (Steal) | Modifikasi Orisinal (Twist) | Haram / Dilarang (Ban) |
| :--- | :--- | :--- | :--- |
| Reference A | Structural principle, pacing, hierarchy, or craft mechanic | How we adapt it to your studio or brand identity | Exact motifs, layouts, copy, or assets forbidden to copy |

### Step 3 — Negative Constraints (Anti-List)
Explicitly confirm what must **not** appear in this project:
- Forbidden typography (e.g., zero monospace/serif unless requested), color clichés (e.g., neon-dark AI cards, cluttered hairlines), and motion flaws (linear keyframe stiffness, repetitive cuts).
- Forbidden copywriting patterns (generic AI filler, inflated slogans, unnecessary subtext bloat).
- Strict leak ban: zero external reference names or personal local paths anywhere in deliverables.

### Step 4 — Toolchain Reality Check
Spend 1–2 minutes checking whether the proposed stack/tool can genuinely hit senior-studio quality for this task:
- If a tool hits a structural ceiling (e.g., forcing Remotion/FFmpeg for After Effects/Cavalry-grade kinetic motion), flag the gap upfront and recommend the strongest fit before building v1.
- Never install a pile of unvetted GitHub repos; pick only what solves a diagnosed technical bottleneck.

### Step 5 — Cheap Prototype Gate + 1-Turn Interview Cap
- Always propose a low-cost Phase 1 validation step first (1-page static style tile, isolated `scratch/` sandbox, or 3-second motion test) instead of immediately building a full multi-page app or full-length render.
- If decisions remain open, ask **at most 3–5 concise numbered/multiple-choice questions** with a **(Recommended)** default so the user can answer in one compact reply (e.g., `1A 2B 3C`).

### Step 6 — Roadmap Room Labels & Project Memory Bootstrap
- Whenever proposing a multi-stage roadmap (`Step 1 / 2 / 3` or `Tahap 1 / 2 / 3`), tag **every stage explicitly** using the 4 split triggers (platform/stack switch, phase boundary, major sub-system, or non-coding/usage room):
  - `✅ Kerjakan di chat ini`
  - `🚀 Pisah ke chat baru (1-Klik Auto-Spawn)`
- When a new project's kickoff/research blueprint is approved, create root `AGENTS.md` (`~2 KB`, pointing to `@PROJECT_STATE.md` and brand/repo rules) and `PROJECT_STATE.md` (`< 15 KB`) **before** starting the Build room so every future conversation starts with 100% continuity.
- If a brand-new workspace folder was created mid-conversation and is not yet attached to an Antigravity **Project** in the sidebar, briefly remind the user to link that folder via **Projects (`+`)** (and avoid deleting an active sidebar Project while threads still live in it) before auto-spawning Build rooms so all future chats stay grouped inside the Project.
