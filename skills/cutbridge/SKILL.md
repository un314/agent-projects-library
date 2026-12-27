---
name: cutbridge
version: 0.3.0
description: Bidirectional NLE timeline converter, Exact Rational Frame-Rate Conform Engine, Frame-Accurate Timeline Ripple Edit, Pre-Delivery Linter, Programmatic Transform/Concat/Batch pipeline, Fidelity Doctor, Media Relinker, ASS/SRT/VTT subtitle injector, Resolve Marker CSV tool, and cross-format visual `git diff` engine (`capcut`/`jianying`, DaVinci Resolve & Final Cut Pro `fcpxml` v1.10, Adobe Premiere Pro `xmeml` v4, OpenTimelineIO `.otio`, CMX 3600 `.edl`, `shot-manifest.json` v1.0, and SRT/VTT/ASS subtitles) with an 11-tool local stdio MCP server (`cutbridge mcp`). Use when converting CapCut/剪映 drafts to Resolve/Premiere/FCP, conforming frame rates across 23.976/24/25/29.97/30/50/59.94/60fps with zero A/V drift, performing timeline ripple insert/delete edits across tracks, linting timelines before delivery, reframing 16:9→9:16, concatenating or batch-converting timelines, injecting SRT/VTT/ASS subtitles, exporting/importing Resolve Marker CSVs, or running `git diff` across two video timelines.
---

# CutBridge v0.3.0 — Pandoc + `git diff` + Conform/Ripple + Pre-Delivery Linter for Video Timelines

CutBridge (MIT, pure TypeScript, zero native addons) converts video timelines bidirectionally across 6 NLE formats + SRT/VTT/ASS subtitles, conforms frame rates with exact BigInt rational frame-grid quantization and zero A/V drift (`cutbridge conform`), performs frame-accurate multi-track ripple insert & ripple delete edits (`cutbridge ripple`), preserves keyframes/crops/audio-fades/transitions and synthesizes DaVinci Resolve Reel Names, lints timelines for pre-delivery defects, programmatically transforms/concatenates/batch-converts timelines, and computes cross-format visual `git diff` reports — 100% locally.

## Quick Setup (Homebrew or Zero-Clone 11-Tool MCP)

```bash
# Install via Homebrew (macOS / Linux)
brew install xixihhhh/tap/cutbridge

# Claude Code (zero-clone tarball)
claude mcp add cutbridge -- npx -y --package https://github.com/xixihhhh/cutbridge/releases/download/v0.3.0/cutbridge-0.3.0.tgz cutbridge mcp

# OpenAI Codex CLI (zero-clone tarball)
codex mcp add cutbridge -- npx -y --package https://github.com/xixihhhh/cutbridge/releases/download/v0.3.0/cutbridge-0.3.0.tgz cutbridge mcp
```

## 11 Composable MCP Tools

1. **`inspect_timeline`** — Parse any timeline file or CapCut/Jianying draft folder (`inputPath` or raw `content`) and return tracks, clips, exact rational frame rate, duration timecode, synthesized Reel Names, subtitle/marker counts, and a Conversion Fidelity Doctor audit against `targetFormat`.
2. **`convert_timeline`** — Convert bidirectionally (`capcut`, `fcpxml`, `xmeml`, `otio`, `edl`, `manifest`, `srt`, `vtt`, `ass`), preserving keyframes, crops, audio fades, transitions, and Resolve Reel Names, injecting timecoded `[CutBridge]` downgrade markers, and supporting `--relink` + `--tc-offset`.
3. **`conform_timeline`** — Conform any timeline's frame rate (`23.976`, `24`, `25`, `29.97`, `30`, `50`, `59.94`, `60`, or FCPXML rational strings like `1001/24000s`, `1001/30000s`, `1001/60000s`) with exact frame-grid quantization across clips, keyframes, transitions, markers, subtitles, and assets — guaranteeing 0.00ms A/V drift and returning structured drift diagnostics.
4. **`ripple_timeline`** — Perform a frame-accurate ripple gap insert (`deltaSec > 0`) or ripple delete (`deltaSec < 0` over `[atSec, atSec + |deltaSec|]`) across video, overlay, audio, voiceover, BGM, subtitle, and marker tracks, splitting or trimming spanning clips cleanly and keeping all timestamps `>= 0`.
5. **`diff_timelines`** — Semantic cross-format `git diff` between any two timelines (`oldPath`, `newPath`) with optional self-contained visual HTML report (`htmlOutputPath`).
6. **`extract_subtitles`** — Extract clean `.srt`, `.vtt`, or `.ass` (styled) subtitles from any supported NLE timeline.
7. **`scan_local_drafts`** — Auto-discover local macOS/Windows CapCut & Jianying Desktop draft directories and report plaintext vs encrypted (`template.json` fallback) status.
8. **`lint_timeline`** — Deterministic pre-delivery NLE linter catching 1–3 frame flash gaps/black frames, same-track overlaps, out-of-bounds source trims, mixed frame-rate mismatches, muted master tracks, offline media paths, and unreadable subtitle CPS (`>25 chars/sec`) or flash captions (`<0.6s`).
9. **`transform_timeline`** — Programmatically conform FPS, reframe aspect ratio (`16:9 → 9:16` `fill` / `letterbox`), auto-ripple-delete gaps, and isolate/strip tracks (`onlyTracks` / `excludeTracks`).
10. **`concat_timelines`** — Merge 2+ timelines end-to-end with exact rational timecode recalculation, automatic FPS conform, and optional chapter markers.
11. **`inject_subtitles`** — Inject or append `.srt`, `.vtt`, or `.ass` subtitles directly into CapCut, FCPXML, Premiere xmeml, OTIO, or `shot-manifest.json`.

## CLI Cheat Sheet

```bash
cutbridge --version
cutbridge scan
cutbridge inspect ./my-capcut-draft --to fcpxml
cutbridge conform ./resolve.fcpxml --fps 24 -o ./resolve-24p.fcpxml --json
cutbridge conform ./resolve-24p.fcpxml --fps 29.97 -o ./premiere-2997.xml --json
cutbridge ripple ./resolve.fcpxml --at 5.0 --delta +2.5 -o ./inserted.fcpxml --json
cutbridge ripple ./resolve.fcpxml --at 4.5 --delta -3.0 -o ./trimmed.fcpxml --json
cutbridge lint ./resolve.fcpxml --check-media --strict
cutbridge convert ./my-capcut-draft --to fcpxml -o ./resolve.fcpxml --relink ./footage
cutbridge transform ./resolve.fcpxml --fps 30 --aspect 9:16 --reframe fill --ripple-gaps --only video,subtitle -o ./vertical.fcpxml
cutbridge concat ./part1.fcpxml ./part2.fcpxml --gap 0.5 -o ./merged.fcpxml
cutbridge batch ./drafts-dir --to fcpxml --out-dir ./resolve-exports --lint
cutbridge subtitles ./my-capcut-draft --format ass -o ./captions.ass
cutbridge inject-subs ./resolve.fcpxml ./captions.ass -o ./subtitled.fcpxml
cutbridge markers export ./resolve.fcpxml -o ./markers.csv
cutbridge markers import ./my-capcut-draft ./markers.csv --to fcpxml -o ./marked.fcpxml
cutbridge diff ./draft-v1 ./edited-resolve.fcpxml --html ./diff.html
cutbridge ui --port 7878
```

## Operational Guardrails

- **Always run `lint_timeline` or `inspect_timeline`** before handing off a converted, conformed, or rippled timeline to DaVinci Resolve / Premiere so flash gaps, clip overlaps, offline paths, or fast captions are fixed proactively.
- **Never silently overwrite an existing CapCut/Jianying draft folder** — always write converted CapCut drafts to a new output directory.
- **Encrypted CapCut 6.x+ drafts**: If `scan_local_drafts` reports `encrypted` without a `template.json` fallback, share the actionable recovery guidance rather than fabricating timeline JSON.
- **Cross-repo handoffs**: `manifest` (`shot-manifest.json` v1.0) connects directly with `xixihhhh/hotclip`, `xixihhhh/clipforge`, and `xixihhhh/ai-short-drama-skill`.
