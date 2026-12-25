# 开源致谢与出处清单（Open Source Attributions）

| 上游项目 | 原作者 / 链接 | 开源协议 | 吸收的精华与我们的优化 |
| :--- | :--- | :--- | :--- |
| `unbloat` | [GaryChen21/unbloat](https://github.com/GaryChen21/unbloat) | `MIT` | 剔除基准数据集与演示图片等非运行时目录，提纯零第三方依赖的纯 Python 标准库技能包 `skills/unbloat/`（含无损字节级行索引折叠 `vault.py`、5 分钟提示词缓存 TTL 盈亏平衡调度器 `scheduler.py`、结构化摘要解析器 `parser.py`、以及支持原生解析 Google Antigravity 会话日志的离线膨胀审计器 `audit.py`），在本地 Windows Python 3.15 环境实跑全部 153 项单元测试及本机 Antigravity 真实会话审计通过。 |
