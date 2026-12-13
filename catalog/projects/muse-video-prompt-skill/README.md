# muse-video-prompt-skill

- 上游：https://github.com/masonmosen/muse-video-prompt-skill
- 分类：生活与科技 ｜ 类型：python
- 存放：按需（未下载）
- 用途：长视频提示词与分段接续工作流（精华：六段式分镜模板 → 分段生成 → 拼接 → 抽帧自查，可迁移至任意视频模型）
- 运行：按需拉取，提取其六段式分镜与抽帧校验脚本/提示词
- 按需拉取：`powershell -ExecutionPolicy Bypass -File scripts\fetch-project.ps1 -Name muse-video-prompt-skill`（默认临时目录，跑完 -Clean）
- 要转常驻：同上加 `-Keep`，落到 `D:\github专用仓库\plugins\muse-video-prompt-skill`
- 详细说明：暂无（见下方用途与运行）
- 返回总索引：[PROJECTS.md](../../PROJECTS.md)

---

存放规则：基础能力、高频或大用量才常驻 D 盘；其余按需拉取，用完清理。
