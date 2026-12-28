---
name: design-aesthetic-vault
description: >-
  全站 UI 设计、微交互动效、平面美术、PPT 与视频分镜视觉总入口与反塑料味风格基因库（托管于 un314/agent-projects-library/design-vault）。
  Use when 启动任何 UI 界面、交互动效、平面海报、社媒卡片、图标、PPT 演示或视频关键帧/分镜设计任务前，用于检索全站既有设计资产、锁定去塑料味风格预设与顶级参考源。
  Do not use for 纯后端逻辑、数据脚本、纯文本写作或无视觉呈现需求的技术任务。
---

# 视觉与美术设计总入口（Design Aesthetic Vault）

> **铁律**：严禁凭空硬设计产出 AI 塑料味；所有 UI / 美术 / 动效规范与交付级代码统一沉淀于云端二级专库 `un314/agent-projects-library/design-vault/`，本地仅留单索引 `catalog/design_index.json`，按需拉取、用完清理、新代码推云后立即收拢本地。

## 1. 全站云端 UI 与美术设计资产总路由

| 设计场景 | 云端路径（`un314/agent-projects-library`） | 核心能力 |
| --- | --- | --- |
| **三大设计定律总库（第一顺位必过）** | `design-vault/laws/` | `SKILL.md` 总控 + `01` UI 工程/CJK/OKLCH/WCAG/Vercel 17 类 + `02` 30 条 Laws of UX/动效门禁/7 大 AI-Slop 红线 + `03` 350 版式构图与 14 大风格流派 + `04` 交付前二元审计闸门 + `upstream-repos-catalog.md` |
| **视觉总纲与风格基因** | `design-vault/aesthetic-hub/` | 反塑料味铁律、`S01–S07` 预设卡、四大顶级参考源导航 |
| **UI 静态布局 / 栅格 / 断点 / 热区** | `design-vault/systems/design-system-layouts/` | Apple HIG / M3 / Fluent 2 / Carbon / Atlassian / Ant Design 数值规范 |
| **UI 微交互曲线与侧边栏规范** | `design-vault/systems/ui-micro-interactions/` | 5 类物理缓动/SVG 接力参数 + 折叠窄轨与玻璃拟态侧边栏规范 |
| **平面美术 / 海报 / 社媒卡片 / 质检** | `design-vault/systems/card-design/` | 9 套中文平面风格、色板、排版、满画幅法则与 `card_audit.py` 死空白质检 |
| **可直接复用的交付级 UI 组件源码** | `design-vault/components/` | 零依赖、反塑料味、无障碍合规的可运行 HTML/CSS/SVG/JS 组件库（持续扩充） |
| **362 组交互动效源码云端展馆** | `design-vault/references/xiaxia-motion-catalog.md` + `un314/xiaxia-motion-library` | MIT 开源 38 期 / 362 组动效组件云端 Fork 与速查目录（本地零占用） |
| **深度 UI/UX 与平面扩展技能** | `skills/`（`ui-ux-pro-max`、`gemini-frontend-design`、`impeccable`、`shadcn`、`figma`、`banner-design`、`frontend-slides`、`theme-factory`、`brand-guidelines`、`algorithmic-art`、`diagram-design`、`modern-web-guidance`） | 已全部录单索引 `skills_index.json` 与 `design_index.json`，按需拉取 |

## 2. 强制五步执行流

1. **查单索引不扫描**：先读本地 `D:/github专用仓库/agent-projects-library/catalog/design_index.json`，用 `fetch-skill.ps1` 拉取所需单模块到 `%TEMP%/trae-on-demand`。
2. **过设计定律红线**：先读 [`../laws/SKILL.md`](../laws/SKILL.md)，按场景路由过完 `01`（UI 工程/CJK/色彩对比度）、`02`（30 条 Laws of UX 与动效频率门禁）、`03`（构图/阅读模式/色彩对比），必要时建立项目根目录 `DESIGN.md` 契约。
3. **定风格与基准参数**：结合 `laws/03` §5 14 大风格流派、[reference-sources.md](reference-sources.md)、[style-presets.json](style-presets.json)（`S01–S07`）或 `systems/card-design` 的 9 套风格，锁定配色、字体与网格，严禁凭空自由发挥。
4. **反塑料味与审计门禁**：严守 [anti-plastic-guardrails.md](anti-plastic-guardrails.md) 与 [`../laws/04-pre-ship-design-audit.md`](../laws/04-pre-ship-design-audit.md) 二元 `PASS / FAIL` 闸门（命中 P0 或 AI-Slop 即 BLOCK）；平面卡片成图过 `card_audit.py` 死空白质检；交互组件必须带 `prefers-reduced-motion` 降级。
5. **好代码反向沉淀入云**：凡由任意渠道效果图转化或实战打磨出的高完成度 UI/美术组件代码，去业务硬编码后提交入 `design-vault/components/`、更新 `catalog/design_index.json`、推送 GitHub 并收拢本地工作树。
