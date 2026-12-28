# 开源致谢与出处清单（Open Source Attributions）

| 上游项目 | 原作者 / 链接 | 开源协议 | 吸收的精华与我们的优化 |
| :--- | :--- | :--- | :--- |
| `rakha-studio-os` | [khallure/rakha-studio-os](https://github.com/khallure/rakha-studio-os) | `MIT` | 剥离带 UTF-8 BOM 的远程桥接 PS 脚本，提纯无外部依赖 Node.js ESM Antigravity 运行时遥测钩子（`studio-hooks.mjs`：解析 `PLANNER_RESPONSE` 实时上下文 Token、高上下文区连续微轮次防缓存抖动提醒、`SessionStart` 自动探测 `PROJECT_STATE.md`）与单命令 `CreateConversation` 交接器（`spawn-handoff.mjs`）及 10 项测试，作为 `context_budget_hook.py` 与 `conv_handoff.py` 的 Token 级遥测互补参考库。 |
