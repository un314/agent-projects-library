## 开源致谢与出处清单（Open Source Attributions）

| 上游项目 | 原作者 / 链接 | 开源协议 | 吸收的精华与我们的优化 |
| :--- | :--- | :--- | :--- |
| `not-just-x` | [farrashaykar/not-just-x](https://github.com/farrashaykar/not-just-x)（commit `333863a`，Copyright (c) 2026 Farras Haykar） | `MIT` | 定向提取零外部依赖 Node.js >=20 事实防篡改对比门禁套件 `facts.mjs` 及最小运行依赖（`cli.mjs`、`config.mjs`、`redact.mjs`），用于改写/润色前后自动核验数字、单位、限定词、时间窗、来源标签与专有名词是否被篡改或幻觉增删（原生仓库测试 `node --test` 411/411 通过）；保留完整 `LICENSE`。 |
