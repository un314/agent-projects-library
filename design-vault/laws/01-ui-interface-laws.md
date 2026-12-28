# 01 · UI 视觉与界面工程定律全书

> 本书融合工业设计公理、信息可视化定量原则、东亚 CJK 排版工程规范、感知色彩空间体系与 Web 平台界面工程硬规。所有条款均为**可执行约束**，用于编码前锁定基准及代码评审逐条比对。

---

## 第 1 章：Dieter Rams 工业设计 10 大原则（软硬件界面映射）

> 来源：`joe-bell/tenprinciples.design`（`Apache-2.0`）及 Dieter Rams 公开十原则。

| # | 原则 | 界面工程映射规则 | 违反红旗 |
| --- | --- | --- | --- |
| 1 | **创新（Innovative）** | 用原生能力与新结构解决旧交互痛点（如命令面板、本地快捷键、流体容器查询），不为炫技造轮子 | 模仿旧式多级弹窗或堆砌无意义 3D 视效 |
| 2 | **实用（Useful）** | 每个控件必须直接服务于用户的核心任务或决策，信息层级按任务频次排布 | 在主操作区堆放营销口号、冗余「刷新」或装饰指标 |
| 3 | **审美（Aesthetic）** | 审美是日常高频工具的可用性组成部分；靠比例、对齐、对比和字距建立秩序 | 混用多套圆角/阴影/描边风格或套用默认未调校模板 |
| 4 | **易懂（Understandable）** | 控件外观本身即表达其可操作性与结果（Affordance）；状态变化无需读说明书 | 自造晦涩图标无文字/Tooltip、用抽象词命名按钮（如“确定”“继续”） |
| 5 | **克制（Unobtrusive）** | 工具退居用户内容之后；界面是中性的工作台，不抢夺用户注意力 | 大面积高饱和背景、脉冲灯、满屏弹窗与宣传语 |
| 6 | **诚实（Honest）** | 严禁欺骗性设计（Dark Patterns）；进度条反映真实状态，价格/风险/副作用透明 | 假装“即将售罄”、隐藏取消入口、把广告伪装成系统通知 |
| 7 | **持久（Long-lasting）** | 避开转瞬即逝的视觉噱头（重拟物、霓虹赛博风），采用经得起时间检验的网格与中性色阶 | 盲目堆砌当季潮流效果导致半年内显陈旧 |
| 8 | **细节完备（Thorough down to the last detail）** | 覆盖五态（默认/加载/空/错/禁用）、极长文本溢出、键盘聚焦、窄屏重排与 CJK 标点禁则 | 只做理想数据截图态，一填长标题或空数组就破版 |
| 9 | **环保/低耗（Environmentally friendly）** | 降低渲染与传输消耗：GPU 合成动画、图片懒加载、按需虚拟化、避免轮询与冗余依赖 | 无意义常驻背景模糊动画或一次渲染数千 DOM 节点 |
| 10 | **少即是多（As little design as possible）** | 删除一切不承担功能与秩序作用的装饰元素；聚焦本质 | 在 KPI 数字下再叠副数字解释、重复列表、满屏灰色注释小字 |

---

## 第 2 章：Edward Tufte 信息设计定律

> 来源：`edwardtufte/tufte-css`（`MIT`）及 Edward Tufte 公开信息设计理论。

1. **数据墨水比最大化（Data-Ink Ratio）**：
   $$\text{Data-Ink Ratio} = \frac{\text{用于呈现不可删除核心数据的墨水/像素}}{\text{图形总墨水/像素}} \to 1$$
   删除冗余网格线、粗边框、背景斑马纹重色、3D 透视柱/饼图、多余外框与装饰图标。
2. **禁止图表垃圾（No Chartjunk）**：禁用斜纹填充、发光描边、渐变柱体、立体阴影、与数据无关的插画背景。
3. **直接标注优先（Direct Labeling）**：曲线与柱体末端直接标出系列名与精确数值，消除视线在“图例 ↔ 数据”之间来回跳跃的认知成本。
4. **Booktabs 三线表规则**：数据表仅保留表头顶线、表头底线与表尾底线（或极淡水平行分割线 `1px solid rgba(...)`）；**禁止竖向网格线**；数字右对齐、文本左对齐、表头与列对齐方式一致。
5. **高密度并置与微图（Small Multiples）**：对比多组同类数据时，复用统一坐标轴比例尺并排呈现小型图表，让眼睛凭空间差异秒级识别模式，而不是堆进一张 12 条线纠缠的大图。
6. **边注与就近注释（Sidenotes / Margin Notes）**：长文或研究报告桌面端优先采用 `主栏（约 55%–62%）+ 边注栏` 结构，引用/解释与正文同一水平视线读取，取代频繁跳转文末脚注；移动端折叠为行内可展开说明。
7. **完整性约束（Lie Factor ≈ 1）**：柱状图 Y 轴基线必须从 `0` 开始；面积图按二维半径开方映射而非直接把数值当半径；双 Y 轴图表仅在物理量纲强相关且明确标注时使用。

---

## 第 3 章：空间、栅格、模块化字阶与光学对齐

> 6 大官方设计系统（Apple HIG / M3 / Fluent 2 / Carbon / Atlassian / Ant Design）的精确断点、栅格列数、Spacing Token 与触控热区下限详见 [`../systems/design-system-layouts/SKILL.md`](../systems/design-system-layouts/SKILL.md)，本节仅补充通用几何与排版定律。

### 3.1 模块化字阶倍率表（Modular Type Scale）

| 倍率名称 | 公比 | 典型场景 | 示例阶梯（基准 `16px`） |
| --- | --- | --- | --- |
| Major Second | `1.125` | 高密度企业后台、表格/仪表盘 | `12.6 / 14.2 / 16 / 18 / 20.3 / 22.8` |
| Minor Third | `1.200` | 通用 SaaS Web 应用、工具产品 | `11.1 / 13.3 / 16 / 19.2 / 23 / 27.6 / 33.2` |
| Major Third | `1.250` | 内容型文档、标准博客、移动端主界面 | `12.8 / 16 / 20 / 25 / 31.3 / 39` |
| Perfect Fourth | `1.333` | 商业官网、营销着陆页、编辑类杂志 | `12 / 16 / 21.3 / 28.4 / 37.9 / 50.5` |
| Augmented Fourth | `1.414` | 报告封面、大字报式 PPT 主标题 | `16 / 22.6 / 32 / 45.3 / 64` |
| Perfect Fifth | `1.500` | 极简画册、海报 Hero 强戏剧对比 | `16 / 24 / 36 / 54 / 81` |

- **硬约束**：同一界面字号等级控制在 **4–6 档**以内；字重控制在 **2–3 档**（如 `400 / 500 / 600` 或 `400 / 600 / 700`）；同一画面最多 **2 套字体族**（标题/正文 + 等宽数字）。

### 3.2 同心圆角嵌套公式（Concentric Border Radius）

容器嵌套子元素且间距为 $p$ 时，内圆角须与外圆角同心，避免内角过尖或过臃肿：

$$R_{\text{inner}} = \max(0,\; R_{\text{outer}} - p)$$

- 例：卡片 `border-radius: 16px`、`padding: 8px`，内部图片/按钮应为 `8px`；`padding: 16px` 以上时内角可降至 `4–6px` 或直角。
- 全站统一圆角阶梯（例：输入框/小按钮 `6px`、常规按钮/徽章 `6–8px`、卡片 `12px`、模态框 `16px`、胶囊 `9999px`），禁止随手写 `7px / 11px / 19px`。

### 3.3 光学对齐原则（Optical vs. Geometric Alignment）

当数学绝对居中在肉眼中显得偏斜时，以视觉质心为准：
1. **带图标按钮**：图标侧内边距比纯文字侧缩减 `2–4px`（如 `padding: 0 16px 0 12px`）。
2. **非对称几何图标**：播放三角形向右微偏 `1–2px`（使其三角形质心与圆形容器圆心重合）；返回/前进箭头按重心补偿。
3. **圆形/尖角字形越界（Overshoot）**：大号标题首字若为 `O / C / Q` 或汉字撇捺，左边界允许微负偏移 `-0.04em ~ -0.06em` 以和直边字符视觉对齐。
4. **视觉重心与行宽**：西文正文最佳阅读行宽 `45–75ch`（理想 `65ch`）；中文正文最佳行宽 **`32–42` 个汉字**（约 `560–720px`）。

### 3.4 表面深度与边框分层策略

- **浅色模式**：优先用透明多层极淡阴影或 `1px solid rgba(0, 0, 0, 0.06–0.10)` 实线边框分层（阴影适应多背景且支持平滑过渡）：
  ```css
  box-shadow:
    0 0 0 1px rgba(0, 0, 0, 0.06),
    0 1px 2px -1px rgba(0, 0, 0, 0.06),
    0 2px 4px 0 rgba(0, 0, 0, 0.04);
  ```
- **深色模式**：阴影辨识度低，改用**背景明度阶梯**（底面 L≈0.14 → 卡片 L≈0.18 → 弹层 L≈0.22）配合 `1px solid rgba(255, 255, 255, 0.08)` 极细高光边。
- **层级上限**：同一视图最多 4 个 Elevation 层级（底 / 面 / 弹层 / 模态），禁止卡片套卡片超过 2 层。

---

## 第 4 章：东亚 CJK 与中英混排排版工程定律

> 蒸馏自 `kzhrknt/awesome-design-md-jp`（`MIT`），针对简体中文/繁体中文/日文混排特性做工程适配。

### 4.1 字体回退链（Fallback Chain）

禁止只声明单一中文字体。西文几何/数字优先或中文字体优先须明确一致，最后必须以通用族兜底：

```css
/* 现代无衬线中文界面 */
--font-sans: "Inter", "PingFang SC", "Hiragino Sans GB", "HarmonyOS Sans SC",
             "Noto Sans SC", "Microsoft YaHei", system-ui, sans-serif;

/* 编辑/长文衬线中文 */
--font-serif: "Newsreader", "Songti SC", "Source Han Serif SC",
              "Noto Serif SC", "SimSun", Georgia, serif;

/* 代码、KPI、金额与时间序列数字 */
--font-mono: "JetBrains Mono", "SFMono-Regular", Menlo, Consolas, monospace;
```

### 4.2 行高、字距与阅读节奏

| 角色 | 西文常规 | **CJK 东亚强制标准** | 原因说明 |
| --- | --- | --- | --- |
| 长文正文 | `1.45–1.55` | **`1.65–1.80`** | 方块字字面率高（近满格），紧行高易产生行间粘连 |
| UI 紧凑正文/表格 | `1.35–1.45` | **`1.50–1.60`** | 最低不得低于 `1.45`（严禁正文 `line-height: 1.2`） |
| 标题 H1–H3 | `1.1–1.2` | **`1.25–1.40`** | 汉字笔画纵向密度高，换行需留呼吸缝 |
| 正文字距 | `0` | **`0` ~ `0.02em`**（日文 `0.04em`） | 中文勿过度拉宽，避免破坏词组识别 |
| 大标题字距 | `-0.03em` | **`-0.015em` ~ `0`** | 负字距过重会导致汉字笔画相撞 |

### 4.3 禁则处理、断行与 OpenType 特性

```css
/* 标点禁则与长 URL 溢出防护 */
body {
  line-break: strict;            /* 严格行首/行末标点禁则 */
  overflow-wrap: break-word;     /* 防止超长 URL/Hash 撑爆容器 */
  text-rendering: optimizeLegibility;
}

/* 标题平衡断行，避免孤字落单 */
h1, h2, h3 {
  text-wrap: balance;
  font-feature-settings: "kern" 1, "palt" 1; /* 东亚标点比例挤压，用于标题与导航 */
}

/* 正文段落避免末尾孤字；表格/KPI 数字强制等宽 */
p { text-wrap: pretty; }
.numeric, table td.num, .kpi-value {
  font-variant-numeric: tabular-nums;
}
```

- **禁则字符集合**：行首禁 `）」』】〕〉》》、。，．・：；？！`；行末禁 `（「『【〔〈《`。
- **竖排与注音**（出版/东方美术风格适用）：`writing-mode: vertical-rl; text-orientation: mixed;`；生僻字/拼音注音使用语义化 `<ruby><rt></rt></ruby>`。

### 4.4 CJK 色彩与符号禁忌

1. **禁止纯黑 `#000000` 正文**与高对比死白 `#FFFFFF` 大底长期直读：浅色模式优先 `#111315`–`#22201E` 配 `#FAF9F6`–`#F7F6F2` 暖白底（或纯白卡片置暖灰底上），降低视觉眩光与卤化效应。
2. **禁止全角/半角混用**：英文与数字统一半角，中文句子内标点统一全角（技术术语/代码块内统一半角）。
3. **真实排版标点**：省略号用 `…`（不用 `...`）；加载态文案以 `…` 结尾（如 `加载中…`）；西文引号用 `“` `”`（不用直引号 `"`）；数字与单位之间用不换行空格（`10&nbsp;MB`、`⌘&nbsp;K`）。

---

## 第 5 章：感知色彩工程与对比度定量定律

### 5.1 OKLCH 感知均匀色彩空间（取代易失真 HSL）

> 来源：`evilmartians/oklch-picker`（`MIT`）。

HSL 中相同 `L`（如 `50%`）下，黄色肉眼极亮而蓝色极暗，无法保证可访问性与色调一致性。**工程新项目一律优先用 `oklch(L C H / a)` 定义色板与渐变**：
- **L（Lightness，感知亮度 `0%–100%`）**：决定文本与背景对比度，跨色相保持 L 相同即可维持等量明度对比。
- **C（Chroma，彩度 `0–0.4`）**：独立控制鲜艳度，中性灰 `C ≤ 0.015`，UI 强调色通常控制在 `0.10–0.22`，避免荧光失真。
- **H（Hue，色相 `0–360°`）**：独立旋转色相而不改变明暗关系。
- **防发灰渐变**：`background: linear-gradient(in oklch, var(--c1), var(--c2));`（消除 sRGB 补色插值中间发灰发浊问题）。

### 5.2 Radix 12 步语义色阶定律

> 来源：`radix-ui/colors`（`MIT`）。明暗两套主题自动配对，严禁跳过阶梯随意混取。

| 步骤 | 语义用途 | 工程绑定规则 |
| --- | --- | --- |
| **1** | 应用底层背景（App background） | 页面 `<body>` 最底色 |
| **2** | 次级微弱背景（Subtle background） | 侧栏、斑马表淡行、工具条底色 |
| **3** | UI 元素默认背景（UI element bg） | 卡片/输入/徽章默认填充 |
| **4** | UI 元素悬停背景（Hovered UI bg） | `:hover` 态面色 |
| **5** | UI 元素激活/选中背景（Active/Selected bg） | `:active`、当前选中菜单行 |
| **6** | 极弱边框与分割线（Subtle border） | 不可交互面板分隔线 |
| **7** | 常规边框与焦点环基底（UI border / focus ring） | 输入框、按钮默认描边 |
| **8** | 悬停边框与强分隔（Hovered border） | 交互态描边加深 |
| **9** | 纯色强调（Solid backgrounds） | **最高纯度色阶**，主按钮/关键状态底色 |
| **10** | 纯色强调悬停（Hovered solid bg） | Step 9 对应的 `:hover` 压暗/提亮态 |
| **11** | 低对比辅助文本（Low-contrast text） | 次级说明、标签、元数据（须仍达 AA 对比度） |
| **12** | 高对比主文本（High-contrast text） | 正文标题、核心数值 |

### 5.3 对比度定量标准（WCAG 2.2 与 APCA 学术参考）

**WCAG 2.2 硬线（法定与通用验收基准）**：
- 普通文本（`<18pt` / `<24px` 常规，或 `<14pt` 粗体）：AA **`≥ 4.5:1`**，AAA `≥ 7:1`。
- 大文本（`≥24px` 常规，或 `≥18.67px` 粗体）：AA **`≥ 3:1`**，AAA `≥ 4.5:1`。
- 非文本 UI 组件边界、图标与焦点环：AA **`≥ 3:1`**。
- 触控目标最小尺寸（WCAG 2.2 Target Size AA）：`≥ 24×24 CSS px`（**本项目与 Apple HIG 统一拉高执行 `≥ 44×44 px` 触控热区**）。

**APCA（$L^c$）感知对比度参考阈值**（*仅引用公开学术阈值作极性敏感设计校核，源自 [Myndex/SAPC-APCA](https://github.com/Myndex/SAPC-APCA) 公开研究；因该仓为 `Beta Non-Com` 非商用协议，本库未复制其任何源码*）：
- 极性差异：浅底深字与深底浅字肉眼敏感度不同，**深底浅字建议字重加粗或字号放大 `1px`**。
- $|L^c| \ge 90$：高可读长文正文优选区间（如 14px–16px 400 字重）。
- $|L^c| \ge 75$：常规正文最低推荐阈值（≥18px 400 或 ≥14px 600）。
- $|L^c| \ge 60$：内容文本/大号标题/表格重要标签可接受下限（≥24px 400 或 ≥16px 700）。
- $|L^c| \ge 45$：大标题（≥36px）、关键非文本图标与图形元素。
- $|L^c| \ge 15$：仅限纯装饰分割线/禁用态轮廓（绝对不可用于正文）。

### 5.4 数据可视化三类科学色带定律

> 来源：`d3/d3-scale-chromatic`（`ISC`）。

| 数据类型 | 必须选用的色带 | 典型色板参照（色盲友好） | 禁用错误 |
| --- | --- | --- | --- |
| **Sequential（顺序/连续单调）** | 单色或感知单调亮度递增色带 | `Viridis` / `Cividis` / `Inferno` / 单色 `Blues` | 用彩虹色（`Rainbow`/`Jet`）伪造顺序，导致视觉假边界 |
| **Diverging（发散/正负双极）** | 以中性浅灰/白为零点中轴，向两极等亮度展开 | `RdBu` / `PuOr` / `BrBG`（避免红绿纯配） | 零点偏移或左右两端肉眼亮度严重失衡 |
| **Categorical（分类/无序离散）** | 等亮度、高色相区分度离散色板（≤ 8 类） | `Okabe-Ito` / `Tableau10`（超 8 类须归并“其他”） | 给无序分类强加由浅到深的伪数值顺序 |

- **色盲安全红线**：不得仅靠红/绿区分状态（如成功/失败、涨/跌），必须**同时叠加图标形状、正负符号或文字标签**。

---

## 第 6 章：Vercel Web 界面工程 17 类硬定律

> 完整蒸馏自 `vercel-labs/web-interface-guidelines`（`MIT`）。

1. **Accessibility（无障碍）**：纯图标按钮必设 `aria-label`；表单控件必绑 `<label>` 或 `aria-label`；动作必用 `<button>`、导航必用 `<a>`/`<Link>`（禁 `<div onClick>`）；装饰图标设 `aria-hidden="true"`；图片必设 `alt`（装饰设 `alt=""`）；异步提示设 `aria-live="polite"`；语义 HTML 优先于手写 ARIA；标题按 `<h1>–<h6>` 严格层级且提供 skip link；锚点标题设 `scroll-margin-top`。
2. **Focus States（焦点态）**：所有交互元素必须有可见 `:focus-visible` 环（禁无替代的 `outline: none`）；复合控件用 `:focus-within`；吸顶栏/悬浮层不得遮盖当前聚焦元素。
3. **Forms（表单）**：输入框设 `autocomplete` 与有意义 `name`；匹配 `type`（`email`/`tel`/`url`/`number`）与 `inputmode`；**严禁阻止粘贴（禁 `onPaste` + `preventDefault`）**；标签可点击扩大热区；邮箱/验证码/用户名设 `spellCheck={false}`；非鉴权字段可设 `autocomplete="off"` 避免密码管理器误弹；复选/单选与标签共享单一热区；提交按钮直到请求发出才禁用并切加载态；校验错误就近行内显示且提交失败聚焦首个错误字段；未保存离开前给确认提示。
4. **Animation（动效基础）**：强制尊重 `prefers-reduced-motion`；仅动画 `transform`/`opacity`/`clip-path`；**严禁 `transition: all`**（必须显式列属性）；设正确 `transform-origin`；SVG 变形放在 `<g>` 上并设 `transform-box: fill-box; transform-origin: center`；动效必须可中断；超过 5s 的自动播放运动需提供暂停控制。（完整决策定律见 `02-ux-interaction-laws.md`）
5. **Typography（排版符号）**：用 `…` 替代 `...`；弯引号 `“` `”`；`&nbsp;` 防单位断行；数字列强制 `tabular-nums`；标题用 `text-wrap: balance`。
6. **Content Handling（极端内容防护）**：文本容器必设 `truncate` / `line-clamp-*` / `break-words`；**Flex 子项必须加 `min-w-0`** 才能正确省略号截断；必须测试空串、超短、常态、超长 4 类用户内容。
7. **Images（图片）**：`<img>` 显式写 `width` 与 `height`（防 CLS 布局偏移）；首屏以下 `loading="lazy"`；首屏关键大图 `fetchpriority="high"`。
8. **Performance（性能）**：列表超过 **50 项**考虑虚拟化或 `content-visibility: auto`；渲染期内禁止读写布局属性（`getBoundingClientRect` / `offsetHeight`）；读写批量分离；外部字体/CDN 预连接 `<link rel="preconnect">`，关键字体 `preload` + `font-display: swap`；短循环演示优先压缩 `<video autoplay muted loop playsinline>` 替代体积膨胀的 GIF。
9. **Navigation & URL State（导航与状态）**：筛选、标签、分页、展开面板状态同步至 URL Query，支持刷新复现与分享；链接支持 `Cmd/Ctrl+Click` 与中键新标签打开；破坏性操作必须有二次确认或可撤销窗口（Undo）。
10. **Touch & Interaction（触控与交互）**：设 `touch-action: manipulation` 消除双击缩放延迟；弹窗/抽屉内设 `overscroll-behavior: contain`；细指针设备（鼠标）页面仅在 `@media (pointer: fine)` 下考虑抑制橡皮筋滚动；拖拽期间禁选中文字；所有手势操作（拖拽/滑动/捏合）必须提供点击或键盘替代方案；`autoFocus` 仅在桌面端单一主输入框克制使用，移动端禁用。
11. **Safe Areas & Layout（安全区与布局）**：全屏/异形屏配合 `viewport-fit=cover` 与 `env(safe-area-inset-*)`；容器修根因防横向溢出滚动条；布局优先 CSS Flex/Grid 而非 JS 测量。
12. **Dark Mode & Theming（深色与主题）**：深色根元素设 `color-scheme: dark`（修正原生滚动条与表单控件配色）；`<meta name="theme-color">` 同步背景色；Windows 下原生 `<select>` 显式设定 `background-color` 与 `color`。
13. **Locale & i18n（国际化）**：日期/时间/数字/货币一律走 `Intl.DateTimeFormat` / `Intl.NumberFormat`，禁硬编码拼接格式；语言探测走 `Accept-Language` / `navigator.languages` 而非 IP；品牌名、代码标识符加 `translate="no"` 防机器翻译错乱。
14. **Hydration Safety（水合安全）**：受控输入 `value` 必配 `onChange`；服务端与客户端时间/随机值渲染需防 Hydration 不匹配。
15. **Hover & Interactive States（交互对比度）**：所有按钮/链接具备 `:hover` 视觉反馈；`hover / active / focus` 状态的对比度须明显强于静止态。
16. **Content & Copy（界面文案）**：主动语态；数量用阿拉伯数字（“8 项变更”）；按钮使用具体“动词 + 对象”（如“保存密钥”，禁笼统“确定/继续”）；报错信息必须含“原因 + 下一步修复方法”；克制无废话，严禁解释性灰字堆砌。
17. **Web 端侧架构分离硬规（本地规则固化）**：桌面端后台/控制台采用**左固定导航栏（可折叠窄轨）+ 顶栏面包屑与上下文操作 + 左下角账号菜单（含改密/退出）+ 宽幅流体工作区**，窄屏降级抽屉；**禁止照搬手机 App 底部/顶部胶囊导航**，顶栏禁堆冗余「刷新」「跳 C 端首页」按钮。

### 必查 14 项前端工程反模式（命中即修）
`user-scalable=no` / `maximum-scale=1` 禁缩放 | `onPaste` 阻止粘贴 | `transition: all` | 无替代的 `outline: none` | `onClick` 模拟链接跳转 | `<div onClick>` 充当按钮 | 图片缺 `width`/`height` | >50 项长列表未虚拟化 | 输入框缺 `<label>` | 纯图标按钮缺 `aria-label` | 硬编码日期货币格式 | 移动端滥用 `autoFocus` | 大体积 GIF 替代静音 MP4 | 仅手势无点击/键盘替代。

---

## 第 7 章：界面五态完整性规范

任何数据驱动视图与异步组件交付前，必须完整定义并实测以下 5 种状态（禁只写 Happy Path）：

| 状态 | 定量与交互规范 | 禁止行为 |
| --- | --- | --- |
| **Default（常态）** | 信息层级清晰、主操作唯一突出、对齐网格 | 数据过密无留白或全屏同权重平铺 |
| **Loading（加载态）** | 与真实内容几何结构一致的骨架屏（Skeleton）；`<300ms` 瞬时响应不闪骨架 | 全屏阻塞 Spinner 闪烁或页面高度跳变（CLS） |
| **Empty（空态）** | 简洁图标/插图 + 1 句事实说明 + **1 个明确的下一步主操作按钮** | 白屏、孤零零“暂无数据”死胡同 |
| **Error（错误态）** | 指出具体原因 + **可执行的修复建议/重试按钮**（保留用户已填表单内容） | 裸露 `500 Internal Server Error`、清空用户输入 |
| **Disabled / No-Permission（禁用/无权态）** | 降低视觉对比度并给出原因提示（Tooltip 或简洁行内说明，禁用态仍可聚焦解释） | 点击毫无反应、悄悄隐藏导致用户找不到入口 |
