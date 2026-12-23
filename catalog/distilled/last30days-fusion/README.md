# last30days-fusion

从 [mvanhorn/last30days-skill](https://github.com/mvanhorn/last30days-skill)（`MIT`）提纯摘取的**跨平台信号打分与加权倒数排名融合（Weighted RRF）算法模块**，剥离了全部爬虫、浏览器 Cookie 提取、网络请求与重型编排依赖。

## 文件清单
- `signals.py` — 跨平台质量权重（含 `bilibili`/`douyin`/`weibo`/`zhihu`/`xiaohongshu`/`juejin`/`v2ex`/`hackernews`/`reddit`/`x`/`youtube`/`arxiv`）、新鲜度衰减、互动度 `log1p` 对数归一化、`annotate_stream` 与 `prune_low_relevance`
- `fusion.py` — `weighted_rrf` 加权倒数排名融合（`RRF_K = 60`）、URL 规范化去重、同源富化合并、每作者上限控制与多样性池保留
- 最小纯标准库支持模块：`cjk.py`、`dates.py`、`reddit_refs.py`、`relevance.py`、`entity_extract.py`、`schema.py`
- 轻量兼容桩：`health.py`（仅保留 `schema.py` 引用的状态常量）、`rust_accel.py`（禁用可选 Rust 二进制加速，固定走纯 Python）
- `LICENSE` — 上游 MIT 许可协议原文

## 适配说明
- 将 `signals.py`、`fusion.py`、`relevance.py`、`schema.py` 的包内相对导入改为兼容直接顶层导入（支持 `import signals, fusion` 与作为包导入两种方式）。
- `fusion.py` 原本按需懒加载的 `rerank` 模块（会间接引入 50+ 爬虫/网络文件）未予拷入；未安装时自动回退到轻量 `plan.raw_topic.strip()` / 关键词包含判定，确保独立零外依赖运行。

## 快速验证
```powershell
cd D:\github专用仓库\agent-projects-library\catalog\distilled\last30days-fusion
py -c "import signals, fusion; print('OK', fusion.RRF_K, len(signals.SOURCE_QUALITY))"
```
