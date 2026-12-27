<!-- Open AI Video Suite · CutBridge -->
<div align="center">

**Open AI Video Suite 开源 AI 视频套件**：[总览 Hub](https://xixihhhh.github.io/) · **CutBridge（时间轴互转、交付体检与 Diff）** · [HotClip（AI 直播/播客切片）](https://github.com/xixihhhh/hotclip) · [ClipForge（AI 带货短视频工厂）](https://github.com/xixihhhh/clipforge) · [Dramake（AI 短剧导演 Skill）](https://github.com/xixihhhh/ai-short-drama-skill)

<a href="https://xixihhhh.github.io/cutbridge/">
  <img src="docs/assets/social-preview.png" alt="CutBridge v0.3.0 — 视频时间轴界的 Pandoc + git diff + 帧率统一/波纹剪辑 + 交付体检器" width="100%" />
</a>

# CutBridge

**视频时间轴界的 Pandoc + `git diff` + 帧率统一 / 波纹剪辑 + 交付体检器 — 3 秒逃离剪映 / CapCut Pro 会员墙，打通 AI 视频 Agent 与所有专业剪辑软件。**

[English](README.md) | [简体中文](README.zh-CN.md)

[官网首页](https://xixihhhh.github.io/cutbridge/) · [在线交互式 Diff 演示](https://xixihhhh.github.io/cutbridge/demo-diff.html) · [Agent Skill](skills/cutbridge/SKILL.md) · [安全说明](SECURITY.md) · [讨论区](https://github.com/xixihhhh/cutbridge/discussions)

<p>
  <a href="https://github.com/xixihhhh/cutbridge/actions/workflows/ci.yml"><img src="https://github.com/xixihhhh/cutbridge/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <a href="https://github.com/xixihhhh/cutbridge/releases/latest"><img src="https://img.shields.io/github/v/release/xixihhhh/cutbridge?color=F97316&labelColor=16161A" alt="Release" /></a>
  <img src="https://img.shields.io/badge/node-%3E%3D20-3A9E78?labelColor=16161A" alt="Node 20+" />
  <img src="https://img.shields.io/badge/%E5%8E%9F%E7%94%9F%E4%BE%9D%E8%B5%96-0-27272A?labelColor=16161A" alt="零原生依赖" />
  <img src="https://img.shields.io/badge/MCP%20%E5%B7%A5%E5%85%B7-11-F97316?labelColor=16161A" alt="11 个 MCP 工具" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-3F3F46?labelColor=16161A" alt="MIT 协议" /></a>
</p>

</div>

---

## `v0.3.0` 重磅更新

- **精确有理数帧率统一引擎（`cutbridge conform <in> --fps 24|25|29.97|30|50|60 -o <out>`）**：基于 BigInt 精确分数算术（支持 `1001/24000s`、`1001/30000s`、`1001/60000s` FCPXML 有理数、剪映微秒与 Premiere 帧数），对所有片段起止与出入点、关键帧时间戳、转场时长、音频淡入淡出、标记与字幕时码进行绝对帧网格量化，实现 **0.00ms 音画漂移**，支持按 `-o` 扩展名自动识别输出格式并返回 `--json` 漂移诊断报告。
- **全轨波纹剪辑引擎（`cutbridge ripple <in> --at <sec> --delta <+sec|-sec> -o <out>`）**：跨视频、叠层、人声、配乐、字幕与标记轨同步执行波纹插空（`+sec`）或波纹删除（`-sec`）——自动保留前段、同步平移后段、精准切分/裁切跨点片段（保留源素材范围、关键帧、转场与淡入淡出）、移除全覆盖片段并确保所有时码 `>= 0` 且无负时长。
- **11 工具原生 Stdio MCP Server（`cutbridge mcp`）**：新增 `conform_timeline` 与 `ripple_timeline` 两个强校验结构化工具。
- **Homebrew 一键安装**：现已支持 `brew install xixihhhh/tap/cutbridge`（亦可通过 `v0.3.0` Release 压缩包零克隆直跑）。
- **延续 `v0.2.0` 完整能力**：关键帧/裁剪/淡入淡出与达芬奇 Reel Name 自动合成、确定性 NLE 交付前体检器（`lint`）、横竖屏重构图与批量管线（`transform`/`concat`/`batch`）、SRT/VTT/ASS 字幕反向注入、达芬奇标记 CSV 互导与 Cinema Grading Suite 本地工作台（`ui`）。

---

## 实拍界面：调色室风格本地工作台 & 跨格式可视化 Diff

### Cinema Grading Suite 本地可视化工作台（`cutbridge ui`）
<p align="center">
  <img src="docs/assets/demo.gif" alt="CutBridge v0.3.0 本地时间轴工作台真实交互录屏：拖动橙色播放头、切换 Lint 叠加层、缩放标尺、字幕 CPS 编辑表与跨格式可视化 Diff" width="100%" />
</p>
<p align="center"><sub><code>cutbridge ui</code> 真实交互实录：拖动橙色播放头读时码 → Pre-Delivery Lint 开关 → 标尺缩放 → 字幕 CPS 编辑表 → 跨格式可视化 Diff。（<a href="docs/assets/timeline-inspector.png">静态高清截图</a>）</sub></p>

### 跨格式可视化时间轴 `git diff`（剪映草稿 vs 达芬奇 FCPXML 精修版）
<p align="center">
  <a href="https://xixihhhh.github.io/cutbridge/demo-diff.html">
    <img src="docs/assets/timeline-diff.png" alt="CutBridge 跨格式可视化 Diff：剪映草稿对比达芬奇精修 FCPXML" width="100%" />
  </a>
</p>
<p align="center"><sub>▶ <a href="https://xixihhhh.github.io/cutbridge/demo-diff.html">点击在线体验真实交互式 Diff 演示页</a>（支持石墨暗色 / 浅灰白主题切换，零外部 CDN，单文件离线可打开）</sub></p>

---

## 安装与 3 秒快速上手

### 通过 Homebrew 安装（macOS / Linux）

```bash
brew install xixihhhh/tap/cutbridge
cutbridge --version
```

### 或直接运行 `v0.3.0` Release 压缩包（零克隆）

```bash
# 1. 自动扫描本机 macOS / Windows 剪映与 CapCut 草稿目录
npx -y --package https://github.com/xixihhhh/cutbridge/releases/download/v0.3.0/cutbridge-0.3.0.tgz cutbridge scan

# 2. 剪映 / CapCut 草稿一键无损转 DaVinci Resolve FCPXML v1.10（自动合成 Reel Name）
npx -y --package https://github.com/xixihhhh/cutbridge/releases/download/v0.3.0/cutbridge-0.3.0.tgz cutbridge convert ./examples/sample-capcut-draft --to fcpxml -o ./resolve.fcpxml

# 3. 精确帧率统一（支持 24/25/29.97/30/50/60 及 1001/24000s 有理数，0ms 音画漂移）
npx -y --package https://github.com/xixihhhh/cutbridge/releases/download/v0.3.0/cutbridge-0.3.0.tgz cutbridge conform ./resolve.fcpxml --fps 24 -o ./resolve-24p.fcpxml --json
npx -y --package https://github.com/xixihhhh/cutbridge/releases/download/v0.3.0/cutbridge-0.3.0.tgz cutbridge conform ./resolve-24p.fcpxml --fps 29.97 -o ./premiere-2997.xml --json

# 4. 全轨波纹剪辑（+sec 插入空隙 / -sec 波纹删除区间，音视频字幕标记全同步）
npx -y --package https://github.com/xixihhhh/cutbridge/releases/download/v0.3.0/cutbridge-0.3.0.tgz cutbridge ripple ./resolve.fcpxml --at 5.0 --delta +2.5 -o ./inserted.fcpxml
npx -y --package https://github.com/xixihhhh/cutbridge/releases/download/v0.3.0/cutbridge-0.3.0.tgz cutbridge ripple ./resolve.fcpxml --at 4.5 --delta -3.0 -o ./trimmed.fcpxml --json

# 5. 交付前确定性体检（查闪黑帧、重叠、越界、断链、超速字幕）
npx -y --package https://github.com/xixihhhh/cutbridge/releases/download/v0.3.0/cutbridge-0.3.0.tgz cutbridge lint ./resolve.fcpxml --check-media --strict

# 6. 16:9 转 9:16 竖屏重构图、首尾拼接 & 整目录批量转换
npx -y --package https://github.com/xixihhhh/cutbridge/releases/download/v0.3.0/cutbridge-0.3.0.tgz cutbridge transform ./resolve.fcpxml --fps 30 --aspect 9:16 --reframe fill --ripple-gaps --only video,subtitle -o ./vertical.fcpxml
npx -y --package https://github.com/xixihhhh/cutbridge/releases/download/v0.3.0/cutbridge-0.3.0.tgz cutbridge concat ./part1.fcpxml ./part2.fcpxml --gap 0.5 -o ./merged.fcpxml
npx -y --package https://github.com/xixihhhh/cutbridge/releases/download/v0.3.0/cutbridge-0.3.0.tgz cutbridge batch ./my-drafts --to fcpxml --out-dir ./resolve-exports --lint

# 7. 提取 / 注入 SRT·VTT·ASS 字幕 & 达芬奇标记 CSV 互导
npx -y --package https://github.com/xixihhhh/cutbridge/releases/download/v0.3.0/cutbridge-0.3.0.tgz cutbridge subtitles ./examples/sample-capcut-draft --format ass -o ./captions.ass
npx -y --package https://github.com/xixihhhh/cutbridge/releases/download/v0.3.0/cutbridge-0.3.0.tgz cutbridge inject-subs ./resolve.fcpxml ./captions.ass -o ./subtitled.fcpxml
npx -y --package https://github.com/xixihhhh/cutbridge/releases/download/v0.3.0/cutbridge-0.3.0.tgz cutbridge markers export ./resolve.fcpxml -o ./markers.csv

# 8. 跨格式可视化 git diff & 启动本地工作台
npx -y --package https://github.com/xixihhhh/cutbridge/releases/download/v0.3.0/cutbridge-0.3.0.tgz cutbridge diff ./examples/sample-capcut-draft ./examples/sample-edited.fcpxml --html ./diff.html
npx -y --package https://github.com/xixihhhh/cutbridge/releases/download/v0.3.0/cutbridge-0.3.0.tgz cutbridge ui
```

---

## 全格式双向支持矩阵

| 格式 | CLI 参数 | 解析 | 生成 | 多轨 | 关键帧/裁剪/淡入淡出 | Reel Name | 字幕 | 标记 |
|---|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **剪映 / CapCut 桌面版** | `capcut` / `jianying` | ✅（含加密识别） | ✅（5.9+ 明文可直开） | ✅ | ✅ | ✅ | ✅（富文本 JSON） | ✅ |
| **DaVinci Resolve / FCP**（`FCPXML v1.10`） | `fcpxml` / `resolve` | ✅ | ✅ | ✅ | ✅ | ✅（`studio.reel`） | ✅（`<title>`） | ✅ |
| **Adobe Premiere Pro**（`FCP7 xmeml v4`） | `xmeml` / `premiere` | ✅ | ✅ | ✅ | ✅ | ✅（`<reel>`） | ✅ | ✅ |
| **OpenTimelineIO**（`.otio` JSON） | `otio` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **CMX 3600 EDL**（`.edl`） | `edl` | ✅ | ✅ | V1 + A1 | 降级标记 | ✅（8 位确定性） | 伴随 SRT | ✅ |
| **`shot-manifest.json` v1.0** | `manifest` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **SRT / WebVTT / ASS 字幕** | `srt` / `vtt` / `ass` | ✅ | ✅（含反向注入） | 字幕轨 | ASS 基础样式 | — | ✅ | — |
| **达芬奇标记 CSV** | `cutbridge markers` | ✅（`import`） | ✅（`export`） | 标记轨 | — | — | — | ✅ |

---

## 内置 11 工具 MCP Server（`cutbridge mcp`）

直接接入 **Claude Code**、**Codex CLI**、**Cursor** 或 **Claude Desktop**：

```bash
claude mcp add cutbridge -- npx -y --package https://github.com/xixihhhh/cutbridge/releases/download/v0.3.0/cutbridge-0.3.0.tgz cutbridge mcp
```

提供 11 个强类型本地工具：`inspect_timeline`、`convert_timeline`、`conform_timeline`、`ripple_timeline`、`diff_timelines`、`extract_subtitles`、`scan_local_drafts`、`lint_timeline`、`transform_timeline`、`concat_timelines`、`inject_subtitles`。

---

## 开源协议

[MIT](LICENSE) © 2026 [xixihhhh](https://github.com/xixihhhh)
