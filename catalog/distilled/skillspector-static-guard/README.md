# skillspector-static-guard (`skill_audit_lite.py`)

从 [NVIDIA/SkillSpector](https://github.com/NVIDIA/SkillSpector)（`Apache-2.0`）提纯的**零第三方依赖、单文件纯 Python 标准库** Agent Skill & MCP 安全静态预检工具。

## 覆盖检测维度
1. **Trojan Source 双向字符隐藏（CVE-2021-42574）**：检测 `\u202a-\u202e`、`u2066-\u2069`。
2. **零宽字符与异常空白填充（P9）**：检测 `U+200B/200C/200D/2060/FEFF`、超长水平空白（≥80）或垂直空行（≥20）用于把恶意指令推离可视区的混淆手法。
3. **提示词注入与隐藏注释指令（P1 / P2）**：检测越狱覆盖短语与 HTML/Markdown 隐藏注释内的系统指令篡改。
4. **凭证窃取 + 外泄 Webhook 组合（E1 / SC1）**：检测读取敏感环境变量/SSH 私钥/云密钥并伴随外部 Webhook（Discord/Telegram/Slack/webhook.site/ngrok）发送的行为。
5. **远程代码下载执行与高危静默破坏（SC2 / Destructive）**：检测管道下载执行、远程脚本直接求值执行、未确认的强制清空或强制重置等。
6. **MCP 工具元数据投毒（TP）**：检测超长 Base64 载荷、Parameter description 注入。

## 用法
```powershell
py skill_audit_lite.py --selftest
py skill_audit_lite.py <path-to-skill-dir> --json
```
