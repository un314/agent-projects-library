# vpngate-auto-sub

- 上游：https://github.com/erick-hj010/vpngate-auto-sub
- 分类：工具 ｜ 类型：python
- 存放：按需（未下载）
- 用途：把 VPN Gate 志愿者节点转为 Mihomo 订阅的工具（精华：定时刷新 + IP 排位 + 自动故障换班架构）
- 运行：按需拉取，参考其节点测速排位与自动换班调度逻辑
- 按需拉取：`powershell -ExecutionPolicy Bypass -File scripts\fetch-project.ps1 -Name vpngate-auto-sub`（默认临时目录，跑完 -Clean）
- 要转常驻：同上加 `-Keep`，落到 `D:\github专用仓库\plugins\vpngate-auto-sub`
- 详细说明：暂无（见下方用途与运行）
- 返回总索引：[PROJECTS.md](../../PROJECTS.md)

---

存放规则：基础能力、高频或大用量才常驻 D 盘；其余按需拉取，用完清理。
