#!/usr/bin/env python3
"""skillweight — how much context do your Agent Skills cost before you type a word?

Agent Skills are loaded progressively: at startup an agent reads only each
skill's `name` and `description` (level 1), then the full SKILL.md body when the
skill activates (level 2), and referenced files only on demand (level 3).

This tool walks one or more directories, finds every SKILL.md, checks the
frontmatter against the Agent Skills specification, estimates the context
weight of each level, and flags descriptions that overlap enough to compete for
the same prompts.

Zero runtime dependencies. Python 3.9+.
"""

from __future__ import annotations

import argparse
import json
import math
import os
import re
import sys
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Dict, Iterable, List, Optional, Sequence, Tuple

__version__ = "0.1.0"

# --- Specification limits (agentskills.io specification) ---------------------
NAME_MAX = 64
DESCRIPTION_MAX = 1024
COMPATIBILITY_MAX = 500
BODY_LINES_RECOMMENDED = 500
BODY_TOKENS_RECOMMENDED = 5000

ALLOWED_FIELDS = {
    "name",
    "description",
    "license",
    "compatibility",
    "metadata",
    "allowed-tools",
}

SKIP_DIRS = {
    ".git",
    ".hg",
    ".svn",
    "node_modules",
    "__pycache__",
    ".venv",
    "venv",
    "env",
    "dist",
    "build",
    ".pytest_cache",
    ".mypy_cache",
    ".ruff_cache",
    ".idea",
    ".vscode",
}

DEFAULT_BUDGET = 4000
DEFAULT_CONTEXT_WINDOW = 200000
DEFAULT_OVERLAP = 0.45

EXIT_OK = 0
EXIT_FINDINGS = 1
EXIT_USAGE = 2

STOPWORDS = {
    "the", "and", "for", "with", "when", "this", "that", "from", "into", "your",
    "you", "are", "not", "to", "of", "in", "on", "it", "is", "as", "by", "or",
    "be", "if", "any", "all", "can", "will", "should", "their", "they", "them",
    "has", "have", "use", "used", "using", "uses", "a", "an", "at", "so", "but",
    "about", "also", "only", "each", "more", "than", "then", "there", "these",
    "those", "what", "which", "who", "how", "why", "do", "does", "did", "its",
    "it's", "i", "we", "my", "our", "me", "us", "skill", "skills",
}

TRIGGER_CUES = (
    "use when",
    "use this",
    "use it when",
    "use for",
    "when the user",
    "when a user",
    "when you",
    "when asked",
    "whenever",
    "when working",
    "when handling",
    "when someone",
    "when the task",
    "trigger",
    "사용할 때",
    "사용할 경우",
    "사용하세요",
    "할 때",
    "경우에",
    "때 사용",
    "시 사용",
    "使用時",
    "使用する",
    "使用するとき",
    "适用",
    "適切",
)


# ---------------------------------------------------------------------------
# Token estimate
# ---------------------------------------------------------------------------

def _is_cjk(code: int) -> bool:
    return (
        0xAC00 <= code <= 0xD7AF  # Hangul syllables
        or 0x1100 <= code <= 0x11FF  # Hangul Jamo
        or 0x3040 <= code <= 0x30FF  # Hiragana / Katakana
        or 0x4E00 <= code <= 0x9FFF  # CJK unified ideographs
        or 0x3400 <= code <= 0x4DBF  # CJK extension A
        or 0x3000 <= code <= 0x303F  # CJK punctuation
    )


def estimate_tokens(text: str) -> int:
    """Rough token count for mixed English / CJK text.

    Latin text is about 4 characters per token. CJK text is closer to one
    token per character. This is a heuristic for comparing files, not a
    tokenizer: expect about +-20% against a real model tokenizer.
    """
    if not text:
        return 0
    latin = 0
    cjk = 0
    other = 0
    for ch in text:
        code = ord(ch)
        if code < 128:
            if not ch.isspace():
                latin += 1
        elif _is_cjk(code):
            cjk += 1
        elif not ch.isspace():
            other += 1
    tokens = latin / 4.0 + cjk * 1.0 + other * 0.5
    return max(1, int(math.ceil(tokens - 1e-9)))


# ---------------------------------------------------------------------------
# Findings and skill model
# ---------------------------------------------------------------------------

@dataclass
class Finding:
    code: str
    severity: str  # "error" | "warning" | "note"
    message: str

    def to_dict(self) -> Dict[str, str]:
        return {"code": self.code, "severity": self.severity, "message": self.message}


@dataclass
class Skill:
    path: Path
    directory: str
    name: Optional[str] = None
    description: Optional[str] = None
    meta: Dict[str, Any] = field(default_factory=dict)
    body: str = ""
    body_lines: int = 0
    body_tokens: int = 0
    meta_tokens: int = 0
    description_chars: int = 0
    referenced_files: List[str] = field(default_factory=list)
    findings: List[Finding] = field(default_factory=list)

    @property
    def status(self) -> str:
        if any(f.severity == "error" for f in self.findings):
            return "ERROR"
        if any(f.severity == "warning" for f in self.findings):
            return "WARN"
        return "PASS"

    @property
    def label(self) -> str:
        return self.name or self.directory or self.path.parent.name

    def add(self, code: str, severity: str, message: str) -> None:
        self.findings.append(Finding(code, severity, message))

    def to_dict(self) -> Dict[str, Any]:
        return {
            "path": str(self.path),
            "directory": self.directory,
            "name": self.name,
            "description": self.description,
            "status": self.status,
            "meta_tokens": self.meta_tokens,
            "body_tokens": self.body_tokens,
            "body_lines": self.body_lines,
            "description_chars": self.description_chars,
            "referenced_files": list(self.referenced_files),
            "findings": [f.to_dict() for f in self.findings],
        }


@dataclass
class Report:
    version: str
    skills: List[Skill]
    global_findings: List[Finding]
    budget: int
    context_window: int
    overlap_threshold: float

    @property
    def startup_tokens(self) -> int:
        return sum(s.meta_tokens for s in self.skills)

    @property
    def body_tokens(self) -> int:
        return sum(s.body_tokens for s in self.skills)

    @property
    def errors(self) -> int:
        return sum(1 for s in self.skills for f in s.findings if f.severity == "error") + sum(
            1 for f in self.global_findings if f.severity == "error"
        )

    @property
    def warnings(self) -> int:
        return sum(1 for s in self.skills for f in s.findings if f.severity == "warning") + sum(
            1 for f in self.global_findings if f.severity == "warning"
        )

    def to_dict(self) -> Dict[str, Any]:
        return {
            "version": self.version,
            "summary": {
                "skill_count": len(self.skills),
                "errors": self.errors,
                "warnings": self.warnings,
                "startup_metadata_tokens": self.startup_tokens,
                "body_tokens": self.body_tokens,
                "budget": self.budget,
                "context_window": self.context_window,
                "budget_used_pct": _pct(self.startup_tokens, self.budget),
                "window_used_pct": _pct(self.startup_tokens, self.context_window),
                "overlap_threshold": self.overlap_threshold,
            },
            "skills": [s.to_dict() for s in self.skills],
            "findings": [f.to_dict() for f in self.global_findings],
        }


def _pct(value: int, base: int) -> Optional[float]:
    if not base or base <= 0:
        return None
    return round(100.0 * value / base, 2)


# ---------------------------------------------------------------------------
# Minimal YAML frontmatter parser (subset used by SKILL.md files)
# ---------------------------------------------------------------------------

_BLOCK_RE = re.compile(r"^([|>])([+-]?)(\d*)\s*(?:#.*)?$")


def split_frontmatter(text: str) -> Tuple[Optional[List[str]], List[str], Optional[str]]:
    """Return (frontmatter_lines, body_lines, error) for a SKILL.md text."""
    if text.startswith("\ufeff"):
        text = text[1:]
    lines = text.splitlines()
    i = 0
    while i < len(lines) and not lines[i].strip():
        i += 1
    if i >= len(lines) or lines[i].strip() != "---":
        return None, lines, "missing"
    start = i + 1
    for j in range(start, len(lines)):
        if lines[j].strip() in ("---", "..."):
            return lines[start:j], lines[j + 1:], None
    return None, lines, "unclosed"


def _strip_quotes(value: str) -> Tuple[str, bool]:
    value = value.strip()
    if len(value) >= 2 and value[0] == value[-1] and value[0] in ("'", '"'):
        quote = value[0]
        inner = value[1:-1]
        if quote == '"':
            inner = (
                inner.replace('\\"', '"')
                .replace("\\n", "\n")
                .replace("\\t", "\t")
                .replace("\\\\", "\\")
            )
        else:
            inner = inner.replace("''", "'")
        return inner, True
    return value, False


def _strip_comment(value: str) -> str:
    quote: Optional[str] = None
    i = 0
    while i < len(value):
        ch = value[i]
        if quote:
            if ch == "\\" and quote == '"':
                i += 2
                continue
            if ch == quote:
                quote = None
        else:
            if ch in ('"', "'"):
                quote = ch
            elif ch == "#" and (i == 0 or value[i - 1] in " \t"):
                return value[:i].rstrip()
        i += 1
    return value.rstrip()


def _scalar(raw: str) -> str:
    value = raw.strip()
    if value.startswith("#"):
        return ""
    value = _strip_comment(value)
    unquoted, quoted = _strip_quotes(value)
    if quoted:
        return unquoted
    return unquoted


def parse_frontmatter(lines: Sequence[str]) -> Tuple[Dict[str, Any], List[str]]:
    """Parse a small, safe subset of YAML: scalars, block scalars, maps, lists.

    Returns (data, errors). It never evaluates anything and never imports a
    YAML library.
    """
    data: Dict[str, Any] = {}
    errors: List[str] = []
    i = 0
    n = len(lines)
    while i < n:
        raw = lines[i]
        if not raw.strip() or raw.lstrip().startswith("#"):
            i += 1
            continue
        if raw[0] in " \t":
            errors.append("line %d: unexpected indentation" % (i + 2))
            i += 1
            continue
        if ":" not in raw:
            errors.append("line %d: expected 'key: value'" % (i + 2))
            i += 1
            continue
        key, _, rest = raw.partition(":")
        key = key.strip()
        value_raw = rest.strip()
        if not key:
            errors.append("line %d: empty key" % (i + 2))
            i += 1
            continue
        block = _BLOCK_RE.match(value_raw)
        if block:
            style = block.group(1)
            chomp = block.group(2)
            collected: List[str] = []
            base_indent: Optional[int] = None
            j = i + 1
            while j < n:
                ln = lines[j]
                if not ln.strip():
                    collected.append("")
                    j += 1
                    continue
                indent = len(ln) - len(ln.lstrip(" "))
                if indent == 0:
                    break
                if base_indent is None:
                    base_indent = indent
                collected.append(ln[base_indent:] if indent >= base_indent else ln.lstrip())
                j += 1
            if chomp != "+":
                while collected and collected[-1] == "":
                    collected.pop()
            if style == "|":
                value = "\n".join(collected)
            else:
                parts: List[str] = []
                for ln in collected:
                    if ln == "":
                        parts.append("\n")
                    else:
                        if parts and parts[-1] not in ("\n", " "):
                            parts.append(" ")
                        parts.append(ln)
                value = "".join(parts)
            data[key] = value
            i = j
            continue
        if value_raw == "" or value_raw.startswith("#"):
            j = i + 1
            mapping: Dict[str, Any] = {}
            items: List[str] = []
            is_list = False
            base_indent: Optional[int] = None
            last_key: Optional[str] = None
            while j < n:
                ln = lines[j]
                if not ln.strip() or ln.lstrip().startswith("#"):
                    j += 1
                    continue
                if ln[0] not in " \t":
                    break
                stripped = ln.strip()
                indent = len(ln) - len(ln.lstrip(" \t"))
                if base_indent is None:
                    base_indent = indent
                if stripped.startswith("- ") or stripped == "-":
                    is_list = True
                    items.append(_scalar(stripped[1:].strip()))
                elif ":" in stripped:
                    if is_list:
                        errors.append("line %d: mixed list and mapping under '%s'" % (j + 2, key))
                    k2, _, v2 = stripped.partition(":")
                    k2 = k2.strip()
                    if indent > (base_indent or 0) and last_key is not None:
                        # A nested map: keep it as a map so validation can reject it.
                        if not isinstance(mapping.get(last_key), dict):
                            mapping[last_key] = {}
                        nested = mapping[last_key]
                        assert isinstance(nested, dict)
                        nested[k2] = _scalar(v2)
                    else:
                        mapping[k2] = _scalar(v2)
                        last_key = k2
                else:
                    errors.append("line %d: expected 'key: value' under '%s'" % (j + 2, key))
                j += 1
            if is_list:
                data[key] = items
            elif mapping:
                data[key] = mapping
            else:
                data[key] = None
            i = j
            continue
        data[key] = _scalar(value_raw)
        i += 1
    return data, errors


# ---------------------------------------------------------------------------
# Reference discovery
# ---------------------------------------------------------------------------

_MD_LINK_RE = re.compile(r"\[[^\]]*\]\(([^)\s]+)(?:\s+[\"'][^)]*[\"'])?\)")
_CODE_RE = re.compile(r"`([^`\n]+)`")
_PATHLIKE_RE = re.compile(
    r"(?:\./)?(?:[\w.-]+/)*[\w.-]+\.(?:py|md|sh|bash|js|mjs|ts|json|jsonl|ya?ml|txt|csv|tsv|html|css|toml|xml|sql|ps1|rb|go|rs|java|kt|pdf|png|jpe?g|svg|docx|xlsx)\b"
)


def _clean_ref(raw: str) -> Optional[str]:
    ref = raw.strip().strip("<>").split("#", 1)[0].split("?", 1)[0].strip()
    if not ref:
        return None
    if ref.startswith(("/", "~")) or re.match(r"^[a-zA-Z][a-zA-Z0-9+.-]*:", ref):
        return None
    if any(token in ref for token in ("*", "{", "}", "<", ">", "|", "…", "...")):
        return None
    if "$" in ref or " " in ref:
        return None
    if ".." in ref.split("/") or "SKILL_DIR" in ref:
        return None
    return ref[2:] if ref.startswith("./") else ref


_CONVENTIONAL_DIRS = ("scripts", "references", "assets")


def find_references(body: str, skill_dir: Path) -> Tuple[List[str], List[str], List[str]]:
    """Return (existing, missing, too_deep) relative paths mentioned in the body."""
    candidates: List[str] = []
    for match in _MD_LINK_RE.finditer(body):
        cleaned = _clean_ref(match.group(1))
        if cleaned:
            candidates.append(cleaned)
    for match in _CODE_RE.finditer(body):
        span = match.group(1).strip()
        cleaned = _clean_ref(span)
        if cleaned and _PATHLIKE_RE.fullmatch(cleaned):
            candidates.append(cleaned)
    # Bare paths in prose; strip URLs first so a link's path is not read twice.
    prose = re.sub(r"[a-zA-Z][a-zA-Z0-9+.-]*://\S+", " ", body)
    for match in _PATHLIKE_RE.finditer(prose):
        cleaned = _clean_ref(match.group(0))
        if cleaned and "/" in cleaned:
            candidates.append(cleaned)

    seen = set()
    existing: List[str] = []
    missing: List[str] = []
    too_deep: List[str] = []
    for ref in candidates:
        if ref in seen:
            continue
        seen.add(ref)
        target = skill_dir / ref
        if target.exists():
            existing.append(ref)
            if ref.count("/") >= 2:
                too_deep.append(ref)
        elif "/" in ref and ref.split("/")[0] in _CONVENTIONAL_DIRS:
            # Only flag paths inside the skill's conventional folders: bare filenames
            # and repo-relative paths are often inputs or outputs, not bundled files.
            missing.append(ref)
    return existing, missing, too_deep


# ---------------------------------------------------------------------------
# Validation
# ---------------------------------------------------------------------------

_NAME_RE = re.compile(r"^[a-z0-9-]+$")


def analyse_skill(path: Path) -> Skill:
    skill = Skill(path=path, directory=path.parent.name)
    try:
        text = path.read_text(encoding="utf-8")
    except (OSError, UnicodeDecodeError) as exc:
        skill.add("E000", "error", "cannot read SKILL.md: %s" % exc)
        return skill

    fm_lines, body_lines, fm_error = split_frontmatter(text)
    body = "\n".join(body_lines).strip("\n")
    skill.body = body
    skill.body_lines = len([ln for ln in body.splitlines() if ln.strip()])
    skill.body_tokens = estimate_tokens(body)

    if fm_error == "missing":
        skill.add("E001", "error", "SKILL.md must start with YAML frontmatter delimited by '---'")
        return skill
    if fm_error == "unclosed":
        skill.add("E002", "error", "frontmatter is not closed with '---'")
        return skill

    data, errors = parse_frontmatter(fm_lines or [])
    for err in errors:
        skill.add("E003", "error", "frontmatter syntax: %s" % err)
    skill.meta = data

    for key in data:
        if key not in ALLOWED_FIELDS:
            skill.add("W054", "warning", "unknown frontmatter field '%s'" % key)

    name = data.get("name")
    if name is None or (isinstance(name, str) and not name.strip()):
        skill.add("E010", "error", "missing required field 'name'")
    elif not isinstance(name, str):
        skill.add("E025", "error", "'name' must be a string")
    else:
        skill.name = name
        if len(name) > NAME_MAX:
            skill.add("E011", "error", "name is %d characters (max %d)" % (len(name), NAME_MAX))
        if not _NAME_RE.match(name):
            skill.add(
                "E012",
                "error",
                "name '%s' may only use lowercase letters, digits and hyphens" % name,
            )
        if name.startswith("-") or name.endswith("-"):
            skill.add("E013", "error", "name must not start or end with a hyphen")
        if "--" in name:
            skill.add("E014", "error", "name must not contain consecutive hyphens")
        if name != skill.directory:
            skill.add(
                "E015",
                "error",
                "name '%s' does not match its directory '%s'" % (name, skill.directory),
            )

    desc = data.get("description")
    if desc is None or (isinstance(desc, str) and not desc.strip()):
        skill.add("E020", "error", "missing required field 'description'")
    elif not isinstance(desc, str):
        skill.add("E025", "error", "'description' must be a string")
    else:
        skill.description = desc
        skill.description_chars = len(desc)
        if len(desc) > DESCRIPTION_MAX:
            skill.add(
                "E021",
                "error",
                "description is %d characters (max %d)" % (len(desc), DESCRIPTION_MAX),
            )
        if len(desc.strip()) < 40:
            skill.add(
                "W030",
                "warning",
                "description is only %d characters — too vague to trigger reliably" % len(desc.strip()),
            )
        lowered = desc.lower()
        if not any(cue in lowered for cue in TRIGGER_CUES):
            skill.add(
                "W031",
                "warning",
                "description has no when-to-use cue — add e.g. \"Use when the user ...\"",
            )

    compat = data.get("compatibility")
    if compat is not None:
        if not isinstance(compat, str):
            skill.add("E022", "error", "'compatibility' must be a string (max %d characters)" % COMPATIBILITY_MAX)
        elif len(compat) > COMPATIBILITY_MAX:
            skill.add(
                "E022",
                "error",
                "compatibility is %d characters (max %d)" % (len(compat), COMPATIBILITY_MAX),
            )

    metadata = data.get("metadata")
    if metadata is not None:
        if not isinstance(metadata, dict):
            skill.add("E023", "error", "'metadata' must be a map of string keys to string values")
        else:
            for k, v in metadata.items():
                if not isinstance(k, str) or not isinstance(v, str):
                    skill.add(
                        "E023",
                        "error",
                        "'metadata' entry '%s' must be a string key and string value" % k,
                    )

    allowed_tools = data.get("allowed-tools")
    if allowed_tools is not None and not isinstance(allowed_tools, str):
        skill.add("E024", "error", "'allowed-tools' must be a space-separated string")

    if skill.body_lines == 0:
        skill.add("W042", "warning", "SKILL.md has an empty body — add instructions after the frontmatter")
    else:
        if skill.body_lines > BODY_LINES_RECOMMENDED:
            skill.add(
                "W040",
                "warning",
                "body is %d lines (recommended under %d) — move detail into references/"
                % (skill.body_lines, BODY_LINES_RECOMMENDED),
            )
        if skill.body_tokens > BODY_TOKENS_RECOMMENDED:
            skill.add(
                "W041",
                "warning",
                "body is about %d tokens (recommended under %d) — move detail into references/"
                % (skill.body_tokens, BODY_TOKENS_RECOMMENDED),
            )

    existing, missing, too_deep = find_references(body, path.parent)
    skill.referenced_files = existing
    for ref in missing:
        skill.add("W050", "warning", "referenced file not found: %s" % ref)
    for ref in too_deep:
        skill.add("W051", "warning", "reference is more than one level deep: %s" % ref)

    meta_text = "%s\n%s" % (skill.name or "", skill.description or "")
    skill.meta_tokens = estimate_tokens(meta_text) if (skill.name or skill.description) else 0
    return skill


# ---------------------------------------------------------------------------
# Overlap and cross-skill checks
# ---------------------------------------------------------------------------

def _overlap_tokens(text: str) -> set:
    lowered = text.lower()
    words = set(re.findall(r"[a-z0-9][a-z0-9_-]+", lowered))
    words = {w for w in words if len(w) >= 2 and w not in STOPWORDS}
    cjk = set(re.findall(r"[\uac00-\ud7a3\u3040-\u30ff\u4e00-\u9fff]{2,}", text))
    return words | cjk


def jaccard(a: str, b: str) -> float:
    left = _overlap_tokens(a)
    right = _overlap_tokens(b)
    if not left or not right:
        return 0.0
    union = left | right
    if not union:
        return 0.0
    return len(left & right) / float(len(union))


def cross_checks(skills: List[Skill], overlap_threshold: float) -> None:
    # Duplicate names
    by_name: Dict[str, List[Skill]] = {}
    for skill in skills:
        if skill.name:
            by_name.setdefault(skill.name, []).append(skill)
    for name, group in by_name.items():
        if len(group) > 1:
            for skill in group:
                others = ", ".join(str(o.path) for o in group if o is not skill)
                skill.add("W053", "warning", "duplicate skill name '%s' (also in %s)" % (name, others))

    # Description overlap
    if overlap_threshold and overlap_threshold > 0:
        token_sets = [_overlap_tokens(s.description) if s.description else set() for s in skills]
        for i in range(len(skills)):
            for j in range(i + 1, len(skills)):
                a, b = skills[i], skills[j]
                left, right = token_sets[i], token_sets[j]
                if not left or not right:
                    continue
                union = left | right
                score = len(left & right) / float(len(union)) if union else 0.0
                if score >= overlap_threshold:
                    a.add(
                        "W052",
                        "warning",
                        "description overlaps %s by %d%% — competing triggers" % (b.label, round(score * 100)),
                    )
                    b.add(
                        "W052",
                        "warning",
                        "description overlaps %s by %d%% — competing triggers" % (a.label, round(score * 100)),
                    )


# ---------------------------------------------------------------------------
# Discovery
# ---------------------------------------------------------------------------

def discover(paths: Sequence[str]) -> Tuple[List[Path], List[str]]:
    """Return (skill files, problems)."""
    found: List[Path] = []
    problems: List[str] = []
    seen = set()
    for raw in paths:
        target = Path(raw)
        if not target.exists():
            problems.append("path does not exist: %s" % raw)
            continue
        if target.is_file():
            if target.name == "SKILL.md":
                key = target.resolve()
                if key not in seen:
                    seen.add(key)
                    found.append(target)
            else:
                problems.append("not a SKILL.md file: %s" % raw)
            continue
        for root, dirs, files in os.walk(target):
            dirs[:] = sorted(d for d in dirs if d not in SKIP_DIRS)
            if "SKILL.md" in files:
                candidate = Path(root) / "SKILL.md"
                key = candidate.resolve()
                if key not in seen:
                    seen.add(key)
                    found.append(candidate)
    found.sort(key=lambda p: str(p))
    return found, problems


def build_report(
    paths: Sequence[str],
    budget: int = DEFAULT_BUDGET,
    context_window: int = DEFAULT_CONTEXT_WINDOW,
    overlap_threshold: float = DEFAULT_OVERLAP,
) -> Tuple[Optional[Report], List[str]]:
    files, problems = discover(paths)
    if problems:
        return None, problems
    skills = [analyse_skill(path) for path in files]
    cross_checks(skills, overlap_threshold)
    global_findings: List[Finding] = []
    startup = sum(s.meta_tokens for s in skills)
    if budget and budget > 0 and startup > budget:
        global_findings.append(
            Finding(
                "W060",
                "warning",
                "startup metadata is about %d tokens — over the %d token budget" % (startup, budget),
            )
        )
    report = Report(
        version=__version__,
        skills=skills,
        global_findings=global_findings,
        budget=budget,
        context_window=context_window,
        overlap_threshold=overlap_threshold,
    )
    return report, []


# ---------------------------------------------------------------------------
# Rendering
# ---------------------------------------------------------------------------

class _Palette:
    def __init__(self, enabled: bool) -> None:
        self.enabled = enabled

    def _wrap(self, code: str, text: str) -> str:
        if not self.enabled:
            return text
        return "\x1b[%sm%s\x1b[0m" % (code, text)

    def dim(self, text: str) -> str:
        return self._wrap("2", text)

    def bold(self, text: str) -> str:
        return self._wrap("1", text)

    def green(self, text: str) -> str:
        return self._wrap("32", text)

    def yellow(self, text: str) -> str:
        return self._wrap("33", text)

    def red(self, text: str) -> str:
        return self._wrap("31", text)

    def cyan(self, text: str) -> str:
        return self._wrap("36", text)

    def status(self, value: str) -> str:
        if value == "PASS":
            return self.green(value)
        if value == "WARN":
            return self.yellow(value)
        return self.red(value)


def _use_color(mode: str) -> bool:
    if mode == "never":
        return False
    if mode == "always":
        return True
    if os.environ.get("NO_COLOR"):
        return False
    return sys.stdout.isatty()


def render_text(report: Report, color: bool = False) -> str:
    pal = _Palette(color)
    out: List[str] = []
    count = len(report.skills)
    startup = report.startup_tokens
    budget_txt = "budget %s" % format(report.budget, ",") if report.budget > 0 else "no budget"
    window_txt = "window %s" % format(report.context_window, ",") if report.context_window > 0 else ""
    share = []
    if report.budget > 0:
        share.append("%.1f%% of %s" % (100.0 * startup / report.budget, budget_txt))
    if report.context_window > 0:
        share.append("%.2f%% of %s" % (100.0 * startup / report.context_window, window_txt))
    share_txt = (" (" + " · ".join(share) + ")") if share else ""
    out.append(
        "%s %s · %d skill%s · startup metadata ≈ %s tokens%s"
        % (
            pal.bold("skillweight"),
            report.version,
            count,
            "" if count == 1 else "s",
            pal.cyan(format(startup, ",")),
            share_txt,
        )
    )
    out.append("")

    header = ["#", "Skill", "Status", "Meta", "Body", "Lines"]
    rows: List[List[str]] = []
    for idx, skill in enumerate(report.skills, 1):
        rows.append(
            [
                str(idx),
                skill.label,
                skill.status,
                format(skill.meta_tokens, ","),
                format(skill.body_tokens, ","),
                str(skill.body_lines),
            ]
        )
    widths = [len(h) for h in header]
    for row in rows:
        for i, cell in enumerate(row):
            widths[i] = max(widths[i], len(cell))
    fmt = "  ".join("%%-%ds" % w for w in widths)
    out.append("  " + (fmt % tuple(header)).rstrip())
    out.append("  " + fmt % tuple("-" * w for w in widths))
    for row in rows:
        coloured = list(row)
        # Pad before colouring so ANSI escapes do not shift the columns.
        coloured[2] = pal.status(row[2].ljust(widths[2]))
        out.append("  " + (fmt % tuple(coloured)).rstrip())
    out.append("")

    findings: List[Tuple[str, Finding]] = []
    for skill in report.skills:
        for finding in skill.findings:
            findings.append((skill.label, finding))
    for finding in report.global_findings:
        findings.append(("all skills", finding))

    if findings:
        out.append(pal.bold("Findings"))
        width = max(len(label) for label, _ in findings)
        for label, finding in findings:
            sev = finding.severity.upper()
            if finding.severity == "error":
                sev_txt = pal.red(sev)
            elif finding.severity == "warning":
                sev_txt = pal.yellow(sev)
            else:
                sev_txt = pal.dim(sev)
            pad = " " * max(0, width - len(label))
            out.append("  %s%s  %-5s %s  %s" % (label, pad, sev, finding.code, finding.message))
        out.append("")

    passed = sum(1 for s in report.skills if s.status == "PASS")
    warned = sum(1 for s in report.skills if s.status == "WARN")
    errored = sum(1 for s in report.skills if s.status == "ERROR")
    summary = "%d pass · %d warn · %d error" % (passed, warned, errored)
    out.append(
        "%s · body (on activation) ≈ %s tokens across %d skill%s"
        % (summary, format(report.body_tokens, ","), count, "" if count == 1 else "s")
    )
    return "\n".join(out)


def render_json(report: Report) -> str:
    return json.dumps(report.to_dict(), ensure_ascii=False, indent=2)


# ---------------------------------------------------------------------------
# CLI
# ---------------------------------------------------------------------------

def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="skillweight",
        description=(
            "Weigh the context cost of your Agent Skills: check every SKILL.md against the "
            "Agent Skills specification, estimate startup / activation tokens, and flag "
            "descriptions that overlap."
        ),
        epilog=(
            "Examples:\n"
            "  skillweight .\n"
            "  skillweight ~/.claude/skills --budget 2000\n"
            "  skillweight skills --json > skillweight.json\n"
            "\n"
            "Exit codes: 0 clean (warnings allowed), 1 errors (or warnings with --strict), "
            "2 usage error."
        ),
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    parser.add_argument("paths", nargs="*", default=["."], help="directories or SKILL.md files to scan (default: .)")
    parser.add_argument(
        "--budget",
        type=int,
        default=DEFAULT_BUDGET,
        help="startup metadata token budget (default: %d; 0 disables)" % DEFAULT_BUDGET,
    )
    parser.add_argument(
        "--context-window",
        type=int,
        default=DEFAULT_CONTEXT_WINDOW,
        help="context window size used for the share line (default: %d; 0 disables)" % DEFAULT_CONTEXT_WINDOW,
    )
    parser.add_argument(
        "--overlap",
        type=float,
        default=DEFAULT_OVERLAP,
        metavar="FLOAT",
        help="description similarity threshold 0..1 (default: %.2f; 0 disables)" % DEFAULT_OVERLAP,
    )
    parser.add_argument("--strict", action="store_true", help="treat warnings as errors for the exit code")
    parser.add_argument("--json", action="store_true", help="print a machine-readable JSON report")
    parser.add_argument(
        "--color",
        choices=("auto", "always", "never"),
        default="auto",
        help="colorize output (default: auto)",
    )
    parser.add_argument("--version", action="version", version="skillweight %s" % __version__)
    return parser


def main(argv: Optional[Sequence[str]] = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    if args.budget < 0:
        parser.error("--budget must be 0 or greater")
    if args.context_window < 0:
        parser.error("--context-window must be 0 or greater")
    if not (0.0 <= args.overlap <= 1.0):
        parser.error("--overlap must be between 0 and 1")

    report, problems = build_report(
        args.paths,
        budget=args.budget,
        context_window=args.context_window,
        overlap_threshold=args.overlap,
    )
    if report is None:
        for problem in problems:
            print("skillweight: %s" % problem, file=sys.stderr)
        return EXIT_USAGE

    if not report.skills:
        if args.json:
            print(render_json(report))
        else:
            print("skillweight: no SKILL.md found under %s" % ", ".join(args.paths), file=sys.stderr)
        return EXIT_FINDINGS

    if args.json:
        print(render_json(report))
    else:
        print(render_text(report, color=_use_color(args.color)))

    if report.errors:
        return EXIT_FINDINGS
    if args.strict and report.warnings:
        return EXIT_FINDINGS
    return EXIT_OK


if __name__ == "__main__":
    sys.exit(main())
