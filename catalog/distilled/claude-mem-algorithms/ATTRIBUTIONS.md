## 开源致谢与出处清单（Open Source Attributions）

| 上游项目 | 原作者 / 链接 | 开源协议 | 吸收的精华与我们的优化 |
| :--- | :--- | :--- | :--- |
| `claude-mem` | [thedotmack/claude-mem](https://github.com/thedotmack/claude-mem) | `Apache-2.0` | 剥离 Bun 强绑与 Cloud/UI 商业壳，仅提取零依赖纯算法：`dedup/`（Tier-0 标准化防空串误并 + Tier-1 IDF 加权余弦与 `idfVeto` 罕见词否决去重）及 `vector/quantize.ts`（37 行对称 Int8 量化向量内积检索，降内存 4 倍）。 |
