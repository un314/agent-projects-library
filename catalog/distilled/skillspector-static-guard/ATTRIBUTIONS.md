# 开源致谢与出处清单（Open Source Attributions）

| 上游项目 | 原作者 / 链接 | 开源协议 | 吸收的精华与我们的优化 |
| :--- | :--- | :--- | :--- |
| `SkillSpector` | [NVIDIA/SkillSpector](https://github.com/NVIDIA/SkillSpector) | `Apache-2.0` | 剥离 LangGraph、LangChain、Boto3、YARA-Python、Tree-sitter 等重型依赖；提纯 P1 指令劫持、P2 隐藏注释注入与 Trojan Source (CVE-2021-42574) 双向字符、P9 零宽/异常空白填充（`whitespace_padding.py`）、凭证读取+外泄 Webhook 组合及远程 `exec`/`eval` 引导、破坏性静默删除与 MCP 工具描述投毒静态规则，重构为零第三方依赖、单文件纯 Python 标准库扫描器 `skill_audit_lite.py`。 |
| `memsentry` | [Pyhroff/memsentry](https://github.com/Pyhroff/memsentry) | `MIT` | 提纯并融合 `normalize.py`（Unicode Tag `U+E0020-E007E` 解码、NFKC/NFKD 归一化、`_CONFUSABLES` 异脚本形近字映射、`mixed_script_words` 混写检测、`hidden_characters` 含 Emoji ZWJ/VS16 豁免、行内 Markdown 剥离与拆字重连、`decode_base64_segments` 解码回扫）、`checks/instruction_injection.py`（常驻命令/隐瞒/伪造 `[stated]`/`[verified]` 来源标签与 2~3 行非空滑窗检测）、`checks/goal_hijacking.py`（静默目标重定向）、`checks/dependency_manipulation.py`（情感依赖操纵）及 `checks/hidden_payload.py`（致密超长行检测与合法 URL/锁文件豁免）。MIT 协议原文见 `LICENSE.memsentry`。 |
