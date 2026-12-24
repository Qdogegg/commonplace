# 文献库

每篇论文一个目录，目录名使用稳定的 Zotero Better BibTeX citekey：

```text
literature/
└─ zhang2025-catalyst/
   ├─ paper.pdf
   └─ zhang2025-catalyst.md
```

- `paper.pdf` 是阅读与核对用的归档文件，走 Git LFS。当前仓库为**公开仓库**：只保存允许公开再分发的版本（开放许可、作者自制预印本或已获授权），否则只在课题组受控存储中保存阅读件，仓库内只留引用卡片；遵守出版方许可与学校规定。
- `zhang2025-catalyst.md` 是仓库中的知识卡片，模板见 [`_meta/templates/paper.md`](../_meta/templates/paper.md)。AI 默认读取卡片，需要核对时再读 PDF 指定页。
- 全库的引用元数据由 Zotero + Better BibTeX 导出到 [`references.bib`](../references.bib)。citekey、目录名、卡片里的 `citekey` 三者保持一致。
- Zotero 只是阅读器与高亮工具；其数据库不提交到 Git。高亮可由 Zotero Integration 导出为素材，但事实与结论要写进论文卡片并标页码/图号。

当前库里还没有正式论文卡片。已下载到工作区根目录的 PDF 未自动导入；确定要入库时，再按上述格式整理并核对许可。
