# Semantic Audit Rubric & Report Template

## Table of Contents

- [1. Severity & Category-Cap Verdict](#1-severity--category-cap-verdict)
- [2. Six Semantic Audit Dimensions](#2-six-semantic-audit-dimensions)
  - [2.1 SSOT & Cross-File Contradictions](#21-ssot--cross-file-contradictions)
  - [2.2 Progressive Disclosure & Subagent Token Efficiency](#22-progressive-disclosure--subagent-token-efficiency)
  - [2.3 Trigger Precision & Negative Boundaries](#23-trigger-precision--negative-boundaries)
  - [2.4 Degrees of Freedom & Script-vs-Prompt Boundary](#24-degrees-of-freedom--script-vs-prompt-boundary)
  - [2.5 Novelty, Anti-Slop & Gotchas](#25-novelty-anti-slop--gotchas)
  - [2.6 Guardrails, HITL & Living-Skill Hygiene](#26-guardrails-hitl--living-skill-hygiene)
- [3. Standard Audit Report Template](#3-standard-audit-report-template)

---

## 1. Severity & Category-Cap Verdict

Assign severity strictly by operational impact:

| Level | Meaning | Concrete Examples |
| :---: | :--- | :--- |
| **P0** | **Blocker / Unsafe** | Missing/invalid YAML frontmatter, `name` mismatch preventing discovery, destructive unguarded command, secret leak, prompt injection. |
| **P1** | **High — Breaks Correctness or SSOT** | Direct contradiction between files (e.g., settled rule vs. stale "TBD / pending confirmation" check), broken links or dead CLI flags, `SKILL.md` > 500 lines, duplicated validators missing rules across pipeline stages, missing critical runtime context in subagent prompt. |
| **P2** | **Medium — Context Bloat or Maintainability Debt** | `SKILL.md` 350–500 lines, multi-level nested references, missing ToC on >100-line reference, unconditional bulk data injection into parallel batches, orphan files, hardcoded magic numbers across scripts, missing HITL gate before writes, sibling trigger collision. |
| **P3** | **Low — Polish & Hygiene** | Missing negative triggers in `description`, excessive ALL-CAPS shouting without explaining *why*, generic filler directives (slop), minor wording ambiguity, over-split tiny (<20 line) reference files. |

**Category-Cap Verdict Rule**: Do not average away severe flaws.
- `P0 > 0` → **FAIL**
- `P0 == 0` and `P1 > 0` → **NEEDS_FIX**
- `P0 == 0, P1 == 0` and `P2 > 0` → **OK_WITH_NOTES**
- `P0 == 0, P1 == 0, P2 == 0` → **PASS**

---

## 2. Six Semantic Audit Dimensions

### 2.1 SSOT & Cross-File Contradictions

Every rule, threshold, or policy must have **one authoritative owner**:
- `README.md` / `CLAUDE.md` → human quick-start or repo-wide pointer (should link to, not copy-paste, detailed rulebooks).
- `SKILL.md` → workflow router, HITL gates, conditional pointers (should not repeat detailed redlines owned by `references/`).
- `references/*.md` → canonical natural-language rulebook and examples.
- `scripts/<shared>.py` or config → canonical constants, regexes, and deterministic validators.

Check explicitly for:
1. **Stale Override & Silent Smoothing**: Search for settled decisions that still have old "TODO / pending confirmation / legacy threshold" wording in another file or script.
2. **Inline Prompt Desync**: Inspect LLM prompts embedded inside `scripts/*.py`. If a script copies a subset of rules manually instead of loading from the canonical rulebook/module, check for dropped rules, inverted severity, or drifted terminology.
3. **Copy-Pasted Validators**: If multiple scripts validate the same artifact at different stages, verify they call one shared engine rather than re-implementing slightly different subsets of checks.
4. **Companion Doc Drift**: Compare `README.md` / `CLAUDE.md` against `SKILL.md` for stale flags, defaults, or copied rule summaries.

### 2.2 Progressive Disclosure & Subagent Token Efficiency

Check both **file-level** and **runtime-level** disclosure:
1. **Gated Reference Pointers**: Every link from `SKILL.md` to `references/*.md` should specify *when* to read it (an observable trigger) and *when not* to read it (e.g., human-review examples or script-loaded rulebooks that the main agent need not load manually).
2. **Parallel Batch Bloat**: In workflow scripts that fan out across chunks/batches, check whether full glossaries, large lookup tables, or irrelevant instructions are multiplied across every subagent instead of injecting only per-batch hits + compact core context.
3. **Under-Disclosure (Missing Context)**: Conversely, check whether a downstream reviewer/verifier prompt asks the model to validate project-specific facts (e.g., domain entities, disambiguation rules, custom terms) without actually loading the upstream artifact that holds those facts.

### 2.3 Trigger Precision & Negative Boundaries

Mentally test `description` against **3 `should-trigger` prompts** (direct, colloquial, and implicit) and **3 `near-miss` prompts** (sharing keywords but belonging to a different task):
- Does the first sentence put the core capability and primary trigger upfront (safe against startup budget truncation)?
- Does it list concrete file types, artifacts, or user phrases?
- Does it state explicit negative boundaries (`Do not use for...`) to avoid hijacking adjacent tasks?

### 2.4 Degrees of Freedom & Script-vs-Prompt Boundary

Match constraint strength to task fragility:
- **Low freedom (fragile / deterministic)**: Parsing, XML/JSON assembly, counting, regex matching, schema validation, link checking → must live in `scripts/`, with scripts handling expected edge cases cleanly (*solve, don't punt*) and documenting non-obvious constants (no *voodoo constants*).
- **High freedom (judgment / style)**: Nuanced writing, localization, semantic review → keep in prose with clear principles and **explain the why** rather than rigid ALL-CAPS commands.
- **Default + Escape Hatch**: Prefer one clear default path plus an explicit override condition over listing multiple unranked options.

### 2.5 Novelty, Anti-Slop & Gotchas

- Flag paragraphs that explain generic programming/tool basics the model already knows.
- Flag empty directives ("ensure high quality", "be careful") that lack concrete criteria.
- Reward concise, experience-backed **Gotchas** documenting real failure modes and edge cases.

### 2.6 Guardrails, HITL & Living-Skill Hygiene

- **Read-Only vs. Write Separation**: Destructive, externally visible, or user-file-modifying steps must declare an explicit user-confirmation gate and post-edit verification step.
- **Verifier Strength**: If the skill includes a self-check script, verify that it tests real invariants (doc–code parity, syntax including workflow scripts, stale-term guards) rather than locking tests onto one transient dataset or single test fixture.

---

## 3. Standard Audit Report Template

Use this structure when reporting results to the user:

```markdown
# Skill Audit Report: `<skill-name>`

- **Target**: `<skill_dir>` (`N` files, `M` total lines; `SKILL.md`: `X` lines)
- **Verdict**: `FAIL` | `NEEDS_FIX` | `OK_WITH_NOTES` | `PASS`
- **Summary Counts**: `P0: 0` | `P1: 0` | `P2: 0` | `P3: 0`

## 1. Priority Findings

| # | Sev | Dimension | Location (`file:line`) | Issue & Impact | Concrete Fix |
| :-: | :-: | :--- | :--- | :--- | :--- |
| 1 | P1 | SSOT | `scripts/foo.py:120` | ... | ... |

## 2. Progressive Disclosure & Context Budget Check
- Brief bullet assessment of `SKILL.md` size, `references/` gating, and workflow/subagent injection efficiency.

## 3. Suggested Remediation Plan (Read-Only — Awaiting Approval)
- **Mechanical fixes** (safe batch cleanup): ...
- **Policy / semantic decisions** (need user input first): ...
```
