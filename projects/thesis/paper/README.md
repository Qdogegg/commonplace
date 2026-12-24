# 论文稿（LaTeX）

- 主文件：[`main.tex`](main.tex)。中文论文使用 `ctexart`，用 **XeLaTeX** 编译。
- 在 TeX Live 或 MiKTeX 中安装 `ctex` 等依赖后，在本目录运行：

  ```powershell
  latexmk -xelatex main.tex
  ```

  或不使用 latexmk：连续运行 `xelatex main.tex`，再处理参考文献，最后至少再运行两次 `xelatex main.tex`。
- 参考文献统一维护在仓库根目录的 [`references.bib`](../../../references.bib)，用 Zotero + Better BibTeX 导出。`main.tex` 末尾的 BibTeX 命令目前是注释，添加引用后再启用。
- 图的源文件在 [`../figures/`](../figures/)；用相对路径 `\includegraphics{文件名}` 引用。不要直接把生成 PDF 当作内容源。
- `.aux`、`.log`、`.out` 等中间文件已在根 `.gitignore` 中忽略；最终 PDF 是构建产物，如要提交请走 Git LFS，并在重要投稿节点打 tag。
- 当前维护环境未安装 LaTeX 编译器，模板尚未做编译验证。
