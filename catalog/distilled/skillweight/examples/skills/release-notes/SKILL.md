---
name: release-notes
description: Write a release notes entry from git commit history, grouped by change type. Use when the user asks for release notes or a changelog entry summarizing what changed since the last tag.
license: MIT
metadata:
  author: skillweight-examples
  version: "1.0"
---

# Release notes

Draft a reader-facing release note from the commits between two refs.

## Steps

1. Ask for the previous tag if it is not obvious from `git describe --tags --abbrev=0`.
2. Collect commits with `scripts/collect_commits.py`.
3. Classify each commit as `New`, `Improved`, `Fixed`, or `Breaking`.
4. Rewrite the subject lines for readers following the tone in `references/style-guide.md`.
5. End with a short "Upgrade notes" section when a breaking change is present.

## Rules

- Keep the note under 150 words unless the release touches many features.
- Never list internal refactors that the reader cannot see.
