# 2026-12 批次收录项目「取其精华、去其糟粕」吸收笔记

本笔记记录 2026-12 批次收录中 **需要去平台壳 / 抽取设计精华** 的 9 个项目，以及 **9 个教课/配方型资源仓库**的复用方式，确保在我们的 Windows + Antigravity / DSH / 内容与设计工作流中只吸收高价值模式、避免照搬糟粕或踩授权坑。

---

## 一、取其精华、去其糟粕（9 个工具与技能项目）

| 项目 | 上游仓库 | 吸收的「精华」 | 剥离的「糟粕 / 限制」 |
| :--- | :--- | :--- | :--- |
| **dbskill (`dbs-team-drive`)** | [dontbesilent2025/dbskill](https://github.com/dontbesilent2025/dbskill) | 商业诊断框架 + `dbs-team-drive` 将散落在 AI 聊天、微信、录音、飞书中的团队信息沉淀为共享目录与团队待办的协作闭环，直接契合智能体公司与飞书工作流 | 不照搬其特定团队命名，按我们自身目录规范接入 |
| **muse-skills** | [jasonbitsmith/muse-skills](https://github.com/jasonbitsmith/muse-skills) | **「一句话痛点 + 三步做法」** 的极简中文技能拆解范式与 300 个高频生活/效率场景清单，适合写轻量 Skill 与产品功能灵感库 | 剥离 Muse 客户端绑定语法，仅复用场景与三步任务结构 |
| **muse-video-prompt-skill** | [masonmosen/muse-video-prompt-skill](https://github.com/masonmosen/muse-video-prompt-skill) | **六段式分镜模板 → 分段生成 → 拼接长片 → 抽帧自查** 的通用长视频生产 SOP，可直接迁移到可灵 / Seedance / Vidu / Veo 等任意视频模型 | 剥离 Muse 内置 10 秒视频接口限定 |
| **muse-grok-x-search** | [kgmkm/muse-grok-x-search](https://github.com/kgmkm/muse-grok-x-search) | 通过 xAI Grok CLI 补齐 X(Twitter) 实时讨论串检索的提示词模板与 CLI 封装思路 | 日常主用更通用的 `Panniantong/Agent-Reach`，本项目作 Grok 搜索参考 |
| **vpngate-auto-sub** | [erick-hj010/vpngate-auto-sub](https://github.com/erick-hj010/vpngate-auto-sub) | **定时刷新 + IP 质量排位 + 自动故障换班** 的 Mihomo 订阅调度架构，可借鉴到任何代理/节点/API 池的健康探活与自动切换 | 公共志愿者节点不稳定，不作为核心生产通道，仅作备用与架构参考 |
| **neural-creator-dashboard** | [luoluo-121/neural-creator-dashboard](https://github.com/luoluo-121/neural-creator-dashboard) | 创作神经网络看板的视觉信息架构、交互动效与 Agent Skill 联动设计思路 | **注意授权条款**：仅限学习与非商业使用，商业项目严禁直接拷贝源码，只学设计理念 |
| **Risso (原 Orca Agent)** | [echoVic/risso](https://github.com/echoVic/risso) | Rust 编写的 DeepSeek 原生终端编码 Agent，适合研究 DeepSeek 工具调用优化与轻量 CLI 交互 | 不替代主力编排框架，作为 DeepSeek 终端侧参考 |
| **Zagens (Neural Ring)** | [didclawapp-ai/zagens](https://github.com/didclawapp-ai/zagens) | DeepSeek V4 Agent Harness 架构 + Neural Ring 阶段门禁与子代理状态可视化面板设计 | 早期小众项目（★16），重点吸收其 Harness 与监控 UI 思路而非直接生产依赖 |
| **Event Horizon** | [HeytalePazguato/event-horizon](https://github.com/HeytalePazguato/event-horizon) | 多 Agent 并行开发时的 **实时文件锁防冲突 + 共享执行计划 + 宇宙可视化监控** 机制 | 早期扩展（★14），重点借鉴其多 Agent 并发写文件锁协议 |

---

## 二、教课型 / 官方配方型开源库（9 个，适合教学、内训与直接抄代码）

1. **提示词与官方配方**：[anthropics/prompt-eng-interactive-tutorial](https://github.com/anthropics/prompt-eng-interactive-tutorial)、[anthropics/courses](https://github.com/anthropics/courses)、[anthropics/claude-cookbooks](https://github.com/anthropics/claude-cookbooks)、[openai/openai-cookbook](https://github.com/openai/openai-cookbook)
2. **大厂系统入门教案**：[microsoft/generative-ai-for-beginners](https://github.com/microsoft/generative-ai-for-beginners)（21 课）、[microsoft/ai-agents-for-beginners](https://github.com/microsoft/ai-agents-for-beginners)（18 课）、[huggingface/agents-course](https://github.com/huggingface/agents-course)（带认证）、[GoogleCloudPlatform/generative-ai](https://github.com/GoogleCloudPlatform/generative-ai)（Gemini 实操 Notebook）
3. **底层原理内功**：[karpathy/nn-zero-to-hero](https://github.com/karpathy/nn-zero-to-hero)
