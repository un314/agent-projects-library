# 开源致谢与出处清单（Open Source Attributions）

| 上游项目 | 原作者 / 链接 | 开源协议 | 吸收的精华与我们的优化 |
| :--- | :--- | :--- | :--- |
| `last30days-skill` | [mvanhorn/last30days-skill](https://github.com/mvanhorn/last30days-skill) | `MIT` | 仅摘取 `skills/last30days/scripts/lib/` 中的 `signals.py`、`fusion.py` 及最小纯标准库依赖（`cjk.py`、`dates.py`、`reddit_refs.py`、`relevance.py`、`entity_extract.py`、`schema.py`），并以极简兼容桩替换 `health.py`（仅状态常量）与 `rust_accel.py`（纯 Python 路径），剥离全部爬虫/网络/Cookie/子进程模块；适配顶层导入与 `rerank` 可选回退。上游 MIT 协议原文见同目录 `LICENSE`。 |
