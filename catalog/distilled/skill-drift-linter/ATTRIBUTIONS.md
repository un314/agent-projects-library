# 开源致谢与出处清单（Open Source Attributions）

| 上游项目 | 原作者 / 链接 | 开源协议 | 吸收的精华与我们的优化 |
| :--- | :--- | :--- | :--- |
| `skill-audit` | [tzusio/skill-audit](https://github.com/tzusio/skill-audit) | `MIT` | 吸收零依赖 `lint_skill.py` 与 6 维语义审计标尺 `semantic_rubric.md`（P0-P3 Category-Cap 裁决），补齐 `SKILL.md` 与 `scripts/*.py` CLI 参数漂移检查（`cli-flag-drift`）、Python AST 语法（含顶层 `await`）校验、>100 行文档 ToC 检查、孤儿文件及跨伴生文档 `--stale-pattern` 检测。 |
| `skill-evrim-agent-skills` | [vandrak/skill-evrim-agent-skills](https://github.com/vandrak/skill-evrim-agent-skills) | `MIT` | 剥离其余重叠脚本，定向提取零依赖 149 行 `drift.py`（部署为 `skill_drift.py`），用于对比 `~/.agents/skills/<name>` 与 `agent-projects-library/skills/<name>` 双向文件漂移与统一 Diff 审计。 |
