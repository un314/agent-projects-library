## 开源致谢与出处清单（Open Source Attributions）

| 上游项目 | 原作者 / 链接 | 开源协议 | 吸收的精华与我们的优化 |
| :--- | :--- | :--- | :--- |
| `outpace` | [kkmookhey/outpace](https://github.com/kkmookhey/outpace)（commit `1294a83`） | `Apache-2.0` | 定向剥离 DFIR 业务与指标库，提纯零第三方依赖纯 Python 标准库防幻觉核验套件 `cite_check.py`（file:line 引用与原文片段实核 + `(join: KEY)` 跨源关联检查）、`report_lint.py`（未定界绝对词/HTTP 200 误判成功/截止误判停止/过度断言/占位符/密钥泄露扫描）及 `logio.py`，同步部署至本机 `v0.3` 工具链供交付自检 |
