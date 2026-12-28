---
name: sandbox-first-review
description: >-
  Use when exploring new visual components, shaders, loaders, atmospheric textures, animations,
  motion rigs, or UI aesthetics before modifying a production repository. Builds an isolated local
  preview with live parameter controls/sliders so numbers lock cleanly before production porting.
---

# Sandbox-First Review

Lock visual feel quickly without polluting production repositories or guessing vague adjectives across five turns.

## Step 1 — Isolated Build
- Build a standalone, zero-side-effect prototype inside the active conversation's `scratch/` directory (e.g., self-contained HTML/CSS/JS preview, isolated motion/render clip, or static style tile).
- Never modify the live/production codebase or overwrite approved production assets during visual exploration.

## Step 2 — Live Parameter Controls
When visual tuning involves subjective feel ("kurang kerasa", "kebanyakan", "terlalu cepat", "terlalu redup"):
- Add a clean, lightweight preview control bar beside/over the sandbox (never slated for production) with:
  - Continuous sliders for key numeric variables (e.g., `opacity`, `glow`, `grain`, `sortStrength`, `speed`, `scale`).
  - Named preset buttons (e.g., Subtle / Balanced / Strong) + variant/aspect toggles (`16:9` / `9:16` / `4:5` or Desktop / Mobile).
  - Live numeric readout showing exact values (e.g., `125%`, `0.65`, `24fps`) so the user can report back exact winning numbers.

## Step 3 — Self-QA Before Showing User
- Start a quick local preview or render test clips/frames and **visually inspect** Desktop + Mobile screenshots (or a contact sheet) yourself before sharing the preview link/paths.
- Fix clipping, dark-box alpha halo artifacts, aspect distortion, or console errors prior to user review.

## Step 4 — Clean Lock & Strip
Once the user approves the exact look and preset values:
1. Record every locked numeric parameter explicitly (e.g., `opacity: 0.65`, `--dk-glow: 1.25`, `--dk-grain: 1.10`).
2. Strip **100% of preview panels, debug sliders, and temporary scaffold code** when porting into production (or package cleanly via `handoff-spec` for a fresh production thread).
3. Keep production output clean and leak-free.
