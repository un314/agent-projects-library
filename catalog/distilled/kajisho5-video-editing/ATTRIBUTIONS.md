# 开源致谢与出处清单（Open Source Attributions）

| 上游项目 | 原作者 / 链接 | 开源协议 | 吸收的精华与我们的优化 |
| :--- | :--- | :--- | :--- |
| `video-editing-skill` | [kajisho5/video-editing-skill](https://github.com/kajisho5/video-editing-skill) | `MIT` | 零第三方依赖（pure stdlib）的确定性视频剪辑执行图编译器：将类型化编辑请求（trim/cut/concat/condense/crop/fit/fill/freeze/overlay/punch_in/speed）编译为带精确时间轴映射与 SHA-256 溯源的执行计划，直连本机已装 `ffmpeg-skill` 执行。剔除 `.github/` 与测试脚手架保留纯粹运行时（`doctor --json` 与 317 项 pytest 测试实测通过）。 |
