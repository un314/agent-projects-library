# Google Antigravity + Gemini 实战提效精要与长视频诊断提示词

> 来源溯源：综合提炼自 Machina | AI Ops（`@EXM7777`）视频《[Master 95% of Google Antigravity In 17min](https://www.youtube.com/watch?v=kS_BTQhGmbM)》（`kS_BTQhGmbM`）与 Peter Yang 视频《[Learn 95% of Google Antigravity in 17 Minutes](https://www.youtube.com/watch?v=7I8B7CQky0Y)》（`7I8B7CQky0Y`），剔除基础入门与已落地部分，仅保留对本机 Antigravity 体系有增量价值的机制与提示词模板。

---

## 一、相对现有体系的 4 条增量精华

1. **模型分级省额路由（避免旗舰模型做机械活）**
   - **高阶规划 / 架构决策 / 复杂排错**：使用 **Gemini Neon**。
   - **批量读文件 / 调研初筛 / 重复性改动**：路由给 **Orchestrator / Helium（轻量模型）**，或用 **Gemini Decision** 对大批量候选项做多准则快速打分过滤，显著降低额度消耗。
2. **开工前强制 `/grill-me` 反向拷问**
   - 复杂需求不要直接开工写代码，先触发 `/grill-me` 让 Agent 对照 `AGENTS.md` 连续追问缺失约束、边界条件与风格取舍，锁定规格后再进入实现，大幅降低返工率。
   - 示例指令：
     ```text
     /grill-me 结合 AGENTS.md 中的规范，在写任何代码前，围绕缺失约束、边界情况与取舍向我逐项提问，直到方案无歧义。
     ```
3. **5 段式模块化增长与内容自动化流水线（可直接映射到本机已有工具）**
   - **① Scout（全网采集）**：`agent-reach` + `XHS-Downloader` / `Douyin_TikTok_Download_API`
   - **② Decision（批量打分过滤）**：轻量模型 / 确定性脚本按指标筛选高价值标的
   - **③ Media（多模态生产）**：`image-generator`（Nano Banana）/ `video-recap` / `ffmpeg-skill` / `hyperframes`
   - **④ Redesign / QA（迭代自检）**：分阶段交付（v1 骨架 → v2 补全 → v3 打磨），每步用确定性脚本自检
   - **⑤ Outreach / Publish（多端分发）**：`gzh-article-pipeline` / `social-auto-upload`
4. **线程隔离 + `/swarm` 并行 + 定时巡检**
   - 按独立主题拆线程防上下文污染（或用 `unbloat` 折叠大输出 + 评估 5 分钟缓存 TTL）；
   - 多模块并发交付用 `/swarm` 或并行子代理，重复周期任务交由 `/schedule` 后台自动化。

---

## 二、可复用提示词：长视频/长教程「定向榨干 + 落地诊断」模板

> 适用场景：看到 15~60 分钟的技术/工作流长视频或深度长文时，直接附带链接或字幕使用，强迫模型跳过废话并给出当晚可执行的最小闭环。

```text
完整阅读/看完这份内容，跳过里面的客套和无关铺垫，结合你对我的全部了解（包括我平时的工作内容、技术水平、现有工具链和常用软件），直接告诉我：
1. 我现在这套用法到底浪费了哪部分能力，或有哪些步骤已经超越了视频做法无需重复建设；
2. 不要给泛泛的功能介绍，直接把里面最值钱的玩法落到我的日常任务上：写清楚我最该先跑通哪 1 个自动化场景、需要配齐哪 3 个核心环节，以及模型/工具怎么搭配才能既出效果又不白烧额度；
3. 不要鼓励我，不要画饼，直接给一份今晚就能动手搭起来的实操步骤与验收标准。
```
