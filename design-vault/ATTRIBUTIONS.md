# 开源致谢与出处清单（Open Source Attributions）

| 上游项目 / 来源 | 原作者 / 链接 | 开源协议 | 吸收的精华与本地优化 |
| --- | --- | --- | --- |
| `Easel (card-design)` | [ZJU-REAL/Easel](https://github.com/ZJU-REAL/Easel) | `Apache-2.0` | 蒸馏 `skills/builtin/card-design/` 的 9 套中文平面风格、色板、排版、满画幅法则与 `card_audit.py` PNG 死空白质检脚本；移除 OpenClaw 耦合，内联整合 4 类主流画幅规格 |
| `xiaxia-motion-library` | [xiaxia-motion/xiaxia-motion-library](https://github.com/xiaxia-motion/xiaxia-motion-library)（云端镜像：[un314/xiaxia-motion-library](https://github.com/un314/xiaxia-motion-library)） | `MIT` | 云端 Fork 完整保留 38 期 / 362 组交互动效源码；本专库仅存轻量化检索目录，按需单文件拉取，释放 130+ MB 本地磁盘空间 |
| `Collapsible Sidebar` / 微交互参数 | Sebastiano Guerriero (Kites Motion) 与社区微交互规范整理 | 参考范式 | 提纯为 `systems/ui-micro-interactions` 并重写为 3 份独立零依赖、无障碍合规的可运行参考组件（`components/*.html`） |
| 6 大官方设计系统文档 | Apple HIG / Material Design 3 / Fluent 2 / IBM Carbon / Atlassian / Ant Design | 官方公开规范 | 汇总静态栅格、断点、间距刻度与触控热区数值标准（`systems/design-system-layouts`） |
