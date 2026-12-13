---
name: adb-android-tuning
description: "Two-stage non-root Android performance, thermal, battery, display, and storage tuning workflow over ADB with strict read-only audit first, single-line rollback commands, and automatic network revert."
---

# ADB 免 Root 安卓安全诊断与性能调优工作流

本技能用于在 **不 Root** 的前提下，通过 USB 调试或 Wi-Fi 无线调试（ADB），对卡顿、发热、续航下降的安卓手机进行安全、可回滚的全面诊断与性能调优。

## 前置准备

1. 在安卓手机上开启「开发者选项」→ 开启 **USB 调试**（或同一局域网下的 **无线调试**）。
2. 电脑端确认 `adb devices` 已识别设备（状态为 `device`）。

## 严格安全红线（不可违背）

- **绝不要求 Root**、绝不清除应用用户数据（禁止 `pm clear`）、绝不执行不可逆更改。
- **绝不触碰**核心操作系统服务、银行/支付应用、通话、短信、主要通知、个人文件或已保存的登录信息。
- **绝不禁用**热节流限制或系统安全保护。
- 自动检测设备型号、OEM 系统（MIUI/HyperOS、ColorOS、OriginOS、OneUI、Pixel 等）与 Android 版本，按硬件定制建议。
- 每次修改前必须先备份原始值并输出**精确单行回滚命令**。
- 任何网络或 DNS 调整必须附带**断连自动回滚**逻辑。
- 无法在不 Root 情况下测量的指标必须明确标注“无权限/不可测”，禁止猜测。

## 第 1 阶段：严格只读诊断（默认入口）

执行以下 5 个维度的只读采集，**严禁执行任何写入/修改命令**：

1. **内存与 ZRAM**：检查 RAM、ZRAM 与 Swap 使用率及内存压力（`adb shell dumpsys meminfo`、`adb shell cat /proc/meminfo`、`adb shell cat /proc/swaps`），标记异常常驻大户。
2. **CPU 与热管理**：检查 CPU 负载、电池/机身温度与当前热节流状态（`adb shell dumpsys thermalservice`、`adb shell dumpsys battery`、`adb shell top -n 1 -b`），区分硬件温控与失控后台进程。
3. **后台与电池**：审计常驻后台与 Doze/电池优化白名单（`adb shell dumpsys deviceidle whitelist`、`adb shell dumpsys batterystats`），将长期未使用却持有白名单的应用分类为「保留 / 确认 / 限制」。
4. **显示与流畅度**：检查常用应用刷新率锁定、动画缩放比例（`window_animation_scale`、`transition_animation_scale`、`animator_duration_scale`）与 ART 编译状态。
5. **存储与网络**：检查占用最高的缓存大户、存储剩余空间（`adb shell df -h`）及 DNS 响应延迟，识别异常磁盘膨胀或网络瓶颈。

### 第 1 阶段交付物

输出完整诊断报告，将每项优化建议按风险分级：
- **低风险**：动画缩放微调、无害缓存清理等。
- **先确认**：移出非核心应用 Doze 白名单、调整后台限制策略等。
- **仅手动**：需在系统设置界面由用户亲自操作的项目。

**等待用户明确批准后，方可进入第 2 阶段。**

## 第 2 阶段：按批准清单执行 + 前后基准对比

1. 仅执行用户明确勾选/批准的条目。
2. 每项修改前打印原始值 + 一行回滚命令（例如 `adb shell settings put global ... <original>`）。
3. 网络/DNS 改动后立即测试连通性，若失败则自动恢复原值。
4. 在相同条件下采集优化前后关键指标（可用内存、温度、帧率/流畅度、可用存储、DNS 延迟）并输出完整恢复清单。
