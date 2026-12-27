---
name: design-aesthetic-vault
description: 视觉与美学设计总入口与反塑料味风格基因库。覆盖 PPT 演示、UI/图标、平面/美术设计、视频关键帧/分镜四大场景。强制“先查库/先搜顶级标杆参考 → 抽离配色网格与材质锚点 → 去塑料味重组产出 → 新发现沉淀入库”，严禁凭空硬设计产出 AI 塑料味。
---

# 视觉与美学设计总入口（Design Aesthetic Vault）

## 强制执行流程（先检索参考，严禁凭空硬设计）
1. **查本地库**：优先检索 `D:\github专用仓库\agent-projects-library\skills\` 中已有的设计类技能（如 `ui-ux-pro-max`、`frontend-slides`、`impeccable`、`design-system-layouts`、`brand-guidelines`、`gemini-frontend-design`、`diagram-design`、`video-reference`、`theme-factory`、`shadcn` 等）与本目录的 `style-presets.json`。
2. **先搜再做**：每次执行 PPT、UI/图标、平面美术、视频分镜/关键帧任务前，先对照 [reference-sources.md](reference-sources.md) 在线检索 2~3 个同主题真实高审美标杆（Behance / Mobbin / Awwwards / ShotDeck / GitHub 开源设计系统等），明确配色、网格、字体、材质或镜头锚点后再动工。
3. **反塑料味底线**：严格执行 [anti-plastic-guardrails.md](anti-plastic-guardrails.md)，封杀深蓝紫霓虹渐变、无节制毛玻璃光球、油腻蜡像渲染、3D 立体图表与零留白信息墙。
4. **持续沉淀入库**：日常检索到优质设计案例、开源设计技能或高审美配色/构图方案时，随时拆解为风格卡追加至 [style-presets.json](style-presets.json) 或合入 `agent-projects-library/skills/` 并推送 GitHub。

## 目录资产
- `anti-plastic-guardrails.md`：反塑料味铁律与量化底线
- `reference-sources.md`：PPT / UI / 平面 / 视频四大场景顶级参考源导航
- `style-presets.json`：可直接按代号（`S01`~`S07`）点名调用的结构化风格预设卡
