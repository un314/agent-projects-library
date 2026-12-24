#!/usr/bin/env python3
"""Print this week's commits (Monday 00:00 to now) as one line each."""

import datetime
import subprocess


def monday() -> str:
    today = datetime.date.today()
    start = today - datetime.timedelta(days=today.weekday())
    return start.isoformat() + " 00:00"


def main() -> int:
    out = subprocess.run(
        ["git", "log", "--no-merges", "--since=" + monday(), "--pretty=format:%ad %s", "--date=short"],
        capture_output=True,
        text=True,
        check=False,
    )
    for line in out.stdout.splitlines():
        if line.strip():
            print(line)
    return out.returncode


if __name__ == "__main__":
    raise SystemExit(main())
