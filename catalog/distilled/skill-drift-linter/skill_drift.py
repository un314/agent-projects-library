#!/usr/bin/env python3
"""Compare an installed skill folder with its source and classify the drift. Standard library only.

  python drift.py <installed-skill-dir> <source-skill-dir> [--taban-ref REF | --taban DIR] [--fark] [--json]

Classes (exit code 0 only for `ayni`):
  ayni           installed == source (CRLF, trailing blanks and the SKILL.md `name:` line are ignored)
  guvenli        installed == base version, source is newer: no local edits, safe to update
  yardimci       SKILL.md equal, only helper files (scripts/, references/ ...) differ
  yerel-degisik  local edits (or no base version to prove otherwise): read the diff before updating
  kaynaksiz      the source folder has no SKILL.md (exit 2)
Base version: `--taban DIR` (a folder) or `--taban-ref REF` (a git ref of the repository that holds the source folder).
Nothing is written or deleted; this only reads.
"""
import argparse
import difflib
import io
import json
import re
import subprocess
import sys
import tempfile
import zipfile
from pathlib import Path

__version__ = "1.0.0"

TEXT = {".md", ".txt", ".py", ".js", ".ts", ".sh", ".ps1", ".json", ".jsonl", ".yaml", ".yml", ".toml", ".svg", ".html", ".css"}
SKIP = {".git", "__pycache__", "node_modules"}


def collect(root):
    root = Path(root)
    return {p.relative_to(root).as_posix(): p for p in sorted(root.rglob("*"))
            if p.is_file() and not SKIP & set(p.relative_to(root).parts) and not p.name.endswith(".pyc")}


def norm(path, rel):
    data = path.read_bytes()
    if path.suffix.lower() not in TEXT:
        return data
    text = data.decode("utf-8-sig", errors="replace").replace("\r\n", "\n")
    if rel == "SKILL.md":
        text = re.sub(r"(?m)^name:.*$", "name:", text, count=1)
    return "\n".join(line.rstrip() for line in text.split("\n")).strip().encode("utf-8")


def compare(a, b):
    """{'same': [...], 'changed': [...], 'only_a': [...], 'only_b': [...]} for two folders."""
    fa, fb = collect(a), collect(b)
    return {"same": [r for r in fa if r in fb and norm(fa[r], r) == norm(fb[r], r)],
            "changed": [r for r in fa if r in fb and norm(fa[r], r) != norm(fb[r], r)],
            "only_a": [r for r in fa if r not in fb], "only_b": [r for r in fb if r not in fa]}


def identical(c):
    return not (c["changed"] or c["only_a"] or c["only_b"])


def git(*args, cwd, binary=False):
    r = subprocess.run(["git", *args], cwd=cwd, capture_output=True)
    if r.returncode != 0:
        raise RuntimeError(r.stderr.decode("utf-8", "replace").strip() or "git failed")
    return r.stdout if binary else r.stdout.decode("utf-8", "replace").strip()


def base_from_ref(source, ref, out):
    """Extract the source folder as it was at `ref` into `out`."""
    top = Path(git("rev-parse", "--show-toplevel", cwd=source))
    rel = Path(source).resolve().relative_to(top.resolve()).as_posix()
    data = git("archive", "--format=zip", ref, "--", rel or ".", cwd=top, binary=True)
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        for info in z.infolist():
            if info.is_dir() or not info.filename.startswith(rel + "/" if rel else ""):
                continue
            dest = Path(out) / info.filename[len(rel) + 1:] if rel else Path(out) / info.filename
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(z.read(info))
    return Path(out)


def classify(installed, source, base=None):
    if not (Path(source) / "SKILL.md").is_file():
        return "kaynaksiz", None
    c = compare(installed, source)
    if identical(c):
        return "ayni", c
    if base is not None and identical(compare(installed, base)):
        return "guvenli", c
    if "SKILL.md" in c["same"]:
        return "yardimci", c
    return "yerel-degisik", c


def diff_text(installed, source, c):
    out = []
    for rel in c["changed"]:
        a = norm(Path(installed) / rel, rel).decode("utf-8", "replace").split("\n")
        b = norm(Path(source) / rel, rel).decode("utf-8", "replace").split("\n")
        out += list(difflib.unified_diff(a, b, f"installed/{rel}", f"source/{rel}", lineterm="", n=1))
    return "\n".join(out)


def summary(cls, c):
    if c is None:
        return cls
    return (f"{cls}: {len(c['same'])} same, {len(c['changed'])} changed, "
            f"{len(c['only_a'])} only in installed, {len(c['only_b'])} only in source")


def main(argv=None):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("installed")
    ap.add_argument("source")
    ap.add_argument("--taban", help="folder with the base version")
    ap.add_argument("--taban-ref", help="git ref of the source repository to use as base version")
    ap.add_argument("--fark", action="store_true", help="print unified diff of changed files")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--version", action="version", version=__version__)
    a = ap.parse_args(argv)
    for p in (a.installed, a.source):
        if not Path(p).is_dir():
            print(f"error: not a folder: {p}", file=sys.stderr)
            return 2
    with tempfile.TemporaryDirectory() as tmp:
        base = Path(a.taban) if a.taban else None
        if a.taban_ref:
            try:
                base = base_from_ref(a.source, a.taban_ref, Path(tmp) / "base")
            except (RuntimeError, ValueError, OSError, zipfile.BadZipFile) as e:
                print(f"error: base version unavailable: {e}", file=sys.stderr)
                return 2
        cls, c = classify(a.installed, a.source, base)
    if a.json:
        print(json.dumps({"class": cls, **(c or {})}, ensure_ascii=False))
    else:
        print(summary(cls, c))
        if c:
            for label, key in (("changed", "changed"), ("only in installed", "only_a"), ("only in source", "only_b")):
                for rel in c[key]:
                    print(f"  {label}: {rel}")
            if a.fark and c["changed"]:
                print(diff_text(a.installed, a.source, c))
    return 2 if cls == "kaynaksiz" else (0 if cls == "ayni" else 1)


if __name__ == "__main__":
    sys.exit(main())
