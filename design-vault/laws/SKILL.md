---
name: design-laws-master
description: >-
  全站 UI 工程定律、UI/UX 交互心理学与动效定律、美术构图与视觉风格全谱系定律总控入口及交付前审计闸门（托管于 un314/agent-projects-library/design-vault/laws）。
  Use when 执行任何 Web/App/桌面端 UI 设计与前端编码、交互动效开发与审查、平面海报与社媒卡片、PPT 演示或视频分镜构图任务前，作为第一顺位底层工程与美学约束基准。
  Do not use for 纯后端逻辑、数据清洗脚本或无任何界面与视觉输出的任务。
---

# 设计定律总库总控入口（Design Laws Master）

本目录是 `un314/agent-projects-library/design-vault/` 下的**第一顺位底层定律母本**。所有涉及视觉、界面、交互、动效、版式或构图的任务，必须先过本目录对应模块，禁止脱离定量约束凭印象生成。

---

## 1. 模块组成与分工边界（与既有资产零重叠）

| 层级 | 模块路径 | 管辖范围 | 权威来源基底 |
| --- | --- | --- | --- |
| **底层定律（必过）** | `laws/01-ui-interface-laws.md` | 工业原则映射、数据墨水比、光学对齐、字阶、CJK 排版、OKLCH/Radix 12 步色阶、WCAG/APCA 对比度、Vercel 17 类 Web 工程硬规、五态完整性 | `vercel-labs/web-interface-guidelines`、`tufte-css`、`oklch-picker`、`radix-ui/colors`、`awesome-design-md-jp`、`tenprinciples.design`、`d3-scale-chromatic`、APCA/WCAG 公开阈值 |
| **底层定律（必过）** | `laws/02-ux-interaction-laws.md` | 30 条 Laws of UX 定量定义/违反信号/代码修复、Nielsen 10 启发式、Shneiderman 8 规则、响应时间阈值、动效频率门禁/三视角权重、7 大 AI-Slop 动效红线 | `keysjoao/laws-of-ux-skills`、`kylezantos/design-motion-principles`、经典 HCI 学术公理 |
| **底层定律（必过）** | `laws/03-art-composition-style-laws.md` | 350 版式构图 8×33 全分类图鉴（含中国传统构图 20 法、阅读扫描 5 模式、网格 18 类）、Itten 七大色彩对比、物理材质光影、14 大风格流派定量基因表 | `nevertoday/350-layout-compositions`（CC-BY-4.0）、`d3-scale-chromatic`、`bergside/awesome-design-skills` |
| **审计闸门（必过）** | `laws/04-pre-ship-design-audit.md` | P0 阻塞项 / UX 12 点速检 / 动效性能 / CJK 与美学 / AI-Slop 一票否决清单，含二元 PASS/FAIL 判定等级 | 上述三书蒸馏合并 |
| **外部标杆（按需）** | `laws/upstream-repos-catalog.md` | 16 个顶级开源仓库实测台账、VoltAgent 134 品牌 `DESIGN.md` 索引、Bergside 67 风格索引、CJK 744 站点拉取命令 | GitHub 实测核验（2026-12-29） |
| **既有协同（互补）** | `aesthetic-hub/` | `S01–S07` 跨场景速查预设卡、反塑料味速览、四大外链参考源 | 本专库存量资产 |
| **既有协同（互补）** | `systems/design-system-layouts/` | 6 大官方设计系统（HIG/M3/Fluent 2/Carbon/Atlassian/Ant Design）精确断点、栅格、间距 Token 与触控热区数值 | 本专库存量资产 |
| **既有协同（互补）** | `systems/ui-micro-interactions/` | 5 类控件级物理缓动曲线与折叠窄轨/玻璃拟态侧边栏参数 | 本专库存量资产 |
| **既有协同（互补）** | `systems/card-design/` | 9 套中文社媒平面风格、满画幅法则、`card_audit.py` PNG 死空白检测脚本 | `ZJU-REAL/Easel`（Apache-2.0） |
| **既有协同（互补）** | `components/` & `references/xiaxia-motion-catalog.md` | 3 个零依赖交付级 HTML 组件源码 + 362 组 MIT 动效云端索引 | 本专库存量 + `un314/xiaxia-motion-library` |

> 与 `skills_index.json` 中 `ui-ux-pro-max`、`impeccable`、`shadcn`、`figma`、`banner-design`、`frontend-slides`、`theme-factory`、`brand-guidelines`、`algorithmic-art`、`diagram-design`、`modern-web-guidance` 互补：本目录管**定量定律与验收红线**，扩展技能管**领域脚手架与生成工具链**。

---

## 2. 场景 → 必读定律路由表

| 任务类型 | 必读 `laws/` 模块 | 联动既有资产 / 技能 |
| --- | --- | --- |
| **Web 应用 / SaaS / 管理控制台** | `01` + `02` + `04`（必要时查 `03` §5 风格表） | `systems/design-system-layouts`、`components/collapsible-icon-rail-sidebar.html`、`modern-web-guidance` |
| **移动端 / 小程序 / 平板界面** | `01`（触控与 Safe Area）+ `02`（Fitts/Thumb）+ `04` | `systems/design-system-layouts`（Apple HIG / M3） |
| **交互动效实现 / 动效审查** | `02`（§5–§6）+ `04`（维度 C/E） | `systems/ui-micro-interactions`、`xiaxia-motion-catalog.md` |
| **数据可视化 / 仪表盘 / 报表** | `01`（Tufte 数据墨水比 + D3 色带 + `tabular-nums`）+ `02`（Miller/Pareto）+ `04` | `systems/design-system-layouts`（Carbon/Ant） |
| **品牌官网 / 营销着陆页** | `01` + `02` + `03`（构图/阅读模式/风格基因）+ `04` | `upstream-repos-catalog.md`（拉取对标品牌 `DESIGN.md`） |
| **海报 / 公众号配图 / 社媒卡片** | `03`（全量）+ `01`（§4 CJK 排版 / §5 色彩）+ `04`（维度 D/E） | `systems/card-design/`（含 `card_audit.py`） |
| **PPT 演示文稿 / 提案** | `03`（08 演示文稿 16 类 + 风格表）+ `01`（Tufte + CJK）+ `04`（维度 D/E） | `aesthetic-hub/style-presets.json`、`frontend-slides` |
| **视频关键帧 / 分镜设计** | `03`（06 影视构图 14 类 + 07 中国传统 20 类 + §4 材质光影） | `aesthetic-hub/style-presets.json`（`S06`/`S07`） |

---

## 3. 五步强制执行流

1. **查单索引不扫描**：先读 `D:\github专用仓库\agent-projects-library\catalog\design_index.json`，用 `fetch-skill.ps1` 仅拉取所需单模块，禁止全盘遍历本地囤积副本。
2. **过底层定律红线**：按第 2 节路由表读取对应 `laws/01–03`，锁定本次的色彩空间与对比度下限、CJK 排版链、交互定律重点、动效频率门禁与构图法则。
3. **建立项目级 `DESIGN.md` 契约**：多页面或长期项目在仓库根目录放一份遵循第 4 节模板的 `DESIGN.md`（与 `AGENTS.md` 并列：`AGENTS.md` 管“怎么构建”，`DESIGN.md` 管“长什么样与交互气质”）；可直接从 `upstream-repos-catalog.md` 拉取最接近的标杆品牌作为起点再做差异化定制。
4. **实现与端侧架构分离**：桌面后台严格执行左固定导航 + 顶栏面包屑与上下文操作 + 左下角账号菜单 + 宽幅流体工作区，窄屏走抽屉导航，禁止照搬手机端底部/顶部胶囊导航；所有交互组件必须内建 `prefers-reduced-motion` 与五态完整性。
5. **交付前审计门禁与反向沉淀**：按 `laws/04-pre-ship-design-audit.md` 逐项过二元 `PASS / FAIL` 闸门；平面成图跑 `card_audit.py`；新打磨出的高质量通用组件去业务硬编码后沉淀推送至 `design-vault/components/`、更新 `design_index.json` 并立即稀疏收拢本地工作树。

---

## 4. 项目级标准 `DESIGN.md` 模板（Stitch 9 段 + CJK 专段）

新项目启动时直接复制以下模板写入 `<project>/DESIGN.md` 并填实精确数值（禁止填抽象形容词）：

```markdown
# DESIGN.md — <项目名称>

## 1. 视觉基调与信息密度
- **对应流派基因**：<引用 laws/03 §5 编号或 S01–S07，例：Linear-Vercel Precision / S03>
- **信息密度**：<高密度业务控制台 / 均衡 SaaS / 高留白编辑型>
- **有效留白下限**：<≥ 35%（控制台视图允许功能区紧凑，但组间距严格对齐 8pt）>
- **明确禁止项**：<例：禁止蓝紫霓虹渐变、禁止满屏灰色解释小字、禁止 KPI 主数字下堆副指标>

## 2. 色彩系统与语义角色（OKLCH 优先，附 Hex 实值）
- **背景与分层面（Step 1–5）**：bg `#______` / surface `#______` / elevated `#______` / hover `#______`
- **边框（Step 6–8）**：subtle `#______` / default `#______` / strong `#______`
- **强调色（Step 9–10，全站 ≤ 1 主色）**：primary `#______` / primary-hover `#______`
- **文本（Step 11–12，禁纯黑 `#000000`）**：text-primary `#______` / text-secondary `#______` / text-muted `#______`
- **语义状态色**：success `#______` / warning `#______` / danger `#______` / info `#______`
- **对比度校验**：正文 WCAG ≥ `4.5:1`（大字 ≥ `3:1`）；深色模式设 `color-scheme: dark`

## 3. 排版规范与 CJK 东亚混排
- **字体回退链（sans）**：`"Inter", "PingFang SC", "HarmonyOS Sans SC", "Microsoft YaHei", "Noto Sans SC", system-ui, sans-serif`
- **等宽数字（mono）**：`"JetBrains Mono", "SFMono-Regular", Consolas, monospace`；KPI/表格数字强制 `font-variant-numeric: tabular-nums`
- **字阶倍率**：<例：1.200 Minor Third / 1.250 Major Third>；正文字号 `14px–16px`
- **CJK 行高与字距**：正文 `line-height: 1.6–1.75`、`letter-spacing: 0.01–0.03em`；标题 `line-height: 1.25–1.35`、`letter-spacing: -0.02em`
- **禁则与换行**：`line-break: strict; overflow-wrap: break-word;`；标题 `text-wrap: balance;`
- **OpenType**：标题 `font-feature-settings: "kern" 1, "palt" 1;`

## 4. 组件形态与交互状态
- **按钮**：主/次/危险三级尺寸、高度 ≥ `36px`（触控端热区 ≥ `44×44px`）、`:active { transform: scale(0.97) }`、显式 `:focus-visible`
- **圆角嵌套同心公式**：outer `R_outer` / inner `max(0, R_outer - padding)`
- **五态定义**：Default / Loading Skeleton / Empty（含引导操作）/ Error（含修复建议与重试）/ Disabled

## 5. 布局、栅格与响应断点
- **基准体系**：<引用 design-system-layouts，例：8px 基准 / M3 五档 / Ant 24 栏>
- **端侧架构**：桌面端左导航栏 + 顶栏面包屑 + 左下账号菜单；移动端抽屉或单栏重排
- **内容最大宽度**：正文阅读 `65–75ch`（中文 `34–42` 字）；控制台流体满宽带合理内边距

## 6. 层级与表面深度
- Level 0（页面底）/ Level 1（卡片：`1px` 细边或低透明度多层阴影）/ Level 2（下拉/Popover）/ Level 3（模态框）

## 7. 动效契约（基于频率门禁）
- **工具类主视角**：<Emil 克制 / Jakub 打磨 / Jhey 创意>
- **高频与快捷键**：零动效或 `0ms`
- **常规过渡**：时长 `150–240ms`，仅动画 `transform`/`opacity`/`clip-path`，严禁 `transition: all`
- **入场起点**：`scale(0.9+)`，禁止 `scale(0)`；强制 `prefers-reduced-motion` 降级

## 8. 工程与文案底线（Do's & Don'ts）
- 列表 > 50 项考虑虚拟化；URL 同步筛选/标签/分页；日期数字走 `Intl.*`
- 按钮使用具体动词+宾语；空/错状态给出下一步操作；禁止 `onPaste` 阻止粘贴

## 9. Agent 执行提示锚点
Primary `#______` | Surface `#______` | Text `#______` | Radius `__px` | Grid `8px` | Motion `<240ms`
```

---

## 5. 核心参考出处

- 本目录全部上游仓库、真实 Star 数与开源协议详见 [`upstream-repos-catalog.md`](upstream-repos-catalog.md) 及专库根目录 [`../ATTRIBUTIONS.md`](../ATTRIBUTIONS.md)。
