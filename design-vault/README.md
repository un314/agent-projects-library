# Design Vault · UI 设计、平面美术与交付组件二级专库

本目录是 `un314/agent-projects-library` 下专门沉淀 **UI 设计系统、平面美术规范、微交互动效参数与可直接复用交付级前端组件源码** 的云端二级专库。

> **云端优先、本地零囤积原则**：本专库完整托管于 GitHub；本地工作区通过 `git sparse-checkout` 收拢为 0 字节，仅在 `catalog/design_index.json` 保留轻量化总索引。做 UI/美术/海报/动效任务时先查索引，按需拉取单模块，产出的新高质量交付组件代码同步推送入 `components/` 后立即收拢本地工作树。

## 目录结构

| 目录 | 定位 | 核心内容 |
| --- | --- | --- |
| `laws/` | **三大设计定律总库（第一顺位必过）** | `SKILL.md` 总控 + `01` UI 工程/CJK/色彩对比度 + `02` 30 条 Laws of UX/动效门禁/AI-Slop 红线 + `03` 350 版式构图与 14 大风格流派 + `04` 交付前二元审计闸门 + `upstream-repos-catalog.md` |
| `aesthetic-hub/` | 视觉与美学总纲 | 反塑料味铁律、`S01–S07` 风格预设卡、四大顶级参考源导航与全站路由 |
| `systems/design-system-layouts/` | UI 静态布局规范 | Apple HIG / M3 / Fluent 2 / Carbon / Atlassian / Ant Design 栅格、断点、间距与触控热区 |
| `systems/ui-micro-interactions/` | UI 微交互定量规范 | 5 类物理缓动/SVG 接力参数、可折叠窄轨与玻璃拟态侧边栏状态联动、无障碍降级 |
| `systems/card-design/` | 平面美术与卡片系统 | 9 套中文平面风格、hex 色板、中文字体层级、满画幅法则、4 类画幅规格与 `card_audit.py` 死空白自动质检脚本 |
| `components/` | 可复用交付级组件源码 | 零依赖、反塑料味、经实测验证的可直接拷贝 HTML/CSS/SVG/JS 组件模块（持续扩充） |
| `references/` | 外部动效源码云端目录 | `un314/xiaxia-motion-library`（MIT，38 期 362 组交互动效）轻量化检索目录 |

## 按需拉取与清理命令

```powershell
# 按需拉取单个设计规范或组件目录到 %TEMP%\trae-on-demand
powershell -ExecutionPolicy Bypass -File "D:\github专用仓库\plugin-vault\scripts\fetch-skill.ps1" -Repo un314/agent-projects-library -Path design-vault/laws
powershell -ExecutionPolicy Bypass -File "D:\github专用仓库\plugin-vault\scripts\fetch-skill.ps1" -Repo un314/agent-projects-library -Path design-vault/components
powershell -ExecutionPolicy Bypass -File "D:\github专用仓库\plugin-vault\scripts\fetch-skill.ps1" -Repo un314/agent-projects-library -Path design-vault/systems/card-design

# 用完即清
powershell -ExecutionPolicy Bypass -File "D:\github专用仓库\plugin-vault\scripts\fetch-skill.ps1" -Clean
```

## 新效果图与新组件沉淀协议

凡是从任意渠道收集到的优质效果图、交互示范或项目实战中打磨出的高质量 UI/美术代码，均按以下闭环沉淀：
1. 去除硬编码业务文案与 AI 塑料味，保持零外部脆弱依赖、附带 `@media (prefers-reduced-motion: reduce)`；
2. 写入 `design-vault/components/<component-slug>.html`（或对应子目录），在 `ATTRIBUTIONS.md` 标明开源协议与出处；
3. 登记至 `catalog/design_index.json`，零密钥复检并 `commit` / `push` 至 GitHub 后立即执行稀疏收拢，确保本地零占用。
