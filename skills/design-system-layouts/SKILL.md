---
name: design-system-layouts
description: |
  基于 6 大官方设计系统（Apple HIG、Google Material Design 3、Microsoft Fluent 2、IBM Carbon、Atlassian Design System、Ant Design）的离线布局、栅格、间距、断点与触控热区数值规范参考技能。
  触发场景：进行前端页面布局、栅格系统设计、间距 Token 选型、响应式断点规划、移动端触控热区校验、跨端自适应适配，或明确参考 Apple HIG / Material Design 3 / Fluent 2 / IBM Carbon / Atlassian / Ant Design 布局规范时触发。
---

# 主流设计系统布局与间距规范（Design System Layouts）

本技能汇总 6 套官方设计系统已核实的布局、栅格、间距刻度、断点与触控热区参数，用于前端架构选型与编码实现的数值约束校验。

---

## 1. 选型决策矩阵与协作边界

### 1.1 设计系统选型矩阵

| 目标平台与业务场景 | 优先选用的设计系统 | 核心依据 |
| --- | --- | --- |
| iOS / iPadOS / macOS / visionOS 原生或类原生体验、强触控交互界面 | **Apple HIG** | 明确规定 `44 × 44 pt` 最小触控热区、`8 pt` 网格递增及 Safe Area 硬件避让规范 |
| Android、折叠屏、平板与桌面跨端自适应多栏布局 | **Google Material Design 3 (M3)** | 提供完整的五档 Window Size Classes 断点、单/双/三栏拓扑及边距标准 |
| Windows、Microsoft 365 生态或 Fluent React + Android + iOS 统一端体系 | **Microsoft Fluent 2** | 以 `4px` 为跨平台统一基准单位（Web `px` / Android `dp` / iOS `pt`），并定义图标对齐补偿值 |
| 信息密度高、网格与留白层级严格的企业级数据产品与中后台 | **IBM Carbon Design System** | 配套 `2x Grid` 与 13 档精细化 `$spacing-01` 至 `$spacing-13` 间距刻度 |
| 研发协同、项目管理、工作流类 SaaS Web 应用 | **Atlassian Design System** | 基于 `8px`（`space.100`）基准构建 `space.0` 至 `space.1000` 完整语义化间距 Token |
| 国内企业级中后台、多字段表单、数据看板与 React/Vue 栅格系统 | **Ant Design** | 提供成熟的 24 栏栅格（`Row` / `Col`）、7 档响应式断点及 `8px` 基准递增规律 |

### 1.2 与 `modern-web-guidance` 的协作边界

- **`design-system-layouts`（本技能）**：定义设计系统层面的**数值标准与结构约束**，包括栅格栏数、断点阈值、页面边距、间距 Token 刻度、最小触控热区尺寸及 Safe Area 避让范围。
- **`modern-web-guidance`**：定义 Web 平台层面的**现代 HTML/CSS/JS 实现机制**，包括 CSS Grid / Subgrid、Container Queries、View Transitions、`<dialog>` / Popover API、`env(safe-area-inset-*)`、无障碍语义与浏览器渲染性能实践。
- **协同流程**：在编码前先通过本技能确定布局断点、栏数与间距数值，再结合 `modern-web-guidance` 选取对应的现代 Web API 落地实现。

---

## 2. Apple Human Interface Guidelines (HIG)

- **官方文档**：`https://developer.apple.com/design/human-interface-guidelines/layout`
- **最小触控热区**：`44 × 44 pt`。当图标或控件的视觉尺寸小于 `44 × 44 pt` 时，必须通过外延内边距或扩大可交互热区，确保实际点击热区不低于 `44 × 44 pt`。
- **网格递增**：常用 `8 pt` 网格体系进行界面元素定位与间距对齐。
- **安全区域（Safe Area）**：主内容与交互控件须置于 Safe Area 之内，避开导航栏（Navigation Bar）、标签栏（Tab Bar）、工具栏（Toolbar）以及物理刘海、灵动岛（Dynamic Island）等系统与硬件遮挡区域。

---

## 3. Google Material Design 3 (M3)

- **官方文档**：`https://m3.material.io/foundations/layout/applying-layout/window-size-classes`
- **窗口尺寸断点（Window Size Classes）、典型布局与边距（Margins）**：

| 窗口尺寸类别 | 宽度范围 | 典型设备 | 典型布局结构 | 页面边距（Margins） |
| --- | --- | --- | --- | --- |
| `Compact` | `< 600dp` | 竖屏手机 | 单栏（single-pane） | `16dp` |
| `Medium` | `600dp – 839dp` | 竖屏平板、展开竖屏折叠屏 | 单栏或过渡多栏 | `24dp`（多栏间距 `24dp`） |
| `Expanded` | `840dp – 1199dp` | 横屏手机/平板/折叠屏、小桌面 | 双栏（如列表-详情） | `24dp` |
| `Large` | `1200dp – 1599dp` | 笔记本、桌面端 | 多栏（主栏 + 辅助栏 / 导航轨） | `24dp` |
| `Extra-large` | `≥ 1600dp` | 大屏桌面、超宽显示器 | 最多三栏（导航 + 主内容 + 侧边面板），内容区需设最大宽度 | `24dp` |

---

## 4. Microsoft Fluent 2

- **官方文档**：`https://fluent2.microsoft.design/layout`
- **基准单位**：`4px` 全局间距基准体系，跨平台统一计量映射：
  - Web React：`px`
  - Android：`dp`
  - iOS：`pt`
- **例外补充值**：`2px`、`6px`、`10px`（仅用于补偿 Fluent 图标内边距，以使整体视觉边界对齐 `4px` 网格）。

---

## 5. IBM Carbon Design System

- **官方文档**：`https://carbondesignsystem.com/elements/spacing/overview/`
- **配套网格**：`2x Grid`
- **完整 13 档间距刻度表**：

| Token | rem 值 | px 值 |
| --- | --- | --- |
| `$spacing-01` | `0.125rem` | `2px` |
| `$spacing-02` | `0.25rem` | `4px` |
| `$spacing-03` | `0.5rem` | `8px` |
| `$spacing-04` | `0.75rem` | `12px` |
| `$spacing-05` | `1rem` | `16px` |
| `$spacing-06` | `1.5rem` | `24px` |
| `$spacing-07` | `2rem` | `32px` |
| `$spacing-08` | `2.5rem` | `40px` |
| `$spacing-09` | `3rem` | `48px` |
| `$spacing-10` | `4rem` | `64px` |
| `$spacing-11` | `5rem` | `80px` |
| `$spacing-12` | `6rem` | `96px` |
| `$spacing-13` | `10rem` | `160px` |

---

## 6. Atlassian Design System

- **官方文档**：`https://atlassian.design/foundations/spacing`
- **基准单位**：`8px`（`space.100 = 8px`）
- **完整 Token 对照表**：

| Token | 基准倍数 | rem 值 | px 值 |
| --- | --- | --- | --- |
| `space.0` | `0x` | `0rem` | `0px` |
| `space.025` | `0.25x` | `0.125rem` | `2px` |
| `space.050` | `0.5x` | `0.25rem` | `4px` |
| `space.075` | `0.75x` | `0.375rem` | `6px` |
| `space.100` | `1x` | `0.5rem` | `8px` |
| `space.150` | `1.5x` | `0.75rem` | `12px` |
| `space.200` | `2x` | `1rem` | `16px` |
| `space.250` | `2.5x` | `1.25rem` | `20px` |
| `space.300` | `3x` | `1.5rem` | `24px` |
| `space.400` | `4x` | `2rem` | `32px` |
| `space.500` | `5x` | `2.5rem` | `40px` |
| `space.600` | `6x` | `3rem` | `48px` |
| `space.800` | `8x` | `4rem` | `64px` |
| `space.1000` | `10x` | `5rem` | `80px` |

---

## 7. Ant Design

- **官方文档**：`https://ant.design/docs/spec/layout`
- **栅格体系**：24 栏栅格（`Row` / `Col`），`span` 取值范围为 `0–24`；同一行内各列 `span` 之和超过 `24` 时自动换行。
- **响应式断点**：
  - `xs`: `< 576px`
  - `sm`: `≥ 576px`
  - `md`: `≥ 768px`
  - `lg`: `≥ 992px`
  - `xl`: `≥ 1200px`
  - `xxl`: `≥ 1600px`
  - `xxxl`: `≥ 1920px`（`v6.3.0+`）
- **间距基准**：以 `8px` 为基准单位，按公式 $y = 8 + 8n\ (n \ge 0)$ 递增。
- **响应式栏间距示例**：`gutter={{ xs: 8, sm: 16, md: 24, lg: 32 }}`。

---

## 8. 编码落地自检清单

在提交或验收前端布局与样式代码前，逐项核对以下 5 项硬性指标：

1. **严禁硬编码随机奇偶像素值**：所有 `margin`、`padding`、`gap` 与栅格 `gutter` 必须引用所选设计系统的官方 Token 或对齐其基准网格（`4px` / `8px` / `8pt`，仅在使用 Fluent 2 图标补偿时允许 `2px`、`6px`、`10px`），禁止出现如 `7px`、`13px`、`17px`、`23px` 等未定义随机值。
2. **触控热区下限达标**：所有面向触控端的可交互元素（按钮、图标入口、开关、列表操作项）实际热区不得小于 `44 × 44 pt`；若视觉图标小于该尺寸，须通过内边距或伪元素热区扩展满足下限。
3. **响应式断点全覆盖**：页面容器与多栏布局须显式适配所选体系的完整断点区间（如 Material Design 3 五档 Window Size Classes 或 Ant Design `xs`–`xxl`/`xxxl`），且断点跨越时页面外边距与栏间 `gutter` 同步切换（如 M3 由 `Compact` 的 `16dp` 切换至 `Medium` 及以上的 `24dp`）。
4. **Safe Area 边界预留**：涉及移动端视图、顶部吸顶导航或底部操作栏时，必须避开系统栏位及物理刘海/灵动岛区域（Web 端配合 `viewport-fit=cover` 与 `env(safe-area-inset-*)` 预留内边距）。
5. **行宽约束与多栏数量上限**：在 `Expanded`、`Large`、`Extra-large` 等宽屏断点下，同一视图最多保留三栏（导航 + 主内容 + 侧边面板），且主内容区必须配置明确的最大宽度上限，避免内容行宽随超宽显示器无约束拉伸。
