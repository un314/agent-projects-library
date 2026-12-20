## 开源致谢与出处清单（Open Source Attributions）

| 上游项目 | 原作者 / 链接 | 开源协议 | 吸收的精华与我们的优化 |
| :--- | :--- | :--- | :--- |
| `aai-gateway` | [gybob/aai-gateway](https://github.com/gybob/aai-gateway) | `Apache-2.0` | 提取 MCP 两段式省上下文路由架构（`app:<id>` 极简摘要 + `aai:exec` 统一代理 + 缓存 Schema 前置校验）、`app-guide-generator.ts` 首句 ≤120 字符摘要裁剪、`.generation` 单调递增热刷新与 `skill.ts` 按节懒加载机制。注：其 daemon 模式不支持 Win32，暂仅沉淀路由模式。 |
