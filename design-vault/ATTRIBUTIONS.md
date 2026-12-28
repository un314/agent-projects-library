# 开源致谢与出处清单（Open Source Attributions）

| 上游项目 / 来源 | 原作者 / 链接 | 开源协议 | 吸收的精华与本地优化 |
| --- | --- | --- | --- |
| `Easel (card-design)` | [ZJU-REAL/Easel](https://github.com/ZJU-REAL/Easel) | `Apache-2.0` | 蒸馏 `skills/builtin/card-design/` 的 9 套中文平面风格、色板、排版、满画幅法则与 `card_audit.py` PNG 死空白质检脚本；移除 OpenClaw 耦合，内联整合 4 类主流画幅规格 |
| `xiaxia-motion-library` | [xiaxia-motion/xiaxia-motion-library](https://github.com/xiaxia-motion/xiaxia-motion-library)（云端镜像：[un314/xiaxia-motion-library](https://github.com/un314/xiaxia-motion-library)） | `MIT` | 云端 Fork 完整保留 38 期 / 362 组交互动效源码；本专库仅存轻量化检索目录，按需单文件拉取，释放 130+ MB 本地磁盘空间 |
| `Collapsible Sidebar` / 微交互参数 | Sebastiano Guerriero (Kites Motion) 与社区微交互规范整理 | 参考范式 | 提纯为 `systems/ui-micro-interactions` 并重写为 3 份独立零依赖、无障碍合规的可运行参考组件（`components/*.html`） |
| 6 大官方设计系统文档 | Apple HIG / Material Design 3 / Fluent 2 / IBM Carbon / Atlassian / Ant Design | 官方公开规范 | 汇总静态栅格、断点、间距刻度与触控热区数值标准（`systems/design-system-layouts`） |
| `awesome-design-md` | [VoltAgent/awesome-design-md](https://github.com/VoltAgent/awesome-design-md) | `MIT` | 吸收 Google Stitch 9 段式 `DESIGN.md` 格式，编入 134 个顶级品牌目录按需索引（`laws/upstream-repos-catalog.md`） |
| `design-resources-for-developers` | [bradtraversy/design-resources-for-developers](https://github.com/bradtraversy/design-resources-for-developers) | `MIT` | 作为 UI/配色/字体/图标/插画全栈资源权威外链索引收录 |
| `awesome-design-systems` | [alexpate/awesome-design-systems](https://github.com/alexpate/awesome-design-systems) | `Unlicense` | 作为全球经典 Design System 与 Pattern Library 总索引收录 |
| `tufte-css` | [edwardtufte/tufte-css](https://github.com/edwardtufte/tufte-css) | `MIT` | 蒸馏数据墨水比、禁图表垃圾、Booktabs 三线表、直接标注与边注排版规则（`laws/01-ui-interface-laws.md` §2） |
| `awesome-design-skills` | [bergside/awesome-design-skills](https://github.com/bergside/awesome-design-skills) | `MIT` | 核验并索引全部 67 个风格化 `DESIGN.md`/`SKILL.md` 目录，协同提炼 14 大流派基因表（`laws/03` §5） |
| `oklch-picker` | [evilmartians/oklch-picker](https://github.com/evilmartians/oklch-picker) | `MIT` | 蒸馏 OKLCH 感知均匀色彩空间与防发灰渐变法则（`laws/01` §5.1） |
| `radix-ui/colors` | [radix-ui/colors](https://github.com/radix-ui/colors) | `MIT` | 蒸馏 12 步语义色阶与明暗自动配对规则（`laws/01` §5.2） |
| `design-motion-principles` | [kylezantos/design-motion-principles](https://github.com/kylezantos/design-motion-principles) | `MIT` | 蒸馏 Emil/Jakub/Jhey 三维动效决策视角、频率门禁、物理约束与 7 大 AI-Slop 动效反模式红线（`laws/02` §5–§6、`laws/04`） |
| `web-interface-guidelines` | [vercel-labs/web-interface-guidelines](https://github.com/vercel-labs/web-interface-guidelines) | `MIT` | 全量蒸馏 17 大类 Web 界面工程硬定律与 14 项反模式（`laws/01` §6、`laws/04`） |
| `awesome-design-md-jp` | [kzhrknt/awesome-design-md-jp](https://github.com/kzhrknt/awesome-design-md-jp) | `MIT` | 蒸馏东亚 CJK 排版工程定律（回退链、行高、字距、禁则处理、OpenType `palt`/`kern`、禁纯黑正文）并索引 744 站点画廊（`laws/01` §4、`laws/SKILL.md` §4） |
| `350-layout-compositions` | [nevertoday/350-layout-compositions](https://github.com/nevertoday/350-layout-compositions) | `CC-BY-4.0` | 按 CC-BY-4.0 署名重组 `catalog.csv` 全部 8 大类 × 33 二级主题 = 350 种版式与构图分类索引（含中国传统构图 20 法；`laws/03` §1） |
| `d3-scale-chromatic` | [d3/d3-scale-chromatic](https://github.com/d3/d3-scale-chromatic) | `ISC` | 蒸馏 Sequential / Diverging / Categorical 三类科学色带选型与色盲安全约束（`laws/01` §5.4） |
| `awesome-design-principles` | [robinstickel/awesome-design-principles](https://github.com/robinstickel/awesome-design-principles) | `Unlicense` | 作为世界大厂设计原则汇聚参考索引收录 |
| `SAPC-APCA` | [Myndex/SAPC-APCA](https://github.com/Myndex/SAPC-APCA) | `Beta Non-Com` | **仅引用公开学术 $L^c$ 对比度阈值与文档链接作参考，未复制任何源码**（`laws/01` §5.3） |
| `tenprinciples.design` | [joe-bell/tenprinciples.design](https://github.com/joe-bell/tenprinciples.design) | `Apache-2.0` | 蒸馏 Dieter Rams 工业设计 10 大原则软硬件界面映射表（`laws/01` §1） |
| `laws-of-ux-skills` | [keysjoao/laws-of-ux-skills](https://github.com/keysjoao/laws-of-ux-skills) | `MIT` | 蒸馏全部 30 条 Laws of UX 完整工程表、15 类组件路由与 12 点速检清单（`laws/02` §1–§2、`laws/04` 维度 B） |
| HCI 与无障碍经典标准 | W3C WCAG 2.2 / Nielsen 10 Heuristics / Shneiderman 8 Golden Rules | 公开标准/学术 | 汇总对比度/触控法定基准、10 大可用性启发式与 8 条黄金交互规则（`laws/01` §5.3、`laws/02` §3） |
