# 开源致谢与出处清单（Open Source Attributions）

| 上游项目 | 原作者 / 链接 | 开源协议 | 吸收的精华与我们的优化 |
| :--- | :--- | :--- | :--- |
| `PaperDraw` | [xzx34/PaperDraw](https://github.com/xzx34/PaperDraw) | `Apache-2.0` | 原样保留 `STANDARDS.md`、`sheet.py`、`printpage.py` 与 `LICENSE`；改造 `figcheck.py` 移除对 `figkit`（及 `matplotlib`）的强导入，内置 `MIN_TYPE = 7.0` 并增加 `--min-type` 参数（兼容 `--floor`），可在仅装 `pymupdf` 的 Windows 环境原生运行；从 `scripts/round.py` 抽取 `strays()` 与 `_numbers()` 封装为独立 CLI `stray_numbers.py`。全仓完整多模型编排流程仅适用于 WSL/Linux/macOS。 |
