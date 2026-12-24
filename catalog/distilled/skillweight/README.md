<div align="center">

# skillweight

**How much context do your Agent Skills cost before you type a word? Weigh them.**

[![Python 3.9+](https://img.shields.io/badge/python-3.9%2B-3776AB)](https://www.python.org/)
[![License: MIT](https://img.shields.io/badge/license-MIT-15803D)](LICENSE)
[![Dependencies: none](https://img.shields.io/badge/dependencies-none-555555)](skillweight.py)
[![Tests: 73](https://img.shields.io/badge/tests-73%20passing-15803D)](tests/test_skillweight.py)
[![CI](https://github.com/lsszz2100/skillweight/actions/workflows/ci.yml/badge.svg)](https://github.com/lsszz2100/skillweight/actions/workflows/ci.yml)

[English](README.md) · [한국어](docs/README.ko.md) · [日本語](docs/README.ja.md) · [简体中文](docs/README.zh.md)

</div>

Agent Skills load in stages. At startup the agent reads only each skill's `name` and
`description`; the full `SKILL.md` body arrives when a skill activates, and referenced files
are read on demand. That first stage is paid for **every installed skill, on every session**.
Install forty skills and those descriptions are already sitting in your context window before
you ask anything — and two skills with similar descriptions pull against each other at
trigger time.

`skillweight` scans a folder, finds every `SKILL.md`, checks the frontmatter against the
[Agent Skills specification](https://agentskills.io), estimates the context cost of each
stage, and flags descriptions that overlap. One zero-dependency Python file.

## Quick start

```sh
pipx install git+https://github.com/lsszz2100/skillweight
skillweight ~/.claude/skills
```

No install needed — try it on the bundled examples:

```sh
python3 skillweight.py examples/skills
```

```text
skillweight 0.1.0 · 3 skills · startup metadata ≈ 124 tokens (3.1% of budget 4,000 · 0.06% of window 200,000)

  #  Skill             Status  Meta  Body  Lines
  -  ----------------  ------  ----  ----  -----
  1  changelog-writer  WARN    41    137   12
  2  release-notes     WARN    42    131   11
  3  weekly-report     PASS    41    145   12

Findings
  changelog-writer  WARNING W052  description overlaps release-notes by 67% — competing triggers
  release-notes     WARNING W052  description overlaps changelog-writer by 67% — competing triggers

1 pass · 2 warn · 0 error · body (on activation) ≈ 413 tokens across 3 skills
```

Machine-readable report for CI:

```sh
skillweight skills --json > skillweight.json
skillweight skills --strict        # warnings also fail the run
skillweight skills --budget 2000   # own startup metadata budget
```

## What it checks

### Specification (errors, exit 1)

| Code | Rule |
| --- | --- |
| `E001` / `E002` | `SKILL.md` must start with `---` frontmatter and close it with `---` |
| `E003` | Frontmatter syntax (a line without `key: value`, broken indentation) |
| `E010` | `name` is required |
| `E011` | `name` is at most 64 characters |
| `E012` | `name` uses only lowercase letters, digits and hyphens |
| `E013` / `E014` | `name` does not start or end with `-`, and has no `--` |
| `E015` | `name` matches its directory name |
| `E020` / `E021` | `description` is required and at most 1024 characters |
| `E022` | `compatibility` is at most 500 characters |
| `E023` | `metadata` is a map of string keys to string values |
| `E024` | `allowed-tools` is a space-separated string |
| `E025` | `name` and `description` are strings |

### Weight and quality (warnings)

| Code | Rule |
| --- | --- |
| `W030` | Description shorter than 40 characters — too vague to trigger reliably |
| `W031` | No when-to-use cue ("Use when the user …") in the description |
| `W040` | Body over 500 lines — move detail into `references/` |
| `W041` | Body over ~5,000 tokens — move detail into `references/` |
| `W042` | Empty body |
| `W050` | A path under `scripts/`, `references/` or `assets/` that does not exist |
| `W051` | A reference more than one level deep (e.g. `references/sub/file.md`) |
| `W052` | Two skills' descriptions overlap by at least `--overlap` (default 0.45, Jaccard on words) |
| `W053` | Duplicate skill name across folders |
| `W054` | Unknown frontmatter field |
| `W060` | Startup metadata total over `--budget` |

Overlap matters because the model chooses a skill from its description alone. Two descriptions
that share most of their words compete for the same prompts; the fix is to sharpen each one's
"when to use" clause or merge the pair. The check compares word sets (English words, and
whitespace-delimited CJK runs) and is a hint, not a verdict.

## Options

| Flag | Default | Meaning |
| --- | --- | --- |
| `PATH ...` | `.` | Directories or `SKILL.md` files to scan (skips `node_modules`, `.venv`, `.git`, `dist`, `build`) |
| `--budget N` | `4000` | Startup metadata token budget; `0` disables |
| `--context-window N` | `200000` | Window size used for the share percentage; `0` hides it |
| `--overlap FLOAT` | `0.45` | Similarity threshold 0–1; `0` disables the overlap check |
| `--strict` | off | Warnings also make the exit code 1 |
| `--json` | off | Print a JSON report instead of the table |
| `--color auto\|always\|never` | `auto` | ANSI colour (also honours `NO_COLOR`) |
| `--version` | | Print the version |

**Exit codes:** `0` no errors (warnings allowed unless `--strict`), `1` at least one error or
no `SKILL.md` found, `2` a path or option could not be used.

## How the numbers are estimated

- **Startup metadata** = `estimate_tokens(name + description)` for every skill found. The spec
  quotes about 100 tokens of metadata per skill; the tool measures the actual descriptions
  instead of assuming.
- **Body** = the Markdown after the frontmatter, counted over non-empty lines.
- **Token estimate**: 4 Latin characters ≈ 1 token, 1 CJK character ≈ 1 token, other
  non-ASCII ≈ 0.5. It is a heuristic for comparing files and catching outliers; expect roughly
  ±20% against a particular model's tokenizer.

The YAML frontmatter parser handles the subset SKILL.md files use: top-level `key: value`,
quoted strings, comments, `|` and `>` block scalars, `metadata` maps and simple lists. It never
executes anything and never imports a YAML library.

## What it is not

- **Not a tokenizer.** No model is called; nothing leaves your machine.
- **Not a security scanner.** It does not judge whether a skill is safe to install — only that
  the file follows the format and fits its budget.
- **Overlap is a hint.** Paraphrased descriptions with different words can still compete;
  identical wording in unrelated contexts can be harmless. Read the pair list.
- **References are checked conservatively.** Only paths under `scripts/`, `references/` and
  `assets/` are flagged when missing; bare filenames are assumed to be inputs or outputs.

## Repository layout

```text
skillweight.py                     the tool, standard library only
examples/skills/
  changelog-writer/SKILL.md        valid skill + scripts/collect_commits.py
  release-notes/SKILL.md           overlaps with changelog-writer on purpose + references/style-guide.md
  weekly-report/SKILL.md           valid skill + scripts/summarize.py + references/metrics.md
tests/test_skillweight.py          73 unit and end-to-end tests
docs/                              README in ko / ja / zh
```

## Development

```sh
python3 -m unittest discover -s tests -v
python3 skillweight.py examples/skills
python3 skillweight.py examples/skills --strict; echo "exit=$?"   # 1: the examples show an overlap warning
```

Built with no runtime dependencies so it installs anywhere Python does. CI runs the 73 tests on
Python 3.9–3.13 and the example report on every push.

[License](LICENSE) · [Changelog](CHANGELOG.md) · [Security](SECURITY.md)
