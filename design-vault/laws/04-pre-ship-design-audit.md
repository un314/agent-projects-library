# 04 · 交付前 10 分钟硬核设计审计清单与评分闸门

> 使用方式：在**任何 UI / 交互 / 海报 / PPT / 视频关键帧**提交或交付前，对照实际源码/截图/渲染图逐项做**二元 `PASS / FAIL` 判定**（禁止“基本符合”“差不多”）。不适用项标 `N/A`（记为通过）。

---

## 总体放行闸门规则

| 判定等级 | 触发条件 | 动作 |
| --- | --- | --- |
| **SHIP（放行）** | A / E 全票通过（`0 FAIL`），且 B 得分 `12/12`、C/D 各 `≥ 9/10` | 允许交付/合并/推送 |
| **NOTE（带注放行）** | A / E 全票通过（`0 FAIL`），B `10–11/12` 或 C/D 各 `7–8/10` | 登记修复项，允许先合并但须排期 |
| **FIX（拦截返工）** | B `7–9/12` 或 C/D `< 7/10` | **禁止合并，先修 FAIL 项再复测** |
| **BLOCK（强制阻断）** | **维度 A 任意 1 项 FAIL**，或 **维度 E 命中任意 1 项 AI-Slop**，或 B `≤ 6/12` | **立即阻断交付，必须重构修复** |

---

## 维度 A：UI 工程与无障碍 P0 阻塞项（10 项 · 零容忍）

- [ ] **A1 语义化与可访问命名**：纯图标按钮有 `aria-label`；表单控件有 `<label>`；动作使用 `<button>`、导航使用 `<a>`/`<Link>`（无 `<div onClick>`）；图片有 `alt` 与显式 `width`/`height`。
- [ ] **A2 键盘焦点可见**：全部交互元素具备 `:focus-visible` 环，无无替代的 `outline: none`；弹窗/抽屉不遮挡焦点。
- [ ] **A3 对比度达标**：正文/次级文本 WCAG 2.2 AA **`≥ 4.5:1`**（大字与核心图形 `≥ 3:1`）；状态指示不单靠红绿区分。
- [ ] **A4 触控热区与 Safe Area**：面向触控端交互热区 **`≥ 44×44px`**；移动端适配 `env(safe-area-inset-*)`；无 `user-scalable=no` 锁死缩放。
- [ ] **A5 表单红线**：无 `onPaste` 阻止粘贴；`type`/`autocomplete`/`inputmode` 正确；错误就近行内显示且含修复指引。
- [ ] **A6 五态完整性**：数据视图覆盖 Default / Loading Skeleton / Empty（含引导 CTA）/ Error（含原因与重试）/ Disabled。
- [ ] **A7 内容溢出防护**：Flex 截断子项有 `min-w-0`；长文本/URL 不撑爆产生横向滚动条；无死角测试过空值与超长标题。
- [ ] **A8 深色模式与原生控件**：深色模式设 `color-scheme: dark` 与 `<meta name="theme-color">`；原生 `<select>` 显式指定底色与文字色。
- [ ] **A9 性能与 URL 状态**：>50 项列表有虚拟化或 `content-visibility: auto`；筛选/分页/Tab 同步 URL Query；日期/数字走 `Intl.*`。
- [ ] **A10 危险操作防护**：删除、清库、转账、发布等不可逆操作有二次确认或 Undo 撤销窗口。

---

## 维度 B：UX 交互心理学 12 点速检（源自 `keysjoao/laws-of-ux-skills`）

| # | 检查项 | 对应定律 | 判定 |
| --- | --- | --- | --- |
| B1 | 主操作全屏最突出（最大/高对比/易触及） | Fitts / Von Restorff | PASS / FAIL |
| B2 | 单级可见选项/导航/筛选项 **≤ 7 个**（更多分组折叠） | Hick / Miller | PASS / FAIL |
| B3 | 相关元素视觉成组（组内 `gap: 8px` / 组间 `24–32px`） | Proximity / Common Region | PASS / FAIL |
| B4 | 交互响应 **`< 400ms`** 有反馈（乐观更新/微过渡/骨架屏） | Doherty Threshold | PASS / FAIL |
| B5 | 符合平台惯例（桌面左/顶导航、标签在输入框上方、表头排底分页） | Jakob's Law | PASS / FAIL |
| B6 | 交互元素均有 `hover`/`active`/`focus-visible` 清晰状态变化 | Aesthetic-Usability / Flow | PASS / FAIL |
| B7 | 多步流程可见进度（“第 X/Y 步”或百分比条） | Goal-Gradient / Zeigarnik | PASS / FAIL |
| B8 | 移动端/触控按钮、开关与复选热区 `≥ 44×44px` | Fitts's Law | PASS / FAIL |
| B9 | 空态/错误态非死胡同，提供清晰说明与下一步主操作 | Peak-End Rule | PASS / FAIL |
| B10 | 信息合理分块（长表单 `<fieldset>`、长文有明确小标题） | Chunking / Cognitive Load | PASS / FAIL |
| B11 | 视觉层级分明（标题 > 副标 > 正文 > 辅助，字号/字重对比明确） | Selective Attention / Prägnanz | PASS / FAIL |
| B12 | 默认智能隐藏复杂性（推荐预设 + 高级选项折叠） | Tesler's Law / Occam's Razor | PASS / FAIL |

---

## 维度 C：动效与物理性能审计（10 项）

- [ ] **C1 频率门禁**：高频操作（日百次）与全部键盘快捷键触发动作**零动画或瞬显**。
- [ ] **C2 时长适配**：生产力/控制台 UI 动效 **`< 300ms`**（理想 `150–200ms`）；打磨型弹窗/抽屉 `200–450ms`。
- [ ] **C3 无障碍降级**：全局存在有效的 `@media (prefers-reduced-motion: reduce)`；长于 5s 的自动播放动画提供暂停。
- [ ] **C4 合成层属性**：仅动画 `transform` / `opacity` / `clip-path`；**严禁 `transition: all`** 与无必要布局属性（`top`/`left`/`height`）动画。
- [ ] **C5 物理起点与源头**：缩放入场起点 **`scale(0.9+)`**（禁 `scale(0)`）；下拉/Popover `transform-origin` 指向触发源。
- [ ] **C6 可中断与拖拽直写**：高频可重触发交互用 CSS `transition`/Spring（禁死板 `@keyframes`）；拖拽直接写 `style.transform`（禁高频改 CSS 变量）。
- [ ] **C7 Enter / Exit 非对称**：退场比入场更短更克制；Tooltip 同组首个延迟，后续瞬显。
- [ ] **C8 无 Motion Gap**：关键条件切换/Tab/折叠面板无生硬闪烁跳变（合理锚定或轻过渡）。
- [ ] **C9 无 `will-change` 滥用**：未对 `*` 或静态大面积元素常驻 `will-change`。
- [ ] **C10 动量阈值**：滑动关闭/抽屉手势采用速度阈值（`v > 0.11`）而非死板固定距离阈值。

---

## 维度 D：视觉美学、排版与 CJK 精细度（10 项）

- [ ] **D1 `60-30-10` 与色域**：单画面最多 **1 个低饱和主强调色**；新项目优先使用 OKLCH 与 Radix 12 步语义色阶（禁彩虹数据图与发浊 sRGB 渐变）。
- [ ] **D2 留白与网格**：首屏/海报/PPT 有效留白 **`≥ 35%`**；严格对齐 4px/8px 基准网格（无 `7px/13px/17px` 随意散值）。
- [ ] **D3 字体纪律**：同画面 **`≤ 2` 套字体族**（正文+等宽）；字号阶梯遵循模块化倍率（4–6 档）。
- [ ] **D4 CJK 排版硬规**：完整中英文回退链；中文正文行高 **`1.6–1.8`**（UI 紧凑不低于 `1.45`）；设 `line-break: strict` 与标题 `text-wrap: balance`。
- [ ] **D5 符号与数字**：省略号 `…`、弯引号 `“` `”`、单位不换行空格 `&nbsp;`；KPI 与表格数字强开 **`tabular-nums`**。
- [ ] **D6 非纯黑正文与边界**：未使用 `#000000` 直出大段正文；浅色用淡多层阴影或 `1px` 低透明边，深色用明度阶梯 + `rgba(255,255,255,0.08)` 细边。
- [ ] **D7 同心圆角与光学对齐**：嵌套容器满足 $R_{\text{inner}} = \max(0, R_{\text{outer}} - p)$；图标按钮与非对称三角形完成光学偏移补偿。
- [ ] **D8 端侧架构分离**：桌面后台采用左固定导航 + 顶面包屑 + 左下账号菜单 + 流体工作区，窄屏抽屉，**未照搬手机胶囊底栏**，顶栏无冗余「刷新/跳 C 端」按钮。
- [ ] **D9 信息密度与数据墨水比**：图表去 3D/多余网格线/装饰背景，优先直接标注；表格无竖向网格线且数值右对齐。
- [ ] **D10 平面成图实测**（仅平面/卡片）：运行 `systems/card-design/scripts/card_audit.py` 通过死空白与满画幅检测；海报/分镜无蜡像肤质与平光 AI 感。

---

## 维度 E：AI-Slop 一票否决清单（10 项 · 命中任意 1 项即 BLOCK）

- [ ] **E1 视觉霓虹塑料感**：深蓝/纯黑底配高饱和青紫霓虹发光、漂浮模糊彩色光球、满屏厚毛玻璃。
- [ ] **E2 解释性废话与信息重复**：满屏灰色小字解释段落、KPI 主数字下再堆解释副数字、跨页重复堆砌同一列表。
- [ ] **E3 脉冲指示灯**：任意无豁免的 `animate-pulse` / `glow` / `breathe` / 循环闪烁在线小圆点。
- [ ] **E4 全页模糊入场**：同视图 `≥ 3` 个不同组件共用 `filter: blur()` 入场（或正文挂载模糊）。
- [ ] **E5 无差别悬停放大**：同视图 `≥ 3` 个不同组件共用同款 `hover:scale-105`。
- [ ] **E6 列表错峰泛滥**：同视图 `≥ 2` 个业务列表启用 `staggerChildren` / 延迟错峰入场。
- [ ] **E7 工具类弹性回弹**：下拉、开关、模态框、菜单、设置面板任意出现 `bounce > 0` 弹性过冲。
- [ ] **E8 全元素同款淡入**：同视图 `≥ 4` 个不同组件套用完全一致的 `fadeInUp` 入场参数。
- [ ] **E9 静态内容延迟挂载**：`<h1>`/`<h2>`/`<p>`/`<nav>` 存在无功能的挂载淡入延迟阅读。
- [ ] **E10 廉价模板与图标混用**：PPT 默认纯白+蓝渐变顶栏、3D 立体饼图、线性/面性/3D 图标粗细混用。

---

## 标准极简审计输出格式

```text
## 审计结论：<SHIP | NOTE | FIX | BLOCK>
- A（工程P0）: 10/10 | B（UX 12点）: 12/12 | C（动效）: 9/10 | D（美学CJK）: 10/10 | E（AI-Slop）: 0 命中

## 发现问题（file:line — 单行修复）
src/components/Sidebar.tsx:42 - [A1] 折叠按钮缺 aria-label → 添加 aria-label="折叠侧边栏"
src/components/StatusDot.tsx:18 - [E3] animate-pulse 违反脉冲红线 → 移除动画，改为静态圆点+状态文本
src/styles/app.css:91 - [C4] transition: all → 显式改为 transition: transform 180ms ease, opacity 180ms ease
```
