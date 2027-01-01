# 开源致谢与出处清单（Open Source Attributions）

| 上游项目 | 原作者 / 链接 | 开源协议 | 吸收的精华与我们的优化 |
| :--- | :--- | :--- | :--- |
| `zh-anti-slop` | [wanght0921/zh-anti-slop](https://github.com/wanght0921/zh-anti-slop) | `MIT` | 提纯零第三方依赖纯 Python 标准库中文写作“去 AI 味”规则集（`rules.json` + `AGENTS.md`）与本地检测/清理 CLI（`lint_slop.py`，支持 `--staged`、`--diff-base`、`--fix` 零宽字符清理与 `--format json`），落地至 `catalog/distilled/zh-anti-slop/` 与 `D:\智能体公司\08_机房\工具\v0.3\zh_anti_slop.py`，用于公众号推文与中文研究文档交稿前确定性复检。 |
| `not-just-x` | [farrashaykar/not-just-x](https://github.com/farrashaykar/not-just-x)（commit `333863a`） | `MIT` | 提纯融合 6 条非重叠中文去 AI 味正则规则：`ZH_SELF_ANSWER`、`ZH_HEDGE_STACK`、`ZH_VAGUE_SOURCE`、`ZH_OVERPROMISE`、`ZH_PREACHY_TONE`、`ZH_OFFICIALESE_VERBS` 至 `rules.json` 与本机 `zh_anti_slop_rules.json`。 |
| `kepu-writing` | [HDILP/kepu-writing](https://github.com/HDILP/kepu-writing)（commit `d880cee`） | `MIT` | 提纯融合 2 条科普硬禁令正则规则：`ZH_COMPARATIVE_PILEUP`（单句堆叠多处“更……”比较级）、`ZH_HEARING_PIVOT`（“听起来很玄/复杂，其实只是……”听感翻案）至 `rules.json` 与本机 `zh_anti_slop_rules.json`。 |
