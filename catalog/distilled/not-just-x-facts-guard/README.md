# not-just-x-facts-guard (`facts.mjs`)

从 [farrashaykar/not-just-x](https://github.com/farrashaykar/not-just-x)（`MIT`，commit `333863a`）定向提取的**零第三方依赖 Node.js >=20** 改写前后事实防篡改对比脚本（含 `cli.mjs`、`config.mjs`、`redact.mjs` 三个同目录内置依赖）。

## 用途
在润色、压缩、翻译或去 AI 味改写完成后，比对 `before.md` 与 `after.md`，检测数字、单位、货币/百分比、限定词、时间窗等关键事实是否丢失、变更或无中生有。

## 用法
```powershell
node facts.mjs before.md after.md
node facts.mjs before.md after.md --json --redact
```

> 说明：`not-just-x` 配套提纯的中文去 AI 味规则（`ZH_SELF_ANSWER`、`ZH_HEDGE_STACK`、`ZH_VAGUE_SOURCE`、`ZH_OVERPROMISE`、`ZH_PREACHY_TONE`、`ZH_OFFICIALESE_VERBS`）已同步融入 `D:\智能体公司\08_机房\工具\v0.3\zh_anti_slop_rules.json` 与 `catalog/distilled/zh-anti-slop/rules.json`。
