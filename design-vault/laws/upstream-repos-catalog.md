# 全球精选开源设计定律与 `DESIGN.md` 标杆速查表

> 所有星标（Stars）、开源协议（License）与最后推送日期均于 **2026-12-29** 通过 GitHub API 与仓库 LICENSE 原文实测核验。本专库坚持**云端引用与精华蒸馏、零本地囤积**原则。

---

## 1. 本次实测核验并吸收的 16 个核心上游仓库

| # | 上游仓库 | 实测 Stars | 实测真实 License | 最近推送 | 核心精华与本专库落点 |
| ---: | --- | ---: | --- | --- | --- |
| 1 | [VoltAgent/awesome-design-md](https://github.com/VoltAgent/awesome-design-md) | 147,823 | `MIT` | 2026-12-21 | 134 个顶级品牌 `DESIGN.md` 标准格式与基因库（下方第 3 节全列，按需拉取） |
| 2 | [bradtraversy/design-resources-for-developers](https://github.com/bradtraversy/design-resources-for-developers) | 67,677 | `MIT` | 2026-11-26 | 开发者 UI/配色/字体/图标/插画全栈资源总索引（权威外链导航） |
| 3 | [alexpate/awesome-design-systems](https://github.com/alexpate/awesome-design-systems) | 26,637 | `Unlicense` | 2026-11-13 | 全球经典 Design System 与 Pattern Library 总索引 |
| 4 | [edwardtufte/tufte-css](https://github.com/edwardtufte/tufte-css) | 6,623 | `MIT` | 2026-06-24 | 数据墨水比、边注 Sidenotes、Booktabs 三线表与长文比例 → `01` §2 |
| 5 | [bergside/awesome-design-skills](https://github.com/bergside/awesome-design-skills) | 4,212 | `MIT` | 2026-06-28 | 67 套风格化 `DESIGN.md` + `SKILL.md`（下方第 4 节全列，关联 `03` §5） |
| 6 | [evilmartians/oklch-picker](https://github.com/evilmartians/oklch-picker) | 2,045 | `MIT`（核实 LICENSE 原文） | 2026-12-04 | OKLCH 感知均匀色彩空间与防发灰渐变 → `01` §5.1 |
| 7 | [radix-ui/colors](https://github.com/radix-ui/colors) | 1,795 | `MIT` | 2025-12-17 | 12 步语义色阶与明暗自动配对 → `01` §5.2 |
| 8 | [kylezantos/design-motion-principles](https://github.com/kylezantos/design-motion-principles) | 1,791 | `MIT` | 2026-05-30 | 三视角权重、频率门禁、物理约束与 7 大 AI-Slop 动效红线 → `02` §5–§6、`04` 维度 C/E |
| 9 | [vercel-labs/web-interface-guidelines](https://github.com/vercel-labs/web-interface-guidelines) | 1,553 | `MIT` | 2026-10-05 | 17 大类 Web 界面工程硬定律与 14 项反模式 → `01` §6、`04` 维度 A |
| 10 | [kzhrknt/awesome-design-md-jp](https://github.com/kzhrknt/awesome-design-md-jp) | 1,075 | `MIT` | 2026-12-28 | 东亚 CJK 排版规范（回退链/行高/字距/禁则/OpenType）+ 744 站点画廊 → `01` §4、`SKILL.md` §4 |
| 11 | [nevertoday/350-layout-compositions](https://github.com/nevertoday/350-layout-compositions) | 963 | `CC-BY-4.0`（核实 LICENSE 原文） | 2026-11-28 | 350 种版式构图 8×33 全图鉴（含中国传统 20 法） → `03` §1 |
| 12 | [d3/d3-scale-chromatic](https://github.com/d3/d3-scale-chromatic) | 821 | `ISC`（核实 LICENSE 原文） | 2026-12-16 | Sequential / Diverging / Categorical 三类科学色带与色盲安全 → `01` §5.4 |
| 13 | [robinstickel/awesome-design-principles](https://github.com/robinstickel/awesome-design-principles) | 795 | `Unlicense` | 2021-01-11 | 大厂（Apple/Material/GOV.UK/Carbon/Polaris/Ant）设计原则汇总索引 |
| 14 | [Myndex/SAPC-APCA](https://github.com/Myndex/SAPC-APCA) | 601 | **`Beta Non-Com`**（非商用） | 2026-07-25 | **仅引用公开学术 $L^c$ 阈值与文档链接，绝未复制任何源码** → `01` §5.3 |
| 15 | [joe-bell/tenprinciples.design](https://github.com/joe-bell/tenprinciples.design) | 45 | `Apache-2.0` | 2026-12-28 | Dieter Rams 工业设计 10 大原则界面化映射 → `01` §1 |
| 16 | [keysjoao/laws-of-ux-skills](https://github.com/keysjoao/laws-of-ux-skills) | 39 | `MIT` | 2026-12-28 | 30 条 Laws of UX 完整表、组件路由与 12 点速检清单 → `02` §1–§2、`04` 维度 B |

> **与 `skills_index.json` 互补（已去重不再重复安装）**：`nextlevelbuilder/ui-ux-pro-max-skill`、`pbakaus/impeccable`、`shadcn`、`figma`、`banner-design`、`frontend-slides`、`theme-factory`、`brand-guidelines`、`algorithmic-art`、`diagram-design`、`modern-web-guidance`；以及既有专库 `ZJU-REAL/Easel`（Apache-2.0，位于 `systems/card-design/`）与 `un314/xiaxia-motion-library`（MIT，362 组动效）。

---

## 2. 公开学术与官方标准参考

- **W3C WCAG 2.2**：`https://www.w3.org/TR/WCAG22/`（法定/通用 AA/AAA 对比度、焦点、目标尺寸标准）
- **Jakob Nielsen 10 Usability Heuristics**：`https://www.nngroup.com/articles/ten-usability-heuristics/`
- **Ben Shneiderman 8 Golden Rules**：马里兰大学公开 HCI 经典
- **Jon Yablonski Laws of UX**：`https://lawsofux.com/`（30 条 UX 心理学规律）
- **6 大官方 Design Systems**：Apple HIG / Material Design 3 / Fluent 2 / IBM Carbon / Atlassian / Ant Design（数值规范已在 `../systems/design-system-layouts/SKILL.md` 收录）

---

## 3. `VoltAgent/awesome-design-md` 全部 134 品牌 `DESIGN.md` 索引（实测目录清单）

按需拉取单品牌 `DESIGN.md` 到临时目录：
```powershell
gh api "repos/VoltAgent/awesome-design-md/contents/design-md/<slug>/DESIGN.md" -H "Accept: application/vnd.github.raw"
```

| 类别 | 实测可用 `<slug>`（共 134 个，与上游 `design-md/` 目录一一对应） |
| --- | --- |
| **AI 与大模型** | `anthropic`、`character`、`claude`、`cohere`、`deepseek`、`elevenlabs`、`gemini`、`huggingface`、`jobright`、`langchain`、`midjourney`、`minimax`、`mistral.ai`、`ollama`、`openai`、`opencode.ai`、`perplexity`、`replicate`、`runwayml`、`together.ai`、`v0`、`voltagent`、`x.ai` |
| **开发工具与 IDE** | `bitbucket`、`cursor`、`expo`、`github`、`gitlab`、`jenkins`、`lovable`、`nuxt`、`raycast`、`replit`、`retool`、`storybook`、`superhuman`、`svelte`、`tailwindcss`、`vercel`、`vite`、`warp` |
| **后端、数据与运维** | `algolia`、`circleci`、`clickhouse`、`composio`、`databricks`、`docker`、`hashicorp`、`mixpanel`、`mongodb`、`netlify`、`oracle`、`planetscale`、`posthog`、`prisma`、`sanity`、`sentry`、`snowflake`、`supabase` |
| **效率与 SaaS** | `arc`、`basecamp`、`cal`、`gamma`、`gitbook`、`intercom`、`linear.app`、`loom`、`mintlify`、`monday`、`notion`、`resend`、`sap`、`slack`、`todoist`、`zapier` |
| **设计与创意工具** | `airtable`、`clay`、`dribbble`、`figma`、`framer`、`miro`、`sketch`、`webflow` |
| **金融与加密** | `binance`、`chase`、`coinbase`、`kraken`、`mastercard`、`mercury`、`nerdwallet`、`paypal`、`ramp`、`revolut`、`squareup`、`stripe`、`wise` |
| **电商与零售** | `airbnb`、`meta`、`mydealz`、`nike`、`shopify`、`starbucks`、`ysl` |
| **媒体与消费科技** | `1win`、`aljazeera`、`apple`、`dji`、`ghost`、`hp`、`ibm`、`nvidia`、`oura`、`pinterest`、`playstation`、`spacex`、`spotify`、`suno`、`theverge`、`threads`、`uber`、`vodafone`、`wired` |
| **企业咨询** | `deloitte`、`mckinsey`、`palantir` |
| **汽车** | `bmw`、`bmw-m`、`bugatti`、`ferrari`、`lamborghini`、`renault`、`tesla` |
| **复古网页** | `dell-1996`、`nintendo-2001` |

---

## 4. `bergside/awesome-design-skills` 全部 67 风格技能索引（实测目录清单）

按需拉取单风格 `SKILL.md` / `DESIGN.md`：
```powershell
gh api "repos/bergside/awesome-design-skills/contents/skills/<slug>/DESIGN.md" -H "Accept: application/vnd.github.raw"
```

实测全部 67 个 `<slug>`：
`agentic`、`ant`、`artistic`、`basic`、`bento`、`bold`、`brutalism`、`cafe`、`claude`、`claymorphism`、`clean`、`codex`、`colorful`、`contemporary`、`corporate`、`cosmic`、`creative`、`dithered`、`doodle`、`dramatic`、`editorial`、`enterprise`、`expressive`、`fantasy`、`fiction`、`flat`、`friendly`、`futuristic`、`geometric`、`glassmorphism`、`gradient`、`immersive`、`impeccable`、`levels`、`lingo`、`material`、`matrix`、`minimal`、`modern`、`mono`、`neobrutalism`、`neon`、`neumorphism`、`pacman`、`paper`、`perspective`、`power`、`premium`、`professional`、`pulse`、`refined`、`retro`、`riso`、`roku`、`sega`、`shadcn`、`sketch`、`skeumorphism`、`sleek`、`spacious`、`square`、`stitch`、`storytelling`、`terracotta`、`tetris`、`vibrant`、`vintage`

---

## 5. `kzhrknt/awesome-design-md-jp` 东亚 CJK 标杆拉取指南

仓库内包含 `744` 个日本/东亚站点画廊与 CJK 排版增强版 `DESIGN.md`（如 `apple`、`muji`、`mercari`、`studio`、`smarthr`、`freee`、`note`、`toyota` 等）：
```powershell
# 查看某站点清单
gh api "repos/kzhrknt/awesome-design-md-jp/contents/design-md" --jq ".[].name"
# 拉取指定站点 CJK DESIGN.md（示例：muji）
gh api "repos/kzhrknt/awesome-design-md-jp/contents/design-md/muji/DESIGN.md" -H "Accept: application/vnd.github.raw"
```

---

## 6. 开源协议合规红线提醒

1. **`MIT` / `Apache-2.0` / `ISC` / `Unlicense`**：可自由学习、融合与二开，须保留原作者版权声明与协议标注（见 `../ATTRIBUTIONS.md`）。
2. **`CC-BY-4.0`（`nevertoday/350-layout-compositions`）**：分享或改编必须**保留署名、提供协议链接并说明所做修改**。
3. **`Beta Non-Com`（`Myndex/SAPC-APCA`）**：仅限非商业学术研究与公开阈值引用；**严禁复制其源码进入任何商业或生产工程**，对比度算法工程化计算请优先使用合规替代方案（WCAG 2.2 标准公式）。
4. **外部品牌 `DESIGN.md`**：仅借鉴结构、比例、排版层级与配色规律，禁止直接冒用第三方品牌商标、Logo、专属商业字体与版权图片。
