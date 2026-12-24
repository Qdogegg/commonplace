# 论文稿（LaTeX）

- 主文件：[`main.tex`](main.tex)。中文论文使用 `ctexart`，由仓库内置的便携 **Tectonic 0.17.0**（XeTeX）编译，不需要额外安装 TeX Live 或 MiKTeX。
- 在仓库根目录运行：

  ```powershell
  .\tools\tex\build-thesis.cmd
  ```

  编译产物位于 `projects/thesis/paper/build/main.pdf`；加 `-Open` 可直接打开。脚本、离线说明与编译器校验信息见 [`tools/tex/README.md`](../../../tools/tex/README.md)。
- 首次编译需要联网让 Tectonic 下载开放宏包并缓存；换电脑后第一次编译同理。详细脚本 [build-thesis.ps1](../../../tools/tex/build-thesis.ps1) 与 [build-thesis.cmd](../../../tools/tex/build-thesis.cmd) 已随仓库提供。
- 参考文献统一维护在仓库根目录的 [`references.bib`](../../../references.bib)，用 Zotero + Better BibTeX 导出。`main.tex` 末尾的 BibTeX 命令目前是注释，添加引用后再启用。
- 图的源文件在 [`../figures/`](../figures/)；用相对路径 `\includegraphics{文件名}` 引用。不要直接把生成 PDF 当作内容源。
- `build/` 已在根 `.gitignore` 中忽略，`.aux`/`.log`/`.out` 等中间文件也不进 Git。最终 PDF 是构建产物；需要发布时用带说明的 Git tag 记录对应源文件。
- 模板已于 2026-12-24 用仓库内置编译器做中文编译验证。改稿后请重新运行编译并查看 `paper/build/main.log` 的 Warning。
