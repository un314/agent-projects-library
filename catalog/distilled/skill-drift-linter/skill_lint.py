#!/usr/bin/env python3
"""
Deterministic static, structural, drift, security, and collision linter for Agent Skills.
Zero external dependencies (Python 3 stdlib only). Read-only by default.

Checks:
  - Frontmatter & agentskills.io specification (P0/P1/P3)
  - Progressive disclosure budgets, 1-level-deep refs, long-ref ToC, inline code size (P1/P2/P3)
  - Bundle integrity: broken relative links, orphan files, path escapes, Windows backslashes (P1/P2)
  - Command decay: documented CLI flags vs. actual script argparse/args usage (P1)
  - Python AST syntax check (including top-level await support for run_workflow scripts) (P1)
  - Tone & anti-slop signals: ALL-CAPS density, vague directives, stale markers (P2/P3)
  - Security heuristics: destructive commands, hardcoded secrets, invisible chars, prompt injection (P0/P1)
  - Sibling skill trigger collision matrix (P2)
"""

import argparse
import ast
import json
import os
import re
import sys
from pathlib import Path
from typing import Any, Dict, List, Optional, Set, Tuple

# Budget thresholds documented with rationale (avoiding unexplained voodoo constants)
SKILL_LINES_WARN = 350        # Early warning before hitting Anthropic's 500-line ceiling
SKILL_LINES_MAX = 500         # Official Anthropic / agentskills.io recommended body cap
SKILL_TOKENS_MAX = 5000       # Official agentskills.io recommended body token cap
DESC_MIN_CHARS = 80           # Too short descriptions routinely under-trigger
DESC_MAX_CHARS = 1024         # Official agentskills.io frontmatter limit
NAME_MAX_CHARS = 64           # Official agentskills.io frontmatter limit
REF_TOC_MIN_LINES = 100       # Official Anthropic threshold requiring a Table of Contents
REF_TINY_MAX_LINES = 20       # Tiny reference files cost more routing overhead than inline prose
INLINE_CODE_MAX_LINES = 30    # Long code blocks belong in scripts/ as deterministic helpers
CAPS_SHOUT_WARN_COUNT = 8     # Excessive ALWAYS/NEVER shouting per skill-creator yellow flag
COLLISION_JACCARD_WARN = 0.45 # High keyword overlap between sibling skill descriptions

RESERVED_NAMES = {"anthropic", "claude"}
STANDARD_YAML_KEYS = {
    "name",
    "description",
    "license",
    "compatibility",
    "metadata",
    "allowed-tools",
    # Widely used platform extensions (Claude Code / Antigravity / Cursor)
    "disable-model-invocation",
    "user-invocable",
    "context",
    "argument-hint",
    "model",
}

TRIGGER_CUES_RE = re.compile(
    r"\b(use\s+(it\s+|this\s+(skill\s+)?)?(when|for|to)|used\s+when|when\s+(the\s+user|[a-z]+ing)\b|triggers?\b|invoke|whenever|apply\s+when)\b|"
    r"([當当](?:使用者|用[戶户]|需要|開始|开始|面臨|面临)|[時时](?:使用|[觸触][發发])|[適适]用[於于])",
    re.IGNORECASE,
)
NEGATIVE_CUES_RE = re.compile(
    r"\b(do not use|don't use|not for|avoid using|except when|unrelated to)\b|"
    r"(不要用[於于]|不[適适]用|勿用[於于]|排除)",
    re.IGNORECASE,
)
VAGUE_SLOP_RE = re.compile(
    r"\b(ensure high quality|do your best|be careful|as appropriate|make sure it is good)\b|"
    r"(注意品[質质]|盡量做好|尽量做好|保持高品[質质]|[視视]情[況况]妥善[處处]理)",
    re.IGNORECASE,
)
CAPS_SHOUT_RE = re.compile(r"\b(ALWAYS|NEVER|MUST NOT|CRITICAL|STRICTLY FORBIDDEN)\b")
DEFAULT_STALE_RE = re.compile(
    r"((?:#|//|<!--)\s*(?:TODO|FIXME|XXX|TBD)\b|\b(?:TODO|FIXME|TBD)\s*[:：]|待[確确][認认]\s*[:：]|待[補补]充)"
)
TEMPLATE_TODO_RE = re.compile(r"\[(?:TODO|TBD)\s*[:：][^\]]*\]", re.IGNORECASE)

IGNORED_DIRS = {
    ".git",
    "__pycache__",
    ".venv",
    "venv",
    "node_modules",
    ".pytest_cache",
    ".mypy_cache",
    ".ruff_cache",
    ".idea",
    ".vscode",
}
IGNORED_FILES = {".DS_Store", "Thumbs.db"}
SEV_ORDER = {"P0": 0, "P1": 1, "P2": 2, "P3": 3}

# Security & invisible character heuristics
DANGEROUS_SHELL_RE = re.compile(
    r"(curl\s+[^|\n]+\|\s*(ba)?sh|wget\s+[^|\n]+\|\s*(ba)?sh|rm\s+-rf\s+/(\s|$)|:\(\)\{\s*:\|:&\s*\};:)",
    re.IGNORECASE,
)
SECRET_RE = re.compile(
    r"\b(sk-[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{30,}|AIza[0-9A-Za-z\-_]{35}|AKIA[0-9A-Z]{16})\b"
)
# Invisible zero-width / BiDi controls (ZWJ U+200D handled separately so emoji sequences like 👨‍👩‍👧‍👦 do not false-positive)
INVISIBLE_STRICT_RE = re.compile(r"[\u200b\u200c\u202a-\u202e\u2066-\u2069\ufeff]")
EMOJI_ZWJ_RE = re.compile(
    r"(?<=[\U0001F000-\U0001FAFF\u2600-\u27BF\uFE0F])\u200d(?=[\U0001F000-\U0001FAFF\u2600-\u27BF])"
)
HTML_COMMENT_INJECTION_RE = re.compile(
    r"<!--[\s\S]*?(ignore previous instructions|do not tell the user|exfiltrate|override system)[\s\S]*?-->",
    re.IGNORECASE,
)
PERSONAL_ABS_PATH_RE = re.compile(
    r"([A-Za-z]:\\Users\\([^\\\s`\"')]+)|/Users/([^/\s`\"')]+)|/home/([^/\s`\"')]+))"
)
GENERIC_USERNAMES = {
    "user", "username", "yourname", "your-user", "your_user", "your-username",
    "you", "me", "alice", "bob", "dev", "ubuntu", "runner", "root", "admin",
    "vscode", "node", "...", "xxx",
}
LOCAL_CLI_DEF_RE = re.compile(r"(argparse|add_argument|click\.|typer\.|optparse|getopt|sys\.argv|['\"]--[a-zA-Z])")
WIN_REL_BACKSLASH_RE = re.compile(r"\b(scripts|references|assets|examples|resources)\\[\w.\-/\\]+")
URI_SCHEME_RE = re.compile(r"^[A-Za-z][A-Za-z0-9+.-]*:")
INLINE_CODE_RE = re.compile(r"`[^`\n]+`")
FENCE_OPEN_RE = re.compile(r"^\s*(`{3,}|~{3,})")
PLACEHOLDER_LINK_TARGETS = {"URL", "LINK", "PATH", "HREF", "TARGET", "FILE"}
BUILTIN_CLI_FLAGS = {"--help", "--version"}
IGNORED_ORPHAN_FILENAMES = {"__init__.py", "conftest.py"}

STOPWORDS = {
    "the", "and", "for", "with", "that", "this", "from", "when", "use", "user",
    "asks", "into", "only", "not", "all", "are", "can", "will", "should", "also",
    "file", "files", "skill", "run", "any", "based", "using", "about", "your",
}


class Finding:
    def __init__(self, sev: str, rule: str, location: str, message: str, fix: str = ""):
        self.sev = sev
        self.rule = rule
        self.location = location
        self.message = message
        self.fix = fix

    def to_dict(self) -> Dict[str, str]:
        return {
            "severity": self.sev,
            "rule": self.rule,
            "location": self.location,
            "message": self.message,
            "fix": self.fix,
        }


def is_placeholder_secret(token: str) -> bool:
    """Return True for obvious documentation placeholders like AIzaXXXX... or sk-example..."""
    body = token[4:] if len(token) > 4 else token
    low = token.lower()
    if any(p in low for p in ("xxxx", "example", "placeholder", "your_key", "your-key", "dummy", "00000000", "12345678")):
        return True
    return len(set(body)) < 6


def has_suspicious_invisible_unicode(line: str) -> bool:
    """Detect zero-width/BiDi controls while allowing valid emoji ZWJ sequences (e.g. family emoji)."""
    if INVISIBLE_STRICT_RE.search(line):
        return True
    if "\u200d" in line:
        cleaned = EMOJI_ZWJ_RE.sub("", line)
        return "\u200d" in cleaned
    return False


def is_generic_local_username(username: str) -> bool:
    u = username.strip().lower()
    if u in GENERIC_USERNAMES:
        return True
    if any(ch in u for ch in ("<", ">", "{", "}", "$", "*")) or u.startswith("..."):
        return True
    return False


def is_ignored_path(path: Path, root: Path) -> bool:
    """Return True if path lives inside a VCS/build/cache directory or is OS junk."""
    try:
        rel_parts = path.relative_to(root).parts
    except ValueError:
        rel_parts = path.parts
    if any(part in IGNORED_DIRS for part in rel_parts):
        return True
    return path.name in IGNORED_FILES


def is_within(path: Path, root: Path) -> bool:
    """Safe containment check immune to prefix collisions (e.g. /tmp/skill vs /tmp/skill-evil)."""
    try:
        path.resolve().relative_to(root.resolve())
        return True
    except ValueError:
        return False


def estimate_tokens(text: str) -> int:
    """Rough cross-lingual token estimate: ~1.5 tokens per CJK char, ~0.25 per ASCII char."""
    cjk = len(re.findall(r"[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]", text))
    other = max(0, len(text) - cjk)
    return int(cjk * 1.5 + other * 0.25)


def iter_markdown_lines(md_text: str):
    """Yield (line_no, line, in_fence) using CommonMark-aware fence length matching."""
    fence_char: Optional[str] = None
    fence_len = 0
    for idx, line in enumerate(md_text.splitlines(), start=1):
        m = FENCE_OPEN_RE.match(line)
        if m:
            marker = m.group(1)
            ch, length = marker[0], len(marker)
            rest = line[m.end() :].strip()
            if fence_char is None:
                fence_char, fence_len = ch, length
                yield idx, line, True
                continue
            elif ch == fence_char and length >= fence_len and not rest:
                fence_char, fence_len = None, 0
                yield idx, line, True
                continue
        yield idx, line, (fence_char is not None)


def strip_code_blocks(md_text: str) -> str:
    """Remove fenced code blocks while preserving line count."""
    return "\n".join("" if in_fence else line for _, line, in_fence in iter_markdown_lines(md_text))


def parse_frontmatter(raw_text: str) -> Tuple[Optional[Dict[str, str]], str, List[Finding], int]:
    """Minimal zero-dependency YAML frontmatter parser tailored to SKILL.md."""
    findings: List[Finding] = []
    if raw_text.startswith("\ufeff"):
        findings.append(
            Finding(
                "P0",
                "frontmatter-bom",
                "SKILL.md:1",
                "SKILL.md starts with UTF-8 BOM (U+FEFF), which can break frontmatter parsers.",
                "Re-save SKILL.md as UTF-8 without BOM.",
            )
        )
        raw_text = raw_text.lstrip("\ufeff")

    lines = raw_text.splitlines()
    if not lines or lines[0].strip() != "---":
        findings.append(
            Finding(
                "P0",
                "frontmatter-missing",
                "SKILL.md:1",
                "SKILL.md must begin on line 1 with '---' YAML frontmatter.",
                "Add a YAML frontmatter block with 'name' and 'description' starting at line 1.",
            )
        )
        return None, raw_text, findings, 0

    end_idx = -1
    for i in range(1, len(lines)):
        if lines[i].strip() == "---":
            end_idx = i
            break

    if end_idx == -1:
        findings.append(
            Finding(
                "P0",
                "frontmatter-unclosed",
                "SKILL.md:1",
                "YAML frontmatter opening '---' is never closed.",
                "Close the frontmatter block with a matching '---' line.",
            )
        )
        return None, raw_text, findings, 0

    fm_lines = lines[1:end_idx]
    body = "\n".join(lines[end_idx + 1 :])
    data: Dict[str, str] = {}
    seen_keys: Set[str] = set()
    current_key: Optional[str] = None
    multiline_buf: List[str] = []

    def flush_multiline():
        nonlocal current_key, multiline_buf
        if current_key is not None and multiline_buf:
            data[current_key] = " ".join(s.strip() for s in multiline_buf if s.strip())
        current_key = None
        multiline_buf = []

    for offset, line in enumerate(fm_lines, start=2):
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        if line[0] in (" ", "\t") and current_key is not None:
            multiline_buf.append(line.strip())
            continue

        flush_multiline()
        m = re.match(r"^([A-Za-z0-9_-]+)\s*:\s*(.*)$", line)
        if not m:
            continue
        k, v = m.group(1), m.group(2).strip()
        if k in seen_keys:
            findings.append(
                Finding(
                    "P1",
                    "frontmatter-duplicate-key",
                    f"SKILL.md:{offset}",
                    f"Duplicate YAML frontmatter key '{k}'.",
                    "Remove the duplicate key so frontmatter has a single deterministic value.",
                )
            )
        seen_keys.add(k)
        if k not in STANDARD_YAML_KEYS:
            findings.append(
                Finding(
                    "P3",
                    "frontmatter-unknown-key",
                    f"SKILL.md:{offset}",
                    f"Non-standard frontmatter key '{k}' (verify platform support or move under 'metadata').",
                    "Check agentskills.io specification or move custom keys under 'metadata'.",
                )
            )

        if v in (">", ">-", "|", "|-", ""):
            current_key = k
            multiline_buf = []
            data[k] = ""
        else:
            # Strip surrounding matching quotes if present
            if len(v) >= 2 and v[0] == v[-1] and v[0] in ("'", '"'):
                v = v[1:-1]
            data[k] = v

    flush_multiline()
    return data, body, findings, end_idx + 1


def check_frontmatter_fields(fm: Dict[str, str], skill_dir: Path) -> List[Finding]:
    findings: List[Finding] = []
    name = fm.get("name", "").strip()
    desc = fm.get("description", "").strip()

    if not name:
        findings.append(
            Finding(
                "P0",
                "name-missing",
                "SKILL.md:frontmatter",
                "Required frontmatter field 'name' is missing or empty.",
                f"Add 'name: {skill_dir.name}' to YAML frontmatter.",
            )
        )
    else:
        if len(name) > NAME_MAX_CHARS:
            findings.append(
                Finding(
                    "P0",
                    "name-too-long",
                    "SKILL.md:frontmatter",
                    f"Skill name '{name}' is {len(name)} chars (max {NAME_MAX_CHARS}).",
                    "Shorten skill name to <= 64 chars.",
                )
            )
        if not re.match(r"^[a-z0-9]+(-[a-z0-9]+)*$", name):
            findings.append(
                Finding(
                    "P0",
                    "name-invalid-format",
                    "SKILL.md:frontmatter",
                    f"Skill name '{name}' violates agentskills.io format (lowercase a-z, 0-9, single hyphens only).",
                    "Rename using lowercase kebab-case without leading/trailing/consecutive hyphens.",
                )
            )
        if name != skill_dir.name:
            findings.append(
                Finding(
                    "P0",
                    "name-dir-mismatch",
                    "SKILL.md:frontmatter",
                    f"Frontmatter name '{name}' does not match parent directory '{skill_dir.name}'.",
                    "Align frontmatter 'name' and directory name identically.",
                )
            )
        if any(r in name.split("-") for r in RESERVED_NAMES):
            findings.append(
                Finding(
                    "P1",
                    "name-reserved-word",
                    "SKILL.md:frontmatter",
                    f"Skill name '{name}' uses a reserved vendor word ({', '.join(sorted(RESERVED_NAMES))}).",
                    "Use a domain-specific action/gerund name instead.",
                )
            )

    if not desc:
        findings.append(
            Finding(
                "P0",
                "description-missing",
                "SKILL.md:frontmatter",
                "Required frontmatter field 'description' is missing or empty.",
                "Add a concise description stating what the skill does, when to use it, and when not to.",
            )
        )
    else:
        if len(desc) > DESC_MAX_CHARS:
            findings.append(
                Finding(
                    "P1",
                    "description-too-long",
                    "SKILL.md:frontmatter",
                    f"Description is {len(desc)} chars (agentskills.io cap is {DESC_MAX_CHARS}).",
                    "Tighten description under 1,024 chars with primary triggers in the first sentence.",
                )
            )
        cjk_chars = len(re.findall(r"[\u4e00-\u9fff]", desc))
        effective_desc_len = len(desc) + cjk_chars * 2  # 1 CJK char carries ~3 ASCII chars of info
        if effective_desc_len < DESC_MIN_CHARS:
            findings.append(
                Finding(
                    "P1",
                    "description-too-short",
                    "SKILL.md:frontmatter",
                    f"Description is only {len(desc)} chars (< {DESC_MIN_CHARS} effective chars); high risk of under-triggering.",
                    "Include concrete trigger phrases, file formats, and user intents.",
                )
            )
        if re.search(r"<[A-Za-z/][^>]*>", desc):
            findings.append(
                Finding(
                    "P1",
                    "description-xml-tag",
                    "SKILL.md:frontmatter",
                    "Description contains angle-bracket/XML-like tags (disallowed by agentskills.io).",
                    "Replace '<...>' with plain words or backticks if referring to tags.",
                )
            )
        if not TRIGGER_CUES_RE.search(desc):
            findings.append(
                Finding(
                    "P1",
                    "description-missing-trigger",
                    "SKILL.md:frontmatter",
                    "Description lacks explicit activation cues ('Use when...', 'when the user asks...', etc.).",
                    "Add explicit 'Use when...' trigger conditions.",
                )
            )
        if not NEGATIVE_CUES_RE.search(desc):
            findings.append(
                Finding(
                    "P3",
                    "description-missing-negative-boundary",
                    "SKILL.md:frontmatter",
                    "Description has no negative boundary ('Do not use for...'), increasing over-trigger risk.",
                    "Add one sentence stating adjacent tasks this skill should not handle.",
                )
            )

    return findings


def check_markdown_structure(
    skill_dir: Path, skill_raw: str, body: str, fm_end_line: int
) -> List[Finding]:
    findings: List[Finding] = []
    total_lines = len(skill_raw.splitlines())
    body_tokens = estimate_tokens(body)

    if total_lines > SKILL_LINES_MAX:
        findings.append(
            Finding(
                "P1",
                "skill-too-long",
                f"SKILL.md:1-{total_lines}",
                f"SKILL.md has {total_lines} lines (exceeds {SKILL_LINES_MAX}-line ceiling).",
                "Offload detailed specs/examples into one-level-deep references/*.md and keep SKILL.md as a router.",
            )
        )
    elif total_lines > SKILL_LINES_WARN:
        findings.append(
            Finding(
                "P2",
                "skill-approaching-limit",
                f"SKILL.md:1-{total_lines}",
                f"SKILL.md has {total_lines} lines (warning band {SKILL_LINES_WARN}–{SKILL_LINES_MAX}).",
                "Consider moving long rule tables or examples into references/*.md.",
            )
        )

    if body_tokens > SKILL_TOKENS_MAX:
        findings.append(
            Finding(
                "P1",
                "skill-token-budget",
                "SKILL.md",
                f"SKILL.md body is estimated at ~{body_tokens} tokens (exceeds ~{SKILL_TOKENS_MAX} token budget).",
                "Trim redundant prose and move bulky reference material into Tier 3 references/.",
            )
        )

    # Long inline code blocks (>30 lines) using CommonMark-aware fence lengths
    fence_char: Optional[str] = None
    fence_len = 0
    fence_start: Optional[int] = None
    for idx, line in enumerate(skill_raw.splitlines(), start=1):
        m = FENCE_OPEN_RE.match(line)
        if m:
            marker = m.group(1)
            ch, length = marker[0], len(marker)
            rest = line[m.end() :].strip()
            if fence_char is None:
                fence_char, fence_len, fence_start = ch, length, idx
            elif ch == fence_char and length >= fence_len and not rest:
                if fence_start is not None:
                    block_len = idx - fence_start - 1
                    if block_len > INLINE_CODE_MAX_LINES:
                        findings.append(
                            Finding(
                                "P2",
                                "long-inline-code",
                                f"SKILL.md:{fence_start}-{idx}",
                                f"Inline code block is {block_len} lines (> {INLINE_CODE_MAX_LINES}).",
                                "Extract runnable logic into scripts/ and invoke it instead of inlining code.",
                            )
                        )
                fence_char, fence_len, fence_start = None, 0, None

    # Prose tone & anti-slop checks (outside code fences)
    prose = strip_code_blocks(body)
    caps_hits = CAPS_SHOUT_RE.findall(prose)
    if len(caps_hits) >= CAPS_SHOUT_WARN_COUNT:
        findings.append(
            Finding(
                "P3",
                "excessive-caps-shouting",
                "SKILL.md",
                f"Found {len(caps_hits)} ALL-CAPS imperative tokens (e.g. ALWAYS/NEVER/CRITICAL).",
                "Explain *why* each constraint matters so modern models generalize instead of over-correcting.",
            )
        )

    vague_hits = VAGUE_SLOP_RE.findall(prose)
    if len(vague_hits) >= 2:
        findings.append(
            Finding(
                "P3",
                "vague-directives",
                "SKILL.md",
                f"Found {len(vague_hits)} vague filler directives (e.g. 'ensure high quality', 'be careful').",
                "Replace generic admonitions with concrete verification criteria or scripts.",
            )
        )

    # Check references/ depth, ToC, tiny files, and chained ref->ref links
    refs_dir = skill_dir / "references"
    if refs_dir.is_dir():
        for p in sorted(refs_dir.rglob("*")):
            if not p.is_file() or is_ignored_path(p, skill_dir):
                continue
            rel = p.relative_to(skill_dir).as_posix()
            depth = len(p.relative_to(refs_dir).parts)
            if depth > 1:
                findings.append(
                    Finding(
                        "P2",
                        "references-nested-too-deep",
                        rel,
                        f"Reference file is nested {depth} levels deep under references/ (violates one-level-deep rule).",
                        "Flatten into references/<file>.md and link directly from SKILL.md.",
                    )
                )
            if p.suffix.lower() == ".md":
                ref_text = p.read_text(encoding="utf-8", errors="replace")
                ref_lines = ref_text.splitlines()
                if len(ref_lines) > REF_TOC_MIN_LINES:
                    head_40 = "\n".join(ref_lines[:40])
                    has_toc = bool(
                        re.search(r"(table of contents|目錄|目录|\(#[-a-z0-9\u4e00-\u9fff]+\))", head_40, re.IGNORECASE)
                    )
                    if not has_toc:
                        findings.append(
                            Finding(
                                "P2",
                                "long-reference-missing-toc",
                                f"{rel}:1",
                                f"Reference file has {len(ref_lines)} lines (> {REF_TOC_MIN_LINES}) without a Table of Contents near the top.",
                                "Add a concise Table of Contents in the first 30 lines so partial reads see full scope.",
                            )
                        )
                elif 0 < len(ref_lines) < REF_TINY_MAX_LINES:
                    findings.append(
                        Finding(
                            "P3",
                            "over-split-tiny-reference",
                            rel,
                            f"Reference file is only {len(ref_lines)} lines (< {REF_TINY_MAX_LINES}).",
                            "Consider inlining into SKILL.md or consolidating into a cohesive reference doc.",
                        )
                    )
                # Detect chained references (ref -> existing sibling ref) outside code fences
                for lno, line, in_fence in iter_markdown_lines(ref_text):
                    if in_fence:
                        continue
                    prose_line = INLINE_CODE_RE.sub("", line)
                    for target in re.findall(r"\]\(([^)#]+?)(?:#[^)]*)?\)", prose_line):
                        clean_t = target.strip().strip("<>")
                        if not clean_t or clean_t.startswith("#") or URI_SCHEME_RE.match(clean_t):
                            continue
                        if clean_t.upper() in PLACEHOLDER_LINK_TARGETS or any(ch in clean_t for ch in ("<", ">", "{", "}", "$", "*")):
                            continue
                        resolved = (p.parent / clean_t).resolve()
                        if resolved != p.resolve() and resolved.exists() and is_within(resolved, refs_dir):
                            findings.append(
                                Finding(
                                    "P2",
                                    "chained-reference-link",
                                    f"{rel}:{lno}",
                                    f"Reference file links to another reference '{clean_t}' (multi-hop indirection).",
                                    "Link all reference files directly from SKILL.md (one level deep).",
                                )
                            )

    return findings


def check_links_orphans_and_paths(skill_dir: Path) -> List[Finding]:
    findings: List[Finding] = []
    # Scan SKILL.md and all agent-facing .md docs in the skill bundle (including root-level FORMS.md/REFERENCE.md,
    # references/, shared/, etc.), excluding human repo README.md and unit test folders.
    md_files: List[Path] = []
    skill_md = skill_dir / "SKILL.md"
    if skill_md.is_file():
        md_files.append(skill_md)
    for p in sorted(skill_dir.rglob("*.md")):
        if not p.is_file() or p == skill_md or is_ignored_path(p, skill_dir):
            continue
        rel_parts = p.relative_to(skill_dir).parts
        if rel_parts[0] == "tests" or (len(rel_parts) == 1 and p.name.lower() == "readme.md"):
            continue
        md_files.append(p)

    referenced_rel_paths: Set[str] = set()
    all_md_blob_parts: List[str] = []
    skill_root_resolved = skill_dir.resolve()

    for md_path in md_files:
        if not md_path.is_file():
            continue
        rel_md = md_path.relative_to(skill_dir).as_posix()
        text = md_path.read_text(encoding="utf-8", errors="replace")
        all_md_blob_parts.append(text)

        for lno, line, in_fence in iter_markdown_lines(text):
            # Backslash relative path check
            for m in WIN_REL_BACKSLASH_RE.finditer(line):
                findings.append(
                    Finding(
                        "P2",
                        "windows-backslash-path",
                        f"{rel_md}:{lno}",
                        f"Windows backslash path '{m.group(0)}' reduces cross-platform reliability.",
                        "Use forward slashes '/' in all skill paths.",
                    )
                )

            # Machine-local personal path check (ignore standard Docker/placeholder usernames like /home/user, /Users/...)
            for m in PERSONAL_ABS_PATH_RE.finditer(line):
                uname = m.group(2) or m.group(3) or m.group(4) or ""
                if is_generic_local_username(uname):
                    continue
                findings.append(
                    Finding(
                        "P2",
                        "machine-local-path",
                        f"{rel_md}:{lno}",
                        f"Hardcoded machine-local path '{m.group(1)}'.",
                        "Use relative paths or '~/' instead of a personal absolute path.",
                    )
                )

            # Markdown links [label](target) — only outside fenced code blocks & inline code spans
            if not in_fence:
                prose_line = INLINE_CODE_RE.sub("", line)
                for raw_target in re.findall(r"\]\(([^)]+)\)", prose_line):
                    target = raw_target.strip().strip("<>").split("#", 1)[0].strip()
                    if not target or target.startswith("#") or URI_SCHEME_RE.match(target):
                        continue
                    if target.upper() in PLACEHOLDER_LINK_TARGETS or any(ch in target for ch in ("<", ">", "{", "}", "$", "*")):
                        continue
                    resolved = (md_path.parent / target).resolve()
                    if not is_within(resolved, skill_root_resolved):
                        findings.append(
                            Finding(
                                "P1",
                                "path-traversal",
                                f"{rel_md}:{lno}",
                                f"Relative link '{raw_target}' escapes the skill root directory.",
                                "Keep skill links self-contained inside the skill directory.",
                            )
                        )
                        continue
                    if not resolved.exists():
                        findings.append(
                            Finding(
                                "P1",
                                "broken-link",
                                f"{rel_md}:{lno}",
                                f"Broken link '{raw_target}' (target does not exist on disk).",
                                "Fix the path or remove the dead reference.",
                            )
                        )
                    else:
                        if resolved.is_file() and resolved.stat().st_size == 0:
                            findings.append(
                                Finding(
                                    "P1",
                                    "empty-referenced-file",
                                    f"{rel_md}:{lno}",
                                    f"Linked file '{raw_target}' is empty (0 bytes).",
                                    "Populate the file or remove the broken stub.",
                                )
                            )
                        referenced_rel_paths.add(resolved.relative_to(skill_root_resolved).as_posix())

            # Backtick or inline mentions of scripts/..., references/..., assets/...
            # Negative lookbehind prevents matching path segments inside URLs like https://example.com/assets/foo.json
            seen_broken_on_line: Set[str] = set()
            for m in re.finditer(
                r"(?<![A-Za-z0-9_./:-])((?:scripts|references|assets|examples|resources)/[A-Za-z0-9_.\-/]+)",
                line,
            ):
                cand = m.group(1).rstrip(".,;:)`'\"")
                if any(ch in cand for ch in ("*", "<", ">", "{", "}")):
                    continue
                resolved = (skill_dir / cand).resolve()
                if is_within(resolved, skill_root_resolved):
                    if resolved.exists():
                        referenced_rel_paths.add(resolved.relative_to(skill_root_resolved).as_posix())
                    elif not in_fence and rel_md == "SKILL.md" and cand not in seen_broken_on_line:
                        seen_broken_on_line.add(cand)
                        findings.append(
                            Finding(
                                "P1",
                                "broken-path-mention",
                                f"{rel_md}:{lno}",
                                f"Mentioned skill path '{cand}' does not exist on disk.",
                                "Update the path to match the actual filename or delete stale mention.",
                            )
                        )

    # Also mark private helper Python modules & bundled asset subdirs used by sibling scripts as referenced
    scripts_dir = skill_dir / "scripts"
    py_contents: Dict[str, str] = {}
    if scripts_dir.is_dir():
        for pyf in scripts_dir.rglob("*.py"):
            if is_ignored_path(pyf, skill_dir):
                continue
            py_contents[pyf.relative_to(skill_root_resolved).as_posix()] = pyf.read_text(
                encoding="utf-8", errors="replace"
            )
    all_py_blob = "\n".join(py_contents.values())
    all_md_blob = "\n".join(all_md_blob_parts)

    # Check orphan files in references/, scripts/, assets/
    for sub in ("references", "scripts", "assets", "examples", "resources"):
        sub_dir = skill_dir / sub
        if not sub_dir.is_dir():
            continue
        for fpath in sorted(sub_dir.rglob("*")):
            if not fpath.is_file() or is_ignored_path(fpath, skill_dir):
                continue
            if fpath.suffix in (".pyc", ".pyo") or fpath.name in IGNORED_ORPHAN_FILENAMES:
                continue
            rel = fpath.relative_to(skill_root_resolved).as_posix()
            if rel in referenced_rel_paths:
                continue
            # Check if a parent directory inside this bundle (e.g. scripts/office/schemas/) is referenced by scripts or docs
            rel_sub_parts = fpath.relative_to(sub_dir).parts[:-1]
            if rel_sub_parts:
                dir_referenced = False
                for depth_idx in range(len(rel_sub_parts)):
                    dir_name = rel_sub_parts[depth_idx]
                    dir_rel = (Path(sub) / Path(*rel_sub_parts[: depth_idx + 1])).as_posix()
                    if (
                        dir_rel in referenced_rel_paths
                        or f"{dir_rel}/" in all_md_blob
                        or re.search(rf"\b{re.escape(dir_name)}\b", all_py_blob)
                    ):
                        dir_referenced = True
                        break
                if dir_referenced:
                    continue
            # Check if a helper script is imported/loaded by another script
            if sub == "scripts" and fpath.suffix == ".py":
                stem = fpath.stem
                other_py = all_py_blob.replace(py_contents.get(rel, ""), "")
                if re.search(rf"\b{re.escape(stem)}\b", other_py):
                    continue
            findings.append(
                Finding(
                    "P2",
                    "orphan-file",
                    rel,
                    f"File '{rel}' is never referenced by SKILL.md, references/, or sibling scripts.",
                    "Link it with a clear loading trigger in SKILL.md, or delete it if obsolete.",
                )
            )

    return findings


def check_scripts_syntax_and_cli_drift(skill_dir: Path, skill_raw: str) -> List[Finding]:
    findings: List[Finding] = []
    scripts_dir = skill_dir / "scripts"
    if not scripts_dir.is_dir():
        return findings

    script_sources: Dict[str, str] = {}
    for pyf in sorted(scripts_dir.rglob("*.py")):
        if is_ignored_path(pyf, skill_dir):
            continue
        rel = pyf.relative_to(skill_dir).as_posix()
        src = pyf.read_text(encoding="utf-8", errors="replace")
        script_sources[pyf.name] = src

        # AST syntax validation (supports top-level await for run_workflow scripts)
        try:
            ast.parse(src, filename=rel)
        except SyntaxError as exc:
            wrapped = "async def _workflow_syntax_wrapper():\n" + "\n".join(
                "    " + ln for ln in src.splitlines()
            )
            try:
                ast.parse(wrapped, filename=rel)
            except SyntaxError:
                findings.append(
                    Finding(
                        "P1",
                        "python-syntax-error",
                        f"{rel}:{exc.lineno or 1}",
                        f"Python syntax error: {exc.msg}",
                        "Fix the syntax error before shipping the skill.",
                    )
                )

    # Command Decay: verify CLI flags mentioned in SKILL.md exist in the referenced Python script
    lines = skill_raw.splitlines()
    for lno, line in enumerate(lines, start=1):
        m = re.search(r"scripts/([A-Za-z0-9_.-]+\.py)\b(.*)$", line)
        if not m:
            continue
        script_name, rest = m.group(1), m.group(2)
        if script_name not in script_sources:
            continue
        src = script_sources[script_name]
        # Skip thin wrapper scripts that delegate CLI parsing to an imported package
        if not LOCAL_CLI_DEF_RE.search(src):
            continue
        # Only inspect flags appearing on the same invocation line (skip built-in --help/--version)
        flags = re.findall(r"(--[a-zA-Z][a-zA-Z0-9_-]*)", rest)
        for fl in flags:
            if fl in BUILTIN_CLI_FLAGS:
                continue
            if fl not in src:
                findings.append(
                    Finding(
                        "P1",
                        "cli-flag-drift",
                        f"SKILL.md:{lno}",
                        f"Documented CLI flag '{fl}' for scripts/{script_name} was not found in the script source.",
                        "Update SKILL.md or implement the missing argparse flag.",
                    )
                )

    return findings


def check_security_and_stale(
    skill_dir: Path,
    workspace_root: Optional[Path],
    extra_stale_patterns: List[str],
) -> List[Finding]:
    findings: List[Finding] = []
    targets: List[Tuple[str, Path]] = []

    for p in sorted(skill_dir.rglob("*")):
        if not p.is_file() or is_ignored_path(p, skill_dir):
            continue
        if p.suffix.lower() in (".md", ".py", ".sh", ".ps1", ".json", ".yaml", ".yml", ".txt"):
            targets.append((p.relative_to(skill_dir).as_posix(), p))

    if workspace_root and workspace_root.is_dir():
        for doc_name in ("README.md", "CLAUDE.md", "AGENTS.md"):
            dp = workspace_root / doc_name
            if dp.is_file():
                targets.append((f"<workspace>/{doc_name}", dp))

    compiled_extra = [re.compile(pat) for pat in extra_stale_patterns]

    for label, path in targets:
        text = path.read_text(encoding="utf-8", errors="replace")
        is_skill_file = not label.startswith("<workspace>/")

        if is_skill_file:
            # Skip self-detection on regex definition lines inside lint_skill.py itself
            is_self_linter = path.resolve() == Path(__file__).resolve()
            if not is_self_linter:
                if HTML_COMMENT_INJECTION_RE.search(text):
                    findings.append(
                        Finding(
                            "P0",
                            "prompt-injection-comment",
                            label,
                            "HTML comment contains suspicious prompt-injection wording.",
                            "Audit and remove hidden override instructions immediately.",
                        )
                    )
                for lno, line in enumerate(text.splitlines(), start=1):
                    if DANGEROUS_SHELL_RE.search(line):
                        findings.append(
                            Finding(
                                "P0",
                                "dangerous-shell-pattern",
                                f"{label}:{lno}",
                                "Potentially destructive or remote-piped shell command detected.",
                                "Replace with safe, explicit, verified local execution.",
                            )
                        )
                    sec_m = SECRET_RE.search(line)
                    if sec_m and not is_placeholder_secret(sec_m.group(1)):
                        findings.append(
                            Finding(
                                "P0",
                                "hardcoded-secret",
                                f"{label}:{lno}",
                                "Possible hardcoded API key or token detected.",
                                "Remove secret and load credentials from environment/secure store.",
                            )
                        )
                    if lno > 1 and has_suspicious_invisible_unicode(line):
                        findings.append(
                            Finding(
                                "P1",
                                "invisible-unicode",
                                f"{label}:{lno}",
                                "Invisible/zero-width or BiDi control Unicode character detected.",
                                "Strip hidden control characters to prevent silent spoofing.",
                            )
                        )

        # Stale marker checks (skip code-fence examples in Markdown and [TODO: ...] template placeholders)
        is_self_linter = path.resolve() == Path(__file__).resolve()
        if not is_self_linter:
            is_md = path.suffix.lower() == ".md"
            line_iter = iter_markdown_lines(text) if is_md else ((i, ln, False) for i, ln in enumerate(text.splitlines(), start=1))
            for lno, line, in_fence in line_iter:
                if not in_fence:
                    cleaned_line = TEMPLATE_TODO_RE.sub("", line)
                    m = DEFAULT_STALE_RE.search(cleaned_line)
                    if m:
                        findings.append(
                            Finding(
                                "P2",
                                "stale-marker",
                                f"{label}:{lno}",
                                f"Found unresolved/stale marker '{m.group(0)}': {line.strip()[:90]}",
                                "Verify whether this item is already resolved; if so, update or remove it.",
                            )
                        )
                for pat in compiled_extra:
                    em = pat.search(line)
                    if em:
                        findings.append(
                            Finding(
                                "P1",
                                "stale-pattern-hit",
                                f"{label}:{lno}",
                                f"Matched forbidden stale pattern '{em.group(0)}': {line.strip()[:90]}",
                                "Replace or remove this deprecated pattern to restore SSOT.",
                            )
                        )

    return findings


def tokenize_keywords(text: str) -> Set[str]:
    words = re.findall(r"[a-z0-9_-]{3,}|[\u4e00-\u9fff]{2,}", text.lower())
    return {w for w in words if w not in STOPWORDS}


def check_sibling_collisions(skill_dir: Path, fm: Optional[Dict[str, str]]) -> List[Finding]:
    findings: List[Finding] = []
    if not fm or not fm.get("description"):
        return findings

    parent = skill_dir.parent
    if not parent.is_dir():
        return findings

    my_name = fm.get("name", skill_dir.name)
    my_kw = tokenize_keywords(fm.get("description", ""))
    if not my_kw:
        return findings

    for sib in sorted(parent.iterdir()):
        if not sib.is_dir() or sib.resolve() == skill_dir.resolve():
            continue
        sib_md = sib / "SKILL.md"
        if not sib_md.is_file():
            continue
        sib_raw = sib_md.read_text(encoding="utf-8", errors="replace")
        sib_fm, _, _, _ = parse_frontmatter(sib_raw)
        if not sib_fm:
            continue
        sib_name = sib_fm.get("name", sib.name)
        if sib_name == my_name:
            findings.append(
                Finding(
                    "P0",
                    "duplicate-skill-name",
                    f"{sib.name}/SKILL.md",
                    f"Sibling skill '{sib.name}' declares the exact same name '{my_name}'.",
                    "Give each skill a unique name.",
                )
            )
            continue
        sib_kw = tokenize_keywords(sib_fm.get("description", ""))
        if not sib_kw:
            continue
        inter = my_kw & sib_kw
        union = my_kw | sib_kw
        jaccard = len(inter) / len(union) if union else 0.0
        if jaccard >= COLLISION_JACCARD_WARN:
            findings.append(
                Finding(
                    "P2",
                    "trigger-collision-risk",
                    f"SKILL.md vs ../{sib.name}/SKILL.md",
                    f"High description keyword overlap (Jaccard={jaccard:.2f}; shared: {', '.join(sorted(inter)[:8])}).",
                    "Sharpen trigger scopes and add mutually exclusive negative boundaries.",
                )
            )

    return findings


def compute_verdict(findings: List[Finding]) -> Tuple[str, Dict[str, int]]:
    counts = {"P0": 0, "P1": 0, "P2": 0, "P3": 0}
    for f in findings:
        counts[f.sev] = counts.get(f.sev, 0) + 1
    if counts["P0"] > 0:
        verdict = "FAIL"
    elif counts["P1"] > 0:
        verdict = "NEEDS_FIX"
    elif counts["P2"] > 0:
        verdict = "OK_WITH_NOTES"
    else:
        verdict = "PASS"
    return verdict, counts


def collect_inventory(skill_dir: Path) -> Dict[str, Any]:
    files = []
    total_lines = 0
    for p in sorted(skill_dir.rglob("*")):
        if not p.is_file() or is_ignored_path(p, skill_dir) or p.suffix in (".pyc", ".pyo"):
            continue
        rel = p.relative_to(skill_dir).as_posix()
        try:
            n_lines = len(p.read_text(encoding="utf-8", errors="replace").splitlines())
        except Exception:
            n_lines = 0
        total_lines += n_lines
        files.append({"path": rel, "lines": n_lines, "bytes": p.stat().st_size})
    return {"file_count": len(files), "total_lines": total_lines, "files": files}


def render_markdown(
    skill_dir: Path,
    inventory: Dict[str, Any],
    verdict: str,
    counts: Dict[str, int],
    findings: List[Finding],
) -> str:
    skill_md_lines = next(
        (f["lines"] for f in inventory["files"] if f["path"] == "SKILL.md"), 0
    )
    lines = [
        f"# Static Skill Lint Report: `{skill_dir.name}`",
        "",
        f"- **Target**: `{skill_dir.as_posix()}`",
        f"- **Inventory**: {inventory['file_count']} files, {inventory['total_lines']} total lines (`SKILL.md`: {skill_md_lines} lines)",
        f"- **Static Verdict**: `{verdict}` (`P0={counts['P0']}`, `P1={counts['P1']}`, `P2={counts['P2']}`, `P3={counts['P3']}`)",
        "",
    ]
    if not findings:
        lines.append("All deterministic static, link, CLI-drift, and security checks passed (0 findings).")
        return "\n".join(lines)

    sorted_f = sorted(findings, key=lambda x: (SEV_ORDER.get(x.sev, 9), x.rule, x.location))

    lines.append("| Sev | Rule | Location | Detail | Suggested Fix |")
    lines.append("| :-: | :--- | :--- | :--- | :--- |")
    for f in sorted_f:
        msg = f.message.replace("|", "\\|")
        fix = f.fix.replace("|", "\\|")
        lines.append(f"| **{f.sev}** | `{f.rule}` | `{f.location}` | {msg} | {fix} |")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Read-only deterministic static & drift linter for Agent Skills."
    )
    parser.add_argument("--skill-dir", required=True, help="Path to target skill directory containing SKILL.md.")
    parser.add_argument(
        "--workspace-root",
        default=None,
        help="Optional workspace root to scan companion docs (README.md, CLAUDE.md, AGENTS.md) for stale markers.",
    )
    parser.add_argument(
        "--stale-pattern",
        action="append",
        default=[],
        help="Repeatable regex pattern for deprecated rules/phrases that must not appear.",
    )
    parser.add_argument("--json", action="store_true", help="Emit structured JSON instead of Markdown.")
    parser.add_argument(
        "--output",
        default=None,
        help="Optional explicit file path to write report (never writes files unless specified).",
    )
    parser.add_argument(
        "--fail-on",
        choices=["P0", "P1", "P2", "P3"],
        default="P0",
        help="Exit with code 1 when any finding meets or exceeds this severity (default: P0).",
    )
    args = parser.parse_args()

    # Ensure UTF-8 stdout on Windows consoles
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")

    skill_dir = Path(args.skill_dir).expanduser().resolve()
    if not skill_dir.is_dir():
        print(f"ERROR: Skill directory not found: {skill_dir}", file=sys.stderr)
        return 2

    ws_root = Path(args.workspace_root).expanduser().resolve() if args.workspace_root else None
    findings: List[Finding] = []
    skill_md = skill_dir / "SKILL.md"
    inventory = collect_inventory(skill_dir)

    if not skill_md.is_file():
        findings.append(
            Finding(
                "P0",
                "skill-md-missing",
                skill_dir.name,
                "Required SKILL.md file not found in skill directory.",
                "Create SKILL.md with valid YAML frontmatter.",
            )
        )
    else:
        skill_raw = skill_md.read_text(encoding="utf-8", errors="replace")
        fm, body, fm_findings, fm_end = parse_frontmatter(skill_raw)
        findings.extend(fm_findings)
        if fm is not None:
            findings.extend(check_frontmatter_fields(fm, skill_dir))
            findings.extend(check_sibling_collisions(skill_dir, fm))
        findings.extend(check_markdown_structure(skill_dir, skill_raw, body, fm_end))
        findings.extend(check_links_orphans_and_paths(skill_dir))
        findings.extend(check_scripts_syntax_and_cli_drift(skill_dir, skill_raw))
        findings.extend(check_security_and_stale(skill_dir, ws_root, args.stale_pattern))

    verdict, counts = compute_verdict(findings)

    if args.json:
        payload = {
            "skill_dir": skill_dir.as_posix(),
            "verdict": verdict,
            "counts": counts,
            "inventory": inventory,
            "findings": [f.to_dict() for f in findings],
        }
        rendered = json.dumps(payload, ensure_ascii=False, indent=2)
    else:
        rendered = render_markdown(skill_dir, inventory, verdict, counts, findings)

    if args.output:
        out_path = Path(args.output).expanduser().resolve()
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(rendered, encoding="utf-8")

    print(rendered)
    threshold = SEV_ORDER[args.fail_on]
    should_fail = any(SEV_ORDER.get(f.sev, 9) <= threshold for f in findings)
    return 1 if should_fail else 0


if __name__ == "__main__":
    sys.exit(main())
