🌐 **Language:** **English** · [Bahasa Indonesia](README.id.md)

# Rakha Studio OS (`v2.1.0`)

A lightweight, global Antigravity workflow operating system that eliminates multi-version rework, "AI slop," premature over-compaction, and zero-context anxiety across fresh conversations — for both **creative studios** (web, brand systems, 3D, motion, PDF, social assets) and **multi-platform software projects** (Web, Desktop, Native Mobile, Plugins/MCP).

---

## 1. Overview & Design Philosophy

Most wasted tokens and frustration in long AI projects come from **five structural failure modes**:
1. **The Rework Tax:** Letting the AI jump straight into building a full app or film before locking aesthetic boundaries, negative constraints, and toolchain reality.
2. **The Over-Compaction Trap & Blind Timing:** Either running `/compact` too early (`< 250K` tokens) and paying extra tokens to throw away raw detail, or waiting blindly until heavy `300K–500K+` territory where cache misses and Orchestrator model switches burn massive quota.
3. **The Forking Illusion ("I fear fresh chats have zero memory"):** Forking bloated conversations across deliverables so `# User Requests` keeps expanding inside checkpoints and squeezes the structured summary smaller over time. Meanwhile, real brand/spec consistency comes from **files on disk**, not chat baggage.
4. **Conflated Workstreams:** Mixing web UI work, OS troubleshooting, native mobile porting, and end-user tool usage inside a single conversation.
5. **Micro-Turn Cache Thrashing:** Sending tiny, fragmented follow-up edits inside a heavy `250K+` thread so huge context caches are re-read repeatedly.

**Rakha Studio OS solves all five automatically** with `< 3.8 KB` of always-on rules, `< 30 ms` local telemetry hooks (zero model cost when silent), progressive-disclosure skills, and a 1-click conversation handoff spawner.

```mermaid
flowchart TD
    U["User Prompt / New Project"] --> BA{"New Project or Redesign?"}
    BA -- "Yes" --> S1["brief-architect: Steal-vs-Ban + Toolchain Check + Labels"]
    BA -- "No (Scoped Fix)" --> EXEC["Execute Directly in Active Room"]
    S1 --> MEM["Bootstrap AGENTS.md + PROJECT_STATE.md on Disk"]
    MEM --> SB["sandbox-first-review: Isolated Preview + Live Sliders"]
    SB --> EXEC
    EXEC --> HOOK["PreInvocation Hook: Live Token Telemetry + Micro-Turn Check"]
    HOOK -- "Context < 70% & Same Stack" --> EXEC
    HOOK -- "Context >= 70% (350K+)" --> CMP["Flush PROJECT_STATE.md -> Guided /compact"]
    EXEC -- "Stack / Phase / Sub-System Pivot" --> HS["handoff-spec + spawn-handoff.mjs (1-Click Auto-Spawn)"]
    HS --> NEW["Fresh Room Auto-Started with AGENTS.md + PROJECT_STATE.md + Fallback Link"]
```

---

## 2. Complete File-by-File System Anatomy

```text
rakha-studio-os/
├── plugin.json                        # Antigravity plugin manifest (v2.1.0)
├── hooks.json                         # Lifecycle bindings (SessionStart + PreInvocation)
├── package.json                       # Package metadata & npm test/check scripts
├── LICENSE                            # MIT License
├── README.md                          # English full guide (0 agent tokens)
├── README.id.md                       # Indonesian full guide (0 agent tokens)
├── rules/
│   └── AGENTS.md                      # Always-on global operating contract (~3.8 KB)
├── skills/
│   ├── brief-architect/SKILL.md       # Reference matrix, Anti-List, prototype gate & roadmap labels
│   ├── sandbox-first-review/SKILL.md  # Isolated scratch/ preview with live parameter sliders
│   ├── handoff-spec/SKILL.md          # Pre-flight disk sync + 5-part brief + 1-click Auto-Spawn
│   └── remote-studio-bridge/SKILL.md  # Multi-PC remote Host/Client setup & quota-limit handoff SOP
├── scripts/
│   ├── studio-hooks.mjs               # Zero-dep Node ESM telemetry & state-detection hook
│   └── spawn-handoff.mjs              # CLI calling ConversationService/CreateConversation
├── remote-studio-bridge/              # Multi-PC Streamable HTTP MCP bridge (0 agent tokens)
│   ├── README.md / README.id.md       # EN/ID Host & Client quickstart (PC A / PC C / PC D)
│   ├── server.py & run_tunnel.py      # 127.0.0.1 MCP server (256-bit Bearer auth) + HTTPS tunnel
│   ├── host/                          # Windows Host bootstrap, Cloudflare/Tailscale start & stop
│   ├── client/                        # 1-command connect-codex.ps1 (Win) & connect-codex.sh (Mac/Linux)
│   └── tests/test_bridge.py           # End-to-end auth, MCP tools & zero-leak verification
├── templates/
│   ├── AGENTS.template.md             # Starter workspace AGENTS.md (0 agent tokens in plugin)
│   └── PROJECT_STATE.template.md      # Starter workspace PROJECT_STATE.md (0 agent tokens)
└── tests/
    └── test-studio-hooks.mjs          # 10-case automated unit test suite
```

| File | When Loaded by Antigravity | Prompt Token Impact | Purpose |
| :--- | :--- | :--- | :--- |
| `plugin.json` | App startup / `GetAllPlugins` | Metadata only | Registers plugin name, version, description, suggested prompts |
| `rules/AGENTS.md` | Every turn (`ALWAYS_ON`) | Small fixed cost (`~3.8 KB`) | Communication split, anti-AI-slop, gates, compaction thresholds, split triggers |
| `skills/*/SKILL.md` | Only when matching task triggers | **0 tokens until read** | Deep step-by-step SOPs loaded strictly on demand (*progressive disclosure*) |
| `hooks.json` + `scripts/studio-hooks.mjs` | Local Node process on `SessionStart` & `PreInvocation` | **0 tokens** unless threshold fires | Reads `transcript.jsonl`, checks state files, alerts cleanly at `>= 350K` |
| `scripts/spawn-handoff.mjs` | Executed by shell on confirmed handoff | **0 tokens** | Creates new top-level chat in same project + dispatches Turn 1 brief |
| `remote-studio-bridge/*` | Run on Host/Client PCs for multi-PC editing | **0 tokens** | Lets secondary PCs (PC A/C/D) remotely operate Host drives, GPU, Resolve, AE & Blender |
| `README.md`, `README.id.md`, `templates/`, `tests/` | Never auto-injected | **0 tokens** | Human documentation, workspace templates, and local verification suite |

---

## 3. End-to-End Lifecycle Workflow (Idea → Shipped Product)

```mermaid
flowchart LR
    P1["1. Kickoff (brief-architect)"] --> P2["2. Sandbox (sandbox-first-review)"]
    P2 --> P3["3. Build & Batch QA (Same Room)"]
    P3 --> P4["4. Sync Disk + Guided /compact (>=350K)"]
    P4 --> P5["5. Workstream Pivot (1-Click Auto-Spawn)"]
```

1. **Kickoff (`brief-architect`):** On a new project or major redesign, the agent stops *before* writing full code, synthesizes external references into a **Steal-vs-Ban Matrix** (mechanics only, zero 1:1 cloning, zero leaks), locks an **Anti-List**, verifies **Toolchain Reality** (e.g., native DCTL vs scripts, CSS vs WebGL vs After Effects), asks at most 3–5 compact multiple-choice questions, and creates root `AGENTS.md` + `PROJECT_STATE.md` once approved.
2. **Sandbox First (`sandbox-first-review`):** Visual shaders, loaders, atmospheric textures, motion rigs, or novel UI modules are built first inside `<artifactDirectory>/scratch/` with temporary live controls/sliders so numbers lock cleanly before touching production repos.
3. **Production & Batch QA (`Same Room`):** Bug fixes, copy swaps, and UI iterations inside the **same platform/stack** stay in the active chat (`< 350K`), paired with visual verification (desktop + mobile screenshots inspected before reporting done).
4. **Disk Sync & Objective Compact (`>= 350K`):** Once the hook reports `>= 70%`, the agent finishes the milestone, flushes locked numbers/paths to `PROJECT_STATE.md`, and guides `/compact`.
5. **1-Click Auto-Spawn (`handoff-spec`):** At any major stack/phase/sub-system pivot, the agent syncs `PROJECT_STATE.md`, verifies Git cleanliness, builds a self-contained 5-part brief, and calls `spawn-handoff.mjs` so the next room launches immediately with full context.

---

## 4. The "1 House, Many Rooms" Pattern (Disk-First Memory)

Think of every large project as **one house with multiple specialized rooms**:

* **Why forking long threads fails:** In multi-checkpoint forked lineages, conversation history (`# User Requests`) accumulates monotonically across compactions and squeezes the structured summary down, while exact tokens/specs often live in project files anyway. Meanwhile, starting a brand-new conversation drops baseline overhead right back to minimal startup size.
* **Why a fresh chat NEVER loses context with Disk-First Memory (4 Layers):**
  1. **Workspace Root `AGENTS.md` (`~2 KB`, auto-loaded on Turn 1):** Locks brand rules, forbidden/legacy folder boundaries, and deployment constraints from the very first prompt.
  2. **The `@PROJECT_STATE.md` Pointer Pattern:** `AGENTS.md` points to `@PROJECT_STATE.md` instead of inlining status directly into `AGENTS.md`. Updating `PROJECT_STATE.md` mid-session preserves the static system-prompt prefix cache! And if a workspace has `PROJECT_STATE.md` (or `*_PROJECT_HUB.md`) *without* an `AGENTS.md` reference yet, the plugin's `SessionStart` hook catches it automatically on Turn 1.
  3. **5-Part Brief + Locked Data Contracts:** `handoff-spec` carries exact source paths, numeric presets, schemas (e.g., `shared/schema/...`), guardrails, and verification commands.
  4. **Parent Conversation Fallback + `@conversation:`:** `spawn-handoff.mjs` appends the parent `conversationId` and `transcript.jsonl` path so the fresh room can pull a specific historical line on demand — and you can manually attach `@conversation:` anytime in Antigravity.

---

## 5. Decision Matrix: Stay vs. Split Room

You never have to guess whether something is a "small task" or a "big project":

| Work Requested | Room Decision | Objective Reason |
| :--- | :---: | :--- |
| Bugfix, numbered UI/UX batch tweaks, copy update, small component on the **same stack & QA loop** (`ctx < 350K`) | **Stay in Current Room** | Edits the same codebase, runs the same build/preview loop, keeps cached context hot. |
| **1. Platform / Tech Stack Switch** (e.g., Web preview JS -> Desktop `.exe` -> Native iOS/Android -> Cloud Backend -> MCP/Plugin) | **Split Room (Auto-Spawn)** | Different compiler, SDK, QA tools, and runtime constraints pollute each other's context. |
| **2. Phase Boundary** (Research/Blueprint -> Core Build -> Packaging/Release) | **Split Room (Auto-Spawn)** | Research baggage (`30–100K` web scrapes/trial reads) should not ride along during clean production coding. |
| **3. New Major Sub-System / `Stage N -> N+1`** on a roadmap | **Split Room (Auto-Spawn)** | Prevents one module's debugging trace from crowding out the next architecture. |
| **4. Non-Coding Support Streaks or *Using* the Built Tool** (e.g., OS install troubleshooting, or editing media via an MCP you just built) | **Split Room or `/btw`** | Keeps engineering rooms pure and reusable. |

**Automatic Roadmap Labeling:** Whenever the agent proposes multi-stage steps (`Step 1/2/3` or `Tahap 1/2/3`), `rules/AGENTS.md` and `brief-architect` require tagging every stage explicitly with `✅ Kerjakan di chat ini` or `🚀 Pisah ke chat baru (1-Klik Auto-Spawn)`.

---

## 6. Objective Context & Compaction Playbook

Measured data shows turn count alone is misleading (a heavy media/storyboard chat can hit `500K` in `5` turns, while light Q&A stays under `150K` after `20` turns). Moreover, **auto-compaction** (`~500K` ceiling) and **manual `/compact`** run the **same summarization engine** — meaning manual `/compact` below `250K` is wasteful over-compacting, whereas letting heavy `350K–490K` threads linger burns quota rapidly (especially on Orchestrator model switches that force full uncached prefix re-reads).

| Live Context Gauge (UI Ring / Hook) | Situation | Exact Action |
| :--- | :--- | :--- |
| **`< 50%` (`< 250K` tokens)** | Same platform/room | **Never run manual `/compact`.** Keep 100% of raw tool details intact. |
| **`50% – 70%` (`250K – 350K`)** | Same room, mid-work | **Keep working normally.** Let auto-compact stay your passive safety net. |
| **`>= 70%` (`>= 350K`)** or UI ring nears **`80%`** warning | Same room, milestone complete | **Hook alerts with exact token count:** flush locked numbers/decisions to `PROJECT_STATE.md`, then run `/compact` (to pause) or **`/compact Preserve X and Y, then continue with Z`** (compact + act in 1 turn). |
| **`>= 30%` (`>= 150K`)** or deliverable finished | **Pivoting workstream/phase** | **Do not fork and do not just compact.** Sync disk memory and **1-Click Auto-Spawn** a fresh room. |
| **Any context size** | Quick clarifying side question | Use **`/btw <question>`** — answers in a read-only side tab with **0 turns added** to your main history. |

> **Built-in Live Gauge Tip:** Click the circular **Context Usage Ring** next to the Send button in Antigravity at any time to inspect exact `% used`, token count, and breakdown across Instructions, Conversation, and Free space (turns warning color at `80%`).

---

## 7. Under the Hood: Hooks & Auto-Spawn Deep Dive

### `scripts/studio-hooks.mjs` (Lifecycle Telemetry)
Registered in `hooks.json` with a `5s` timeout and `< 30 ms` typical Node ESM execution:
1. **Strict Subagent Exclusion (Runs First):** Exits immediately with `{}` whenever `rootConversationId && rootConversationId !== conversationId` **or** when line 0 of `transcriptPath` has `source === 'SYSTEM' | 'SYSTEM_SDK'` or `type === 'SYSTEM_MESSAGE'`. Subagents (`/plan`, `/boost`, `DeepInvestigator`, `research`, `browser`) never get polluted.
2. **`SessionStart` Dynamic Memory Scanner:** Scans workspace paths for `PROJECT_STATE.md` or any `*_PROJECT_HUB.md`. If `<workspace>/AGENTS.md` does not already mention that filename (case-insensitive), injects a 1-line Turn-1 pointer so zero state files are missed.
3. **`PreInvocation` Cadence & Telemetry Gate:** Runs strictly at `invocationNum === 0` (never repeats across tool-call loops inside one turn). Sums top-level `input_tokens + cache_read_tokens` from the latest `PLANNER_RESPONSE` in `transcriptPath`, and stores per-checkpoint debounce state in `<artifactDirectoryPath>/scratch/.rakha_studio_os_state.json`:
   - **Below `350,000`:** Silent (`{}`) on context warnings — zero nagging, zero over-compacting pressure.
   - **`warn` (`>= 350K`) & `high` (`>= 430K`):** Emits once per bucket per `CHECKPOINT` epoch (resets cleanly whenever you compact!).
4. **Zero-Model-Token Micro-Turn Nudge (`>= 250K`):** Parses the `<USER_REQUEST>...</USER_REQUEST>` inner text of `USER_INPUT` turns after the latest checkpoint, skips slash commands and valid short confirmations (`gas`, `ok`, `lanjut`, `1A 2B`), and — if two consecutive micro-turns (`< 35` chars) occur while `ctx >= 250K` — renders a debounced `metadata.user_markdown` UI tip with `systemMessage: ""` (**0 extra model input tokens**).
5. **Fail-Open Guarantee:** Every I/O and JSON operation is wrapped in `try/catch`; broken input always emits `{}` with exit code `0`.

### `scripts/spawn-handoff.mjs` (1-Click Conversation Spawner)
Calls Antigravity's local Connect HTTP+JSON service (`http://$ANTIGRAVITY_LS_ADDRESS/product.v1.ConversationService/CreateConversation`):
- Reads `ANTIGRAVITY_LS_ADDRESS`, `ANTIGRAVITY_CSRF_TOKEN`, `ANTIGRAVITY_PROJECT_ID`, and `ANTIGRAVITY_CONVERSATION_ID` from the agent shell environment.
- Accepts `--title`, `--brief-file`, `--brief`, stdin, `--model`, `--project-id`, `--tags`, `--no-parent-footer`, and `--help`.
- Defaults to high-capability **`gemini-4-neon-xhigh`** and automatically falls back to **`pro`** (never silently degrading to `flash`) if a given runtime rejects the explicit model string. Use `--project-id <id>` if you want the spawned chat placed into a newly linked sidebar Project instead of `$ANTIGRAVITY_PROJECT_ID`.
- Automatically appends `## Parent Conversation Fallback` with the source `conversationId` and portable `os.homedir()` path to `transcript.jsonl`, then outputs `{ ok, conversationId, link, title, projectId, projectIdSource, modelUsed, modelFallbackUsed }`.

---

## 8. Installation, Customization & Testing

### Install Globally in Antigravity

**Windows (PowerShell):**
```powershell
git clone https://github.com/khallure/rakha-studio-os.git "$env:USERPROFILE\.gemini\config\plugins\rakha-studio-os"
```

**macOS / Linux:**
```bash
git clone https://github.com/khallure/rakha-studio-os.git "$HOME/.gemini/config/plugins/rakha-studio-os"
```

### Update Existing Installation
```bash
git -C ~/.gemini/config/plugins/rakha-studio-os pull
```

### Adopt Disk-First Memory in Any Workspace
Copy the starter templates from `templates/` to your project root:
- `templates/AGENTS.template.md` -> `<your-project>/AGENTS.md`
- `templates/PROJECT_STATE.template.md` -> `<your-project>/PROJECT_STATE.md`

*(When starting brand-new projects inside Antigravity with this plugin enabled, `brief-architect` also creates both automatically once your blueprint is approved.)*

### Customize Language or Thresholds
- **Chat Language:** Edit Section 1 of `rules/AGENTS.md` if you prefer English or another language for conversational replies.
- **Thresholds:** Tune `WARN_THRESHOLD` (`350_000`), `HIGH_THRESHOLD` (`430_000`), or `MICRO_TURN_MIN_CTX` (`250_000`) at the top of `scripts/studio-hooks.mjs`.

### Multi-PC Remote Editing (`remote-studio-bridge/`)
Want to run **Codex Desktop / CLI** on **PC A, PC C, or PC D** (Windows, macOS, or Linux) directly against heavy projects on your primary **Host editing workstation** (DaVinci Resolve, After Effects, Blender, Premiere Pro, FFmpeg, local GPU) without transferring media or sharing AI logins?
- **Host PC (1-command setup):** `powershell -ExecutionPolicy Bypass -File .\remote-studio-bridge\host\setup-host.ps1` (supports Cloudflare HTTPS Tunnel or persistent `-Transport tailscale`).
- **Any New Client PC (PC A / C / D):** clone this repo and run `powershell -ExecutionPolicy Bypass -File .\remote-studio-bridge\client\connect-codex.ps1 -Url "<host-url>/mcp" -Token "<token>"` (or `connect-codex.sh` on macOS/Linux).
- Full guide & security model: [remote-studio-bridge/README.md](remote-studio-bridge/README.md).

### Run Automated Verification (10 Hook Tests + 7 Bridge Tests)
```bash
cd ~/.gemini/config/plugins/rakha-studio-os
npm run check
npm test
```

---

## 9. 5 Ready-to-Use Anti-Waste Prompting Formulas

### Formula 1 — Project Kickoff (`/plan` + `/grill-me` + Reference Matrix)
```text
/plan /grill-me I want to build [DELIVERABLE & PLATFORM] for [AUDIENCE & GOAL].

References & Boundaries:
- Reference: [URL / IMAGE / VIDEO]
  - Steal mechanics only: [e.g., layout hierarchy & motion pacing]
  - Must twist/change: [e.g., palette, hero composition, zero 1:1 cloning]
- Anti-List (banned): [e.g., monospace/serif fonts, neon AI cards, filler copy]
- Language: chat in [your language], product UI/copy in [EN / ID / target].
- Runtime limits: [e.g., max 25 MiB static assets / 9:16 mobile]

Before building in full:
1. Run a toolchain reality check and flag any structural ceiling upfront.
2. Label every roadmap stage [Stay in this chat] vs [Split to new chat (Auto-Spawn)].
3. Ask at most 3-5 numbered multiple-choice questions (+ Recommended defaults).
```

### Formula 2 — Visual / Feature Exploration (*Sandbox + Slider First*)
```text
I want to explore [EFFECT / COMPONENT / MOTION] with [DESCRIPTION / REFERENCE].

Rules:
- Do not touch the main production repo yet. Build an isolated local preview first.
- Include a compact control panel with live sliders (opacity / intensity / speed / variant) so we can lock exact numbers visually.
- Inspect the rendered screenshots yourself before showing me.
```

### Formula 3 — Batch Numbered Revisions + Screenshots
```text
Preview checked: [URL / PATH]

Batch revisions (apply all in one pass):
1. [Area A]: [change to X / see Screenshot 1]
2. [Area B]: [change to Y / see Screenshot 2]
3. [Keep unchanged]: [do not alter Area C]
4. Verify Desktop + Mobile (0 overflow & 0 errors) and share updated screenshots.
```

### Formula 4 — Root-Cause Diagnosis Before Rebuilding
```text
[OUTPUT] still feels [ISSUE: stiff / amateur / cluttered / buggy].

Do not blindly rewrite yet:
1. Diagnose the exact technical/design root cause.
2. Research whether a better library, technique, skill, or architecture exists before executing v2.
Present a concise diagnosis and options first.
```

### Formula 5 — Lock State & 1-Click Auto-Spawn Next Room
```text
Let's lock this phase here:
1. Sync locked specs, preset numbers, paths, and current status into `AGENTS.md` and `PROJECT_STATE.md`.
2. Commit and push completed changes on Git if the repo is clean to commit.
3. Auto-Spawn a fresh conversation room for [NEXT WORKSTREAM / PHASE] with a complete 5-part handoff brief.
```

---

## 10. Troubleshooting, FAQ & License

* **`spawn-handoff.mjs` gets blocked connecting to `localhost` inside the terminal sandbox:**
  Antigravity's sandbox can block localhost HTTP calls (`"Port ... not allowed for HTTP"` / HTTP 403). Run only that spawn command outside the sandbox once approved by the user, or ensure `ANTIGRAVITY_LS_ADDRESS` and `ANTIGRAVITY_CSRF_TOKEN` are set.
* **Can Antigravity auto-switch my active tab to the newly spawned chat?**
  No — `ConversationService/CreateConversation` creates the new top-level chat and starts executing Turn 1 immediately in the background, and the script outputs a 1-click `[Open New Chat](conversation://<id>)` link so you can jump right into it.
* **Why don't hooks show up inside `/plan` or `DeepInvestigator` subagent runs?**
  By design! Subagents are filtered out on step 0 so telemetry reminders never corrupt delegated planning/research turns.
* **Non-Git workspaces:** If your project folder does not use Git, avoid running two writing conversations in parallel on the exact same directory. Wait for one room to finish its edit cycle or scope edits strictly to disjoint sub-folders.
* **5-second rule so Auto-Spawned chats stay inside your sidebar Project:** Create and attach your new project folder via **Projects (`+`)** in the Antigravity sidebar *before* starting your kickoff conversation (or pass `--project-id <id>` to `spawn-handoff.mjs` after linking it), and do not delete an active Project from the sidebar while conversations still belong to it — local conversation `projectId` is immutable once created.

### License
Released under the [MIT License](LICENSE) — Copyright (c) 2026 Rakha Achmad.
