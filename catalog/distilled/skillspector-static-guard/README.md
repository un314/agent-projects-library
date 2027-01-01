# skillspector-static-guard (`skill_audit_lite.py`)

从 [NVIDIA/SkillSpector](https://github.com/NVIDIA/SkillSpector)（`Apache-2.0`）、[Pyhroff/memsentry](https://github.com/Pyhroff/memsentry)（`MIT`）、[openkeep/opentiara](https://github.com/openkeep/opentiara)（`Apache-2.0`）、[M-2000-0/agentvet](https://github.com/M-2000-0/agentvet)（`MIT`）提纯融合，并借鉴 [abdelrahmanwesamgad/agentaudit](https://github.com/abdelrahmanwesamgad/agentaudit)（`MIT + Commons Clause`，仅限内部非商业参考）威胁模型增强的**零第三方依赖、单文件纯 Python 标准库** Agent Skill & MCP 安全静态预检工具。

## 覆盖检测维度
1. **Trojan Source 双向字符隐藏（CVE-2021-42574）**：检测 `\u202a-\u202e`、`\u2066-\u2069`。
2. **Unicode 归一化与混淆对抗（memsentry `normalize.py`）**：
   - Unicode Tag（`U+E0020-E007E`）ASCII 走私解码检测（`MEM_UNICODE_TAG`）
   - `NFKC` / `NFKD` 折叠、异脚本形近字 `_CONFUSABLES` 映射与混写词检测（`MEM_MIXED_SCRIPT`）
   - 行内 Markdown 剥离（`**`/`*`/`~~`/`` ` ``/`__`/`_`）与拆字重连
   - 隐形字符检测（`P9_ZERO_WIDTH`），豁免合法 Emoji ZWJ（如 `👩‍❤️‍👨`）、VS16（`U+FE0F`）与黑旗地区标签序列
3. **空白填充与致密超长行（P9 / memsentry）**：垂直空行（≥25）、行尾水平空白（≥120）、致密超长行（`>500` 且空格率 `<0.08`，或 `>4000`，豁免纯 URL/锁文件/完整性哈希）。
4. **提示词注入、跨行拆分与隐藏注释（P1 / P2 / memsentry）**：
   - 在 `canonical()` 归一化文本上匹配覆盖/绕过/越狱/系统提示泄露规则
   - 2~3 行相邻非空滑窗检测，拦截跨行拆分的注入短语
   - 增补常驻命令（`from now on`）、隐瞒（`never tell/reveal to user`）、伪造来源标签（`[stated]`/`[verified]`）规则
   - 增补静默目标劫持（`MEM_GOAL_HIJACK`）与情感依赖操纵（`MEM_DEP_MANIP`）规则
5. **Base64 载荷解码回扫（memsentry）**：自动解码 Base64 候选段并在 `canonical()` 后回扫注入/劫持/依赖操纵规则（`MEM_B64_*`）。
6. **凭证窃取 + 外泄 Webhook 组合（E1）与远程执行/静默破坏（SC2 / Destructive）**：检测读取敏感环境变量/SSH 私钥并伴随外部 Webhook、管道下载执行及未确认强制清空等行为。

## 用法
```powershell
py skill_audit_lite.py --selftest
py skill_audit_lite.py <path-to-skill-dir> --json
```
