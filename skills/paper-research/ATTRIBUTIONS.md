# 开源致谢与出处清单（Open Source Attributions）

| 上游项目 | 原作者 / 链接 | 开源协议 | 吸收的精华与我们的优化 |
| :--- | :--- | :--- | :--- |
| `paper-research` | [justluan1/paper-research](https://github.com/justluan1/paper-research) | `MIT` | 剔除含网络一键安装脚本的 README，提纯零第三方依赖纯 Python 标准库的学术检索与引文验证套件（`search_papers.py` 多源检索/BM25 重排/期刊分区核验 + `build_bib.py` 去重升级/BibTeX&RIS&PRISMA 导出/DOI&URL 实链检查/防幻觉 `[Inferred: Title + Snippet]` 门禁），部署至 `skills/paper-research/` 与全局 `~/.agents/skills/paper-research/`，补齐 `deep-research` 与 `paperdraw-qa` 间的学术检索与引文核验链。 |
