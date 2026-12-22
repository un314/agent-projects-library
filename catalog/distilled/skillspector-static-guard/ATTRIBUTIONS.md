# 开源致谢与出处清单（Open Source Attributions）

| 上游项目 | 原作者 / 链接 | 开源协议 | 吸收的精华与我们的优化 |
| :--- | :--- | :--- | :--- |
| `SkillSpector` | [NVIDIA/SkillSpector](https://github.com/NVIDIA/SkillSpector) | `Apache-2.0` | 剥离 LangGraph、LangChain、Boto3、YARA-Python、Tree-sitter 等重型依赖；提纯 P1 指令劫持、P2 隐藏注释注入与 Trojan Source (CVE-2021-42574) 双向字符、P9 零宽/异常空白填充（`whitespace_padding.py`）、凭证读取+外泄 Webhook 组合及远程 `exec`/`eval` 引导、破坏性静默删除与 MCP 工具描述投毒静态规则，重构为零第三方依赖、单文件纯 Python 标准库扫描器 `skill_audit_lite.py`。 |
