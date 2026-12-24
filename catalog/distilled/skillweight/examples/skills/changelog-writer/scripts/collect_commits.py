#!/usr/bin/env python3
"""List commits since a git tag as one line each: <short sha> <subject>."""

import subprocess
import sys


def main() -> int:
    since = sys.argv[1] if len(sys.argv) > 1 else "HEAD~20"
    out = subprocess.run(
        ["git", "log", "--no-merges", "--pretty=format:%h %s", "%s..HEAD" % since],
        capture_output=True,
        text=True,
        check=False,
    )
    if out.returncode != 0:
        sys.stderr.write(out.stderr)
        return out.returncode
    for line in out.stdout.splitlines():
        if line.strip():
            print(line)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
