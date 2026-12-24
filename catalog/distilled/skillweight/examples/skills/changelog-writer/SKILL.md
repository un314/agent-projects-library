---
name: changelog-writer
description: Turn git commit history into a clear, grouped changelog entry for a release. Use when the user asks for a changelog, release notes, or a summary of what changed since the last tag.
license: MIT
metadata:
  author: skillweight-examples
  version: "1.0"
---

# Changelog writer

Summarise the commits since the previous tag as one release entry.

## Steps

1. Find the previous tag with `git describe --tags --abbrev=0`.
2. Read commits in the range `PREVIOUS_TAG..HEAD` with `scripts/collect_commits.py`.
3. Group the commits under `Added`, `Changed`, `Fixed`, and `Removed`.
4. Write one line per user-visible change. Skip merge commits and version bumps.
5. Prefix the entry with the new version and today's date.

## Rules

- Describe the effect on the user, not the file that changed.
- Link pull request numbers at the end of each line when they are present.
- Never invent a change that is not in the commit range.
