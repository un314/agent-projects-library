## 开源致谢与出处清单（Open Source Attributions）

| 上游项目 | 原作者 / 链接 | 开源协议 | 吸收的精华与我们的优化 |
| :--- | :--- | :--- | :--- |
| `cinetic` | [Leonxlnx/cinetic](https://github.com/Leonxlnx/cinetic) | `MIT` | 剥离 Remotion/Chromium 重型渲染底座，提取 4 个零重型依赖（仅需 Node 18+ 内置 `fetch` + `ffmpeg`）实用媒体脚本及素材目录：`sfx.mjs`（BGM 节拍/响度精测与鸣谢生成）、`logos.mjs`（矢量品牌标抓取与退役校验）、`assets.mjs`（CC0/PD 素材抓取与色彩溢出检查）、`frames.mjs`（静止帧/跳帧/LUFS 响度自检）。 |
