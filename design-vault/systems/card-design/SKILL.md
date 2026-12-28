---
name: card-design
description: >-
  社媒卡片、竖版海报、信息图与封面视觉美术设计系统（9 套中文命名风格、配色 hex、中文字体层级、满画幅布局法则与 PNG 死空白自动质检脚本）。
  Use when 生成或优化小红书知识卡、1080×1920 竖版营销海报、16:9 横版金句/数据卡、对比图、封面排版配色，或排查平面视觉死空白与 AI 廉价感。
  Do not use for 交互式 Web 应用布局栅格（改用 design-system-layouts）或控件微交互动效（改用 ui-micro-interactions）。
---

# 平面美术与社媒卡片视觉设计系统（Card Design）

本技能是一套独立可执行的**平面视觉规范 + 确定性 PNG 死空白质检门禁**（基于 HTML/CSS 渲染后截图交付）。在编写海报、知识卡或封面 HTML 前，按下列五步锁定风格与版式，避免模板化 PPT 与 AI 塑料感。

## 1. 五步标准执行流

1. **锁定风格立场**：读取 [styles.md](references/styles.md)，从 9 种命名风格（瑞士极简 / 杂志编辑 / 新中式墨韵 / 奶油温柔 / 多巴胺 Y2K / 高奢黑金 / 手账贴纸 / 极客终端 / 植物清新）中选定 1 套，整套卡片全程锁定其字体、配色与边框性格，不中途混搭。
2. **锁定配色与字体层级**：参考 [palettes.md](references/palettes.md) 与 [typography.md](references/typography.md)——大标题遵守「字越大越细」（`Thin/Light/Medium` 靠字号与留白建立层级），手机端正文 `≥ 28px`，正文不用纯黑 `#000000`。
3. **锁定画幅与内容骨架**：按第 2 节画幅表锁定像素，按 [card-recipes.md](references/card-recipes.md) 选用对应骨架（封面 / 账本 / 管线 / 对比 / 矩阵 / 数据 / 金句）并满足最小信息密度线。
4. **过反 AI 廉价感底线**：对照 [anti-ai-slop.md](references/anti-ai-slop.md) 与 [layout-laws.md](references/layout-laws.md) 排查：禁蓝紫霓虹渐变、禁 `bg-clip-text` 渐变字、禁 emoji 冒充图标（改用 1.5px 线性 SVG 图标如 Lucide）、内容纵向跨度 `≥ 80%` 画高且无理由空白带 `≤ 15%`。
5. **确定性 PNG 死空白质检（硬门禁）**：渲染截图后运行本地脚本核验（按需拉取 `design-vault/systems/card-design` 后执行），存在 `FAIL` 时按 `layout-laws.md` 欠填修正阶梯重排重渲：
   ```powershell
   py "<fetched_card_design_dir>/scripts/card_audit.py" audit -f "<card.png>"
   ```

## 2. 主流画幅规格表

| 场景类型 | 标准画幅（px） | 纵横比 | 核心结构与红线 |
| --- | --- | --- | --- |
| **竖版营销海报** | `1080 × 1920` | `9:16` | 顶部标签 + 线性图标；中部 Thin/Light 大标题 + 1 强调色副标题；下部 3–5 卖点卡 + 底部二维码/CTA；禁蓝紫渐变/毛玻璃/底部死空白 |
| **小红书知识卡** | `1080 × 1440` | `3:4` | 封面大标题 + 干货拆分页（账本/管线/矩阵/清单骨架）；手机端正文 `≥ 28px`，禁 `flex: 1` 硬撑留白 |
| **横版金句 / 数据卡** | `1920 × 1080` | `16:9` | 单一核心观点或大号 KPI 数字占视觉主锚，其余元素退居低对比灰阶 |
| **双栏 / 多栏对比图** | `1080 × 1440` / `1600 × 1000` | `3:4` / `16:10` | 顶部结论标题 + 同维指标严格水平对齐对照 + 仅对推荐侧给 1 个强调色标示 |

## 3. 参考目录与脚本

- [references/styles.md](references/styles.md)：9 种平面视觉风格完整规范（字体、hex、版式、装饰与适用题材）
- [references/palettes.md](references/palettes.md)：锁定色板库（杂志 6 套 + 瑞士 4 套 + 莫兰迪/奶油补充）
- [references/typography.md](references/typography.md)：中英文混排字重阶梯与最小字号死线
- [references/layout-laws.md](references/layout-laws.md)：满画幅法则、四带密度检视与欠填/溢出修正阶梯
- [references/anti-ai-slop.md](references/anti-ai-slop.md)：P0/P1/P2 廉价感反例清单与高杠杆去 AI 味动作
- [references/card-recipes.md](references/card-recipes.md)：7 类常用卡片骨架与最小密度线
- [scripts/card_audit.py](scripts/card_audit.py)：PNG 边缘密度与底部死空白自动质检脚本（需 Pillow + numpy）

## 4. 开源出处与许可

- 上游来源：[ZJU-REAL/Easel](https://github.com/ZJU-REAL/Easel)（`skills/builtin/card-design/`，**Apache-2.0 License**），本地移除 OpenClaw/Easel Profile 运行时耦合，保留完整视觉设计规范与 `card_audit.py` 质检脚本，并内联整合主流画幅规格表。
- 上游致谢方法论来源：guizang-social-card-skill（规则提炼）、Auto-Redbook-Skills、avoid-ai-design / kill-ai-slop、Ant-Card。
