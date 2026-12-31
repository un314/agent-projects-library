## 开源致谢与出处清单（Open Source Attributions）

| 上游项目 | 原作者 / 链接 | 开源协议 | 吸收的精华与我们的优化 |
| :--- | :--- | :--- | :--- |
| `elemental-agent-skills` | Haobing Chu · [frankchu91/elemental-agent-skills](https://github.com/frankchu91/elemental-agent-skills)（commit `668772f`） | `MIT` | 提纯 499 行纯 Python 标准库结构化闭环检查器 `elemental.py`（强校验 `P<n>` 决策原则、`G<n>` 可量化指标含 Baseline/Target/Guardrail 及 `docs/research/*.md` 单一裁决 `adopt/adapt/reject/ask` + 必引 `P/G` ID 防事后编造）及三件套参考模板，隔离存放于 `distilled/` 避免常驻技能占用启动上下文 |
