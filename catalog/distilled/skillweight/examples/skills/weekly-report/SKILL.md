---
name: weekly-report
description: Build a weekly work report from local git commits and notes. Use when the user asks for a weekly report, a progress summary for their manager, or wants to know what they did this week.
license: MIT
compatibility: Requires git and Python 3.9+
metadata:
  author: skillweight-examples
  version: "1.0"
---

# Weekly report

Collect this week's work from local sources and lay it out as a short report.

## Steps

1. Ask for the repository list when the user works across several projects.
2. Run `scripts/summarize.py` from the repository root to gather commits for the week.
3. Merge in any notes the user pastes and drop duplicates.
4. Group the result as `Delivered`, `In progress`, and `Blocked`.
5. Keep the report to one page; put the commit list under a collapsible details block.

## Rules

- Do not include commit messages that only bump versions.
- If the week has no commits, say so plainly instead of padding the report.
- Use the metric glossary in `references/metrics.md` when a number is ambiguous.
