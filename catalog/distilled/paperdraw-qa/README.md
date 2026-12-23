# paperdraw-qa

从 [xzx34/PaperDraw](https://github.com/xzx34/PaperDraw)（`Apache-2.0`）提纯的**论文图表与印刷质量静态 QA 工具集**。

> **跨平台说明**：PaperDraw 上游全仓自动化多模型编排主要面向 WSL/Linux/macOS；本目录提纯的 `figcheck.py` 与 `stray_numbers.py` 已解除对 `figkit`（及 `matplotlib`）的强依赖，可在仅安装 `pymupdf` 的 Windows 原生环境运行。

## 文件清单
- `STANDARDS.md` — 论文图表排版、字号、线宽、留白与配色印刷标准
- `figcheck.py` — 检查 PDF 宽度、页数、字体嵌入、最小字号（默认 `7.0 pt`，支持 `--min-type` / `--floor`）、文字碰撞与裁切、线宽过细问题（仅依赖 `pymupdf`）
- `stray_numbers.py` — 从上游 `scripts/round.py` 抽取的零依赖 CLI：比对 PDF 印刷数字与 `.tex`/`.csv`/`.json` 源数据，检出无来源的孤立数字（支持舍入容差与百分比缩放）
- `sheet.py` — 拼图预览与 PDF 页面抽检网格工具（依赖 `pymupdf`、`Pillow` 及字库路径 `../fonts/Lexend-Bold.ttf`）
- `printpage.py` — HTML/LaTeX 矢量 PDF 与 PNG 导出工具（依赖 `pymupdf`、`fontTools` 及本机 Chrome 或 tectonic/latexmk）
- `LICENSE` — 上游 Apache-2.0 许可协议原文

## 用法
```powershell
py figcheck.py figure.pdf --width 468 --min-type 7.0
py stray_numbers.py figure.pdf results.csv table.tex --json
py sheet.py --help
py printpage.py --help
```
