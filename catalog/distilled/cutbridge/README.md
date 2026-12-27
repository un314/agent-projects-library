<!-- Open AI Video Suite · CutBridge -->
<div align="center">

**Open AI Video Suite**: [Hub](https://xixihhhh.github.io/) · **CutBridge (NLE Bridge, Linter & Diff)** · [HotClip (AI Clipper)](https://github.com/xixihhhh/hotclip) · [ClipForge (Commerce Video Factory)](https://github.com/xixihhhh/clipforge) · [Dramake (Short-Drama Director)](https://github.com/xixihhhh/ai-short-drama-skill)

<a href="https://xixihhhh.github.io/cutbridge/">
  <img src="docs/assets/social-preview.png" alt="CutBridge v0.3.0 — Pandoc + git diff + Conform/Ripple + Pre-Delivery Linter for Video Timelines" width="100%" />
</a>

# CutBridge

**Pandoc + `git diff` + Conform/Ripple + Pre-Delivery Linter for Video Timelines — Escape CapCut / 剪映 Pro paywalls in 3 seconds & bridge AI video agents to every NLE.**

[English](README.md) | [简体中文](README.zh-CN.md)

[Website](https://xixihhhh.github.io/cutbridge/) · [Live Interactive Diff Demo](https://xixihhhh.github.io/cutbridge/demo-diff.html) · [Agent Skill](skills/cutbridge/SKILL.md) · [Security](SECURITY.md) · [Discussions](https://github.com/xixihhhh/cutbridge/discussions)

<p>
  <a href="https://github.com/xixihhhh/cutbridge/actions/workflows/ci.yml"><img src="https://github.com/xixihhhh/cutbridge/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <a href="https://github.com/xixihhhh/cutbridge/releases/latest"><img src="https://img.shields.io/github/v/release/xixihhhh/cutbridge?color=F97316&labelColor=16161A" alt="Release" /></a>
  <img src="https://img.shields.io/badge/node-%3E%3D20-3A9E78?labelColor=16161A" alt="Node 20+" />
  <img src="https://img.shields.io/badge/native%20addons-0-27272A?labelColor=16161A" alt="Zero Native Addons" />
  <img src="https://img.shields.io/badge/MCP%20tools-11-F97316?labelColor=16161A" alt="11 MCP Tools" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-3F3F46?labelColor=16161A" alt="MIT License" /></a>
</p>

</div>

---

## What's New in `v0.3.0`

- **Exact Rational Frame-Rate Conform Engine (`cutbridge conform <in> --fps 24|25|29.97|30|50|60 -o <out>`)**: Precisely re-times every clip start/duration/in/out, keyframe timestamp, transition duration, audio fade, marker, subtitle cue, asset duration/fps, and sequence timecode across integer and NTSC rational timebases (`1001/24000s`, `1001/30000s`, `1001/60000s`, CapCut microseconds, Premiere frames) with exact frame-grid quantization, **0.00ms A/V drift**, auto-detected output format from `-o` extension, and structured `--json` drift diagnostics.
- **Frame-Accurate Timeline Ripple Edit (`cutbridge ripple <in> --at <sec> --delta <+sec|-sec> -o <out>`)**: Inserts gaps (`+sec`) or performs ripple deletes (`-sec`) across video, overlay, audio, voiceover, BGM, subtitle, and marker tracks simultaneously — leaving earlier clips untouched, shifting downstream tracks in lockstep, cleanly splitting or trimming spanning clips (preserving source ranges, keyframes, fades & transitions), dropping fully-covered clips, and clamping `>= 0` with zero negative durations.
- **Expanded 11-Tool Stdio MCP Server (`cutbridge mcp`)**: Added `conform_timeline` and `ripple_timeline` with full input validation and structured outputs alongside `inspect_timeline`, `convert_timeline`, `diff_timelines`, `lint_timeline`, `transform_timeline`, `concat_timelines`, `extract_subtitles`, `inject_subtitles`, and `scan_local_drafts`.
- **Homebrew Distribution**: Install directly via `brew install xixihhhh/tap/cutbridge` (or run zero-clone via the `v0.3.0` GitHub Release tarball).
- **Everything from `v0.2.0`**: Keyframes/crops/audio fades & deterministic DaVinci Resolve Reel Name synthesis, Pre-Delivery NLE Linter (`cutbridge lint`), programmatic `transform`/`concat`/`batch`, SRT/VTT/ASS subtitle injection, Resolve Marker CSV round-trip, and Cinema Grading Suite Web Studio (`cutbridge ui`).

---

## Cinema Grading Suite Studio & Visual Diff

### Local Visual Timeline Studio, Pre-Delivery Linter & 1-Click Converter (`cutbridge ui`)
<p align="center">
  <img src="docs/assets/demo.gif" alt="CutBridge v0.3.0 Cinema Grading Suite live walkthrough — scrubbing orange playhead across timeline, toggling Lint Overlay, zooming ruler, Subtitles table & Visual Diff" width="100%" />
</p>
<p align="center"><sub>Real interactive recording of <code>cutbridge ui</code> on <code>examples/sample-capcut-draft</code>: Playhead Scrubbing → Pre-Delivery Lint Overlay → Ruler Zoom → Editable Subtitles Table (CPS) → Cross-Format Visual Diff. (<a href="docs/assets/timeline-inspector.png">Static high-res capture</a>)</sub></p>

### Cross-Format Visual Timeline `git diff` (`cutbridge diff capcut-draft/ resolve-v2.fcpxml --html diff.html`)
<p align="center">
  <a href="https://xixihhhh.github.io/cutbridge/demo-diff.html">
    <img src="docs/assets/timeline-diff.png" alt="CutBridge Visual Timeline Diff comparing a CapCut draft against an edited DaVinci Resolve FCPXML" width="100%" />
  </a>
</p>
<p align="center"><sub>▶ <a href="https://xixihhhh.github.io/cutbridge/demo-diff.html">Open the live interactive Visual Diff Demo</a> (Graphite Dark + Light Alabaster toggle, zero CDN, 100% self-contained HTML)</sub></p>

---

## Install & Quick Start

### Install via Homebrew (macOS / Linux)

```bash
brew install xixihhhh/tap/cutbridge
cutbridge --version
```

### Or Run Zero-Clone from the `v0.3.0` Release Tarball

```bash
# 1. Auto-discover local macOS / Windows CapCut & 剪映 Desktop drafts
npx -y --package https://github.com/xixihhhh/cutbridge/releases/download/v0.3.0/cutbridge-0.3.0.tgz cutbridge scan

# 2. Convert a CapCut / 剪映 draft to DaVinci Resolve FCPXML v1.10 (with Reel Names & downgrade markers)
npx -y --package https://github.com/xixihhhh/cutbridge/releases/download/v0.3.0/cutbridge-0.3.0.tgz cutbridge convert ./examples/sample-capcut-draft --to fcpxml -o ./resolve.fcpxml

# 3. Exact rational frame-rate conform (24 / 25 / 29.97 / 30 / 50 / 60 / 1001/24000s) with zero A/V drift
npx -y --package https://github.com/xixihhhh/cutbridge/releases/download/v0.3.0/cutbridge-0.3.0.tgz cutbridge conform ./resolve.fcpxml --fps 24 -o ./resolve-24p.fcpxml --json
npx -y --package https://github.com/xixihhhh/cutbridge/releases/download/v0.3.0/cutbridge-0.3.0.tgz cutbridge conform ./resolve-24p.fcpxml --fps 29.97 -o ./premiere-2997.xml --json

# 4. Frame-accurate timeline ripple edit (insert +2.5s gap or ripple-delete -3.0s across all tracks)
npx -y --package https://github.com/xixihhhh/cutbridge/releases/download/v0.3.0/cutbridge-0.3.0.tgz cutbridge ripple ./resolve.fcpxml --at 5.0 --delta +2.5 -o ./inserted.fcpxml
npx -y --package https://github.com/xixihhhh/cutbridge/releases/download/v0.3.0/cutbridge-0.3.0.tgz cutbridge ripple ./resolve.fcpxml --at 4.5 --delta -3.0 -o ./trimmed.fcpxml --json

# 5. Run the deterministic Pre-Delivery Linter before export
npx -y --package https://github.com/xixihhhh/cutbridge/releases/download/v0.3.0/cutbridge-0.3.0.tgz cutbridge lint ./resolve.fcpxml --check-media --strict

# 6. Programmatically reframe 16:9 → 9:16, ripple-delete gaps, concat, or batch-convert
npx -y --package https://github.com/xixihhhh/cutbridge/releases/download/v0.3.0/cutbridge-0.3.0.tgz cutbridge transform ./resolve.fcpxml --fps 30 --aspect 9:16 --reframe fill --ripple-gaps --only video,subtitle -o ./vertical.fcpxml
npx -y --package https://github.com/xixihhhh/cutbridge/releases/download/v0.3.0/cutbridge-0.3.0.tgz cutbridge concat ./part1.fcpxml ./part2.fcpxml --gap 0.5 -o ./merged.fcpxml
npx -y --package https://github.com/xixihhhh/cutbridge/releases/download/v0.3.0/cutbridge-0.3.0.tgz cutbridge batch ./my-drafts --to fcpxml --out-dir ./resolve-exports --lint

# 7. Extract or inject SRT / WebVTT / ASS subtitles & round-trip Resolve Marker CSV
npx -y --package https://github.com/xixihhhh/cutbridge/releases/download/v0.3.0/cutbridge-0.3.0.tgz cutbridge subtitles ./examples/sample-capcut-draft --format ass -o ./captions.ass
npx -y --package https://github.com/xixihhhh/cutbridge/releases/download/v0.3.0/cutbridge-0.3.0.tgz cutbridge inject-subs ./resolve.fcpxml ./captions.ass -o ./subtitled.fcpxml
npx -y --package https://github.com/xixihhhh/cutbridge/releases/download/v0.3.0/cutbridge-0.3.0.tgz cutbridge markers export ./resolve.fcpxml -o ./markers.csv

# 8. Cross-format visual git diff & local Cinema Grading Suite Studio
npx -y --package https://github.com/xixihhhh/cutbridge/releases/download/v0.3.0/cutbridge-0.3.0.tgz cutbridge diff ./examples/sample-capcut-draft ./examples/sample-edited.fcpxml --html ./diff.html
npx -y --package https://github.com/xixihhhh/cutbridge/releases/download/v0.3.0/cutbridge-0.3.0.tgz cutbridge ui
```

> Or run directly from the latest GitHub Release tarball without cloning:
> ```bash
> npx -y --package https://github.com/xixihhhh/cutbridge/releases/download/v0.3.0/cutbridge-0.3.0.tgz cutbridge --help
> ```

---

## Supported Format Matrix (100% Bidirectional)

| Format | CLI Flag (`--to` / `--from`) | Read | Write | Multi-Track | Keyframes / Crop / Fades | Reel Names | Subtitles | Markers |
|---|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **CapCut / 剪映 Desktop** (`draft_content.json` + `draft_meta_info.json`) | `capcut` / `jianying` | ✅ (+ encrypted detect) | ✅ (5.9+ plaintext) | ✅ | ✅ (`common_keyframes`, `audio_fades`) | ✅ | ✅ (Rich-Text JSON) | ✅ (`time_marks`) |
| **DaVinci Resolve & Final Cut Pro** (`FCPXML v1.10`) | `fcpxml` / `resolve` / `fcp` | ✅ | ✅ | ✅ (Lanes) | ✅ (`keyframeAnimation`, `trim-rect`, `fadeIn/Out`) | ✅ (`studio.reel`) | ✅ (`<title>`) | ✅ (`<marker>`) |
| **Adobe Premiere Pro & Resolve** (`FCP7 xmeml v4`) | `xmeml` / `premiere` / `fcp7` | ✅ | ✅ | ✅ | ✅ (`<keyframe>`, `crop`, `audiolevels`) | ✅ (`<reel>`) | ✅ (`generatoritem`) | ✅ (`<marker>`) |
| **OpenTimelineIO** (`.otio` JSON) | `otio` | ✅ | ✅ | ✅ | ✅ (`metadata.cutbridge`) | ✅ (`Resolve.ReelName`) | ✅ | ✅ (`Marker.1`) |
| **CMX 3600 EDL** (`.edl`) | `edl` | ✅ | ✅ | V1 + A1 | Downgrade markers | ✅ (8-char deterministic) | Sidecar SRT | ✅ (Resolve `\|C:\|M:`) |
| **`shot-manifest.json` v1.0** (AI Video Interchange) | `manifest` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **SRT / WebVTT / ASS Subtitles** (`.srt` / `.vtt` / `.ass`) | `srt` / `vtt` / `ass` | ✅ | ✅ (+ `inject-subs`) | Subtitle track | Basic ASS styles | — | ✅ | — |
| **DaVinci Resolve Marker CSV** (`.csv`) | `cutbridge markers` | ✅ (`import`) | ✅ (`export`) | Markers | — | — | — | ✅ (RFC-4180 CSV) |

---

## Built-in 11-Tool Stdio MCP Server (`cutbridge mcp`)

Give **Claude Code**, **OpenAI Codex CLI**, **Cursor**, or **Claude Desktop** 11 deterministic NLE timeline tools — running 100% locally:

```bash
# Claude Code
claude mcp add cutbridge -- npx -y --package https://github.com/xixihhhh/cutbridge/releases/download/v0.3.0/cutbridge-0.3.0.tgz cutbridge mcp

# Codex CLI
codex mcp add cutbridge -- npx -y --package https://github.com/xixihhhh/cutbridge/releases/download/v0.3.0/cutbridge-0.3.0.tgz cutbridge mcp
```

| MCP Tool | What It Does |
|---|---|
| `inspect_timeline` | Parse any NLE file or CapCut draft folder, returning tracks, clips, exact rational fps, synthesized Reel Names, markers, and Fidelity Doctor audit. |
| `convert_timeline` | Bidirectional conversion across all formats with keyframes, crops, audio fades, Resolve Reel Names, `[CutBridge]` downgrade markers, media relinking, and TC offset repair. |
| `conform_timeline` | Exact rational frame-rate conform (`24`, `25`, `29.97`, `30`, `50`, `60`, `23.976`, `59.94`, `1001/24000s`, etc.) across clips, keyframes, transitions, markers & subtitles with zero A/V drift and drift diagnostics. |
| `ripple_timeline` | Frame-accurate ripple gap insert (`deltaSec > 0`) or ripple delete (`deltaSec < 0`) across video, audio, marker & subtitle tracks with clean spanning-clip splitting/trimming and `>= 0` clamping. |
| `diff_timelines` | Cross-format semantic diff between any two timelines (+ optional self-contained HTML visual diff export). |
| `extract_subtitles` | Extract SRT, WebVTT, or styled ASS captions from any timeline format. |
| `scan_local_drafts` | Auto-discover local macOS/Windows CapCut & Jianying drafts and detect encrypted vs plaintext status. |
| `lint_timeline` | Deterministic pre-delivery NLE linter (flash gaps, overlaps, out-of-bounds trims, mixed fps, muted master tracks, offline media, >25 CPS / <0.6s captions). |
| `transform_timeline` | Conform FPS, reframe aspect ratio (`fill` / `letterbox`), ripple-delete gaps, and isolate/strip tracks. |
| `concat_timelines` | Merge multiple timelines end-to-end with exact rational timecode recalculation and chapter markers. |
| `inject_subtitles` | Inject or append SRT, VTT, or ASS subtitles directly into CapCut, FCPXML, Premiere xmeml, OTIO, or `shot-manifest.json`. |

---

## Programmatic TypeScript API

```ts
import {
  readTimelineFile,
  conformTimeline,
  rippleTimeline,
  lintTimeline,
  transformTimeline,
  convertTimeline,
  concatTimelines,
  injectSubtitles,
  serializeMarkersCsv,
  diffTimelines,
  renderDiffHtml,
  writeSerializedOutput,
} from "cutbridge";

const { ir } = readTimelineFile("./examples/sample-capcut-draft");

// 1. Exact rational frame-rate conform (30fps -> 23.976fps) with zero A/V drift diagnostics
const conformed = conformTimeline(ir, { targetFps: "1001/24000s" });
console.log(conformed.diagnostics); // { maxAvDriftMs: 0, offGridAfter: 0, ... }

// 2. Ripple-delete 3 seconds at 4.5s across video, audio, subtitles & markers
const rippled = rippleTimeline(conformed.ir, { atSec: 4.5, deltaSec: -3 });

// 3. Pre-delivery lint
const lint = lintTimeline(rippled.ir);
if (!lint.passed) console.error(lint.issues);

// 4. Transform (vertical 9:16 fill + ripple gaps)
const vertical = transformTimeline(rippled.ir, {
  aspectRatio: "9:16",
  reframeMode: "fill",
  rippleGaps: true,
});

// 5. Convert to DaVinci Resolve FCPXML v1.10 with auto-synthesized Reel Names
const converted = convertTimeline(vertical.ir, {
  to: "fcpxml",
  relinkDir: "./footage",
  injectDowngradeMarkers: true,
});
await writeSerializedOutput(converted.output, "./resolve-vertical.fcpxml");

// 6. Cross-format visual git diff
const { ir: edited } = readTimelineFile("./examples/sample-edited.fcpxml");
const html = renderDiffHtml(diffTimelines(ir, edited));
```

---

## Encrypted CapCut / 剪映 6.x+ Drafts Note

Newer desktop builds of CapCut / Jianying 6.x+ encrypt `draft_content.json` on disk. CutBridge detects encrypted files immediately (never crashes with cryptic JSON errors) and:
1. Automatically checks the draft folder for plaintext fallbacks (`template.json`, `draft_content.json.bak`, `draft_info.json`).
2. Reports clear recovery steps via `cutbridge scan` and `EncryptedCapCutDraftError`.
3. Always **writes** plaintext 5.9-compatible drafts (`draft_content.json` + `draft_meta_info.json`), which CapCut / Jianying 6/7+ still open natively!

---

## Part of the Open AI Video Suite

```
HotClip (Clip) ──┐                                    ┌──► DaVinci Resolve / FCP (FCPXML v1.10 + Reel Names)
ClipForge (UGC) ─┼──► shot-manifest.json v1.0 ──► CutBridge ──► Adobe Premiere Pro (xmeml v4)
Dramake (Drama) ─┘     ▲      │     │                 ├──► CapCut / 剪映 Desktop Draft
                       └──────┴─────┴─ lint/diff/xform┴──► OTIO / CMX3600 EDL / SRT·VTT·ASS / Resolve CSV
```

- **[Open AI Video Suite Hub](https://xixihhhh.github.io/)** — Full local-first AI video workflow overview
- **[HotClip](https://github.com/xixihhhh/hotclip)** — Local AI clipper turning long videos, livestreams & podcasts into viral shorts
- **[ClipForge](https://github.com/xixihhhh/clipforge)** — Local AI e-commerce & UGC short-video factory
- **[Dramake (`ai-short-drama-skill`)](https://github.com/xixihhhh/ai-short-drama-skill)** — Open-source AI short-drama director skill

---

## Development

```bash
git clone https://github.com/xixihhhh/cutbridge.git
cd cutbridge
npm install
npm run typecheck
npm run build
npm test
```

## License

[MIT](LICENSE) © 2026 [xixihhhh](https://github.com/xixihhhh)
