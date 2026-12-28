---
name: ui-micro-interactions
description: >-
  前端微交互物理缓动参数、SVG 路径动画与可折叠/玻璃拟态侧边栏状态联动规范。
  Use when 实现或调优 Web 控件级微交互动效（按钮弹簧按压、分段开关挤压拉伸、SVG 描边接力、滑块数值同频、等宽数字缓停计数）及可折叠图标轨或玻璃拟态侧边栏状态联动。
  Do not use for 静态页面栅格/断点/间距体系选型（改用 design-system-layouts）或后端/脚本/非交互页面开发。
---

# UI 微交互与侧边栏动效规范（UI Micro-Interactions）

本技能提供可直接落地的 Web 微交互定量参数与侧边栏多状态联动模式，避免凭感觉写死生硬的 `ease` 过渡或引发圆角畸变、数字抖动。

## 1. 与现有前端资产的分工边界

- **`design-system-layouts`**：管静态栅格、断点、间距 Token 与触控热区下限。
- **`modern-web-guidance`**：管现代 Web 平台原生 API（`<dialog>`、Popover、Container Queries、View Transitions）。
- **`ui-micro-interactions`（本技能）**：管控件级**微交互缓动曲线、形变约束、SVG 描边时序与侧边栏状态联动**。
- **源码参考库**：现成交付组件在云端 `un314/agent-projects-library/design-vault/components/`；362 组 MIT 开源动效源码在云端 `un314/xiaxia-motion-library`（目录速查见 `design-vault/references/xiaxia-motion-catalog.md`）。

## 2. 五类核心微交互定量参数

| 交互模式 | 适用组件 | 核心定量参数 | 实现硬约束 |
| --- | --- | --- | --- |
| **按压回弹（Spring）** | 主按钮、图标按钮、操作卡片 | `cubic-bezier(0.34, 1.56, 0.64, 1)`；按下 `scale(0.89)`；松开回弹过冲约 `+12%` 后回落 `1` | 仅在 `:active` / 指针抬起触发，控制单次过冲时长 `180–260ms`，避免多次来回震荡 |
| **弹性开关（Squash & Stretch）** | 分段切换器（Segmented Control）、胶囊开关 | 滑块起步横向拉伸 `width: 100% -> 164% -> 100%` | **必须动画 `width`（或独立路径/clip）而非 `scaleX`**，防止圆角半径被横向拉扁畸变；轨道与文字保持静止 |
| **描边接力（Draw & Morph）** | 提交成功反馈、复选状态确认 | SVG `stroke-dasharray` / `stroke-dashoffset`；外环绘制 `0% -> 50%`，内部对勾接力 `50% -> 82%` | 通过 `getTotalLength()` 对齐精确路径长度，保持 `stroke-linecap: round` 与 `stroke-linejoin: round` |
| **同频滑块（Unified Curve）** | 音量、价格区间、参数调节滑块 | 统一进度状态 `p ∈ [0, 1]` 驱动 `track = thumb = value` | 拖动阶段零延迟直出（`transition: none`），仅在松手吸附刻点时启用同一时长与同一缓动曲线 |
| **缓停数字（Tabular Settle）** | 看板 KPI、金额、统计计数器 | 缓动 `easeOutCubic`（$1 - (1 - t)^3$）前快后慢精确停靠目标值 | 容器必须设 `font-variant-numeric: tabular-nums;` 与固定最小宽度，杜绝滚动期间左右抖动 |

## 3. 两类侧边栏交互状态规范

### 3.1 可折叠窄图标轨侧边栏（Collapsible Icon-Rail Sidebar）
适用：管理后台、笔记工具、项目看板。
- **结构与状态**：默认展开（图标 + 文字标签，如 `240px`）；点击顶部折叠按钮切换为窄图标轨（如 `64px`），仅保留核心图标，标签平滑淡出并隐藏，主内容区通过 Flex/Grid 自适应扩宽。
- **工程细节**：
  - 过渡动画使用 `width`（侧栏）+ `opacity`/`transform`（文字），时长 `200–240ms`，曲线 `cubic-bezier(0.2, 0, 0, 1)`。
  - 折叠态为图标补充 Tooltip 与 `aria-label`，切换按钮同步维护 `aria-expanded` 状态。

### 3.2 玻璃拟态多态侧边栏（Glassmorphism Stagger Sidebar）
适用：悬浮导航面板、媒体/创意工作台、暗亮双主题切换面板。
- **四项核心状态参数**：
  1. **半透明玻璃层**：`backdrop-filter: blur(16px) saturate(140%)`，叠加低透明度背景与 `1px` 细描边高光。
  2. **触发源展开**：记录点击/触发位置设 `transform-origin`，从触发点弹簧展开而非原地硬显。
  3. **列表错峰入场（Stagger）**：子项设置递进延迟 `transition-delay: calc(var(--i) * 30ms)`（上限总延迟 `≤ 240ms`），同步位移动画与透明度淡入。
  4. **暗色模式多态联动**：底部主题切换时，同步调整玻璃背景透明度、边框明度与整栏 `scale(0.985) -> scale(1)` 微缩放反馈。

## 4. 交互声明与验收底线

编写前端交互或下发 UI 生成指令时，必须显式锁定 3 项要素并通过 2 项检查：
1. **明确触发方式**：指明 `click` / `hover` / `pointerdown` / `drag`，避免歧义。
2. **明确缓动曲线**：区分 `spring`（过冲弹性）与 `ease-in-out` / `easeOutCubic`（平滑无过冲）。
3. **独立描述多状态联动**：例如折叠态、暗色态、禁用态各自的透明度、尺寸与缩放变化。
4. **无障碍降级（硬约束）**：所有动效必须附带 `@media (prefers-reduced-motion: reduce)`，将位移动画与弹簧过冲降级为瞬时切换或极短淡入淡出。
5. **交互验收**：验证无圆角拉伸畸变、无数字宽度抖动、无展开/折叠后的水平滚动条溢出。

## 5. 参考出处

- 侧边栏折叠交互范式参考：Sebastiano Guerriero / Kites Motion（Collapsible Sidebar 示例）
- 微交互参数与玻璃拟态规范：社区 VibeCoding 微交互参数与 Glass Sidebar 交互模式提纯整理
