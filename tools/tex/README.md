# 仓库内置 LaTeX 编译器

本目录随仓库提供 **Tectonic 0.17.0（Windows x64）**，作为 `main.tex` 的便携编译器。Tectonic 使用 XeTeX 引擎，不需要单独安装 TeX Live 或 MiKTeX。

## 使用

在仓库根目录的 PowerShell 或终端中运行：

```powershell
.\tools\tex\build-thesis.cmd
```

编译完成后，PDF 位于 `projects/thesis/paper/build/main.pdf`。加 `-Open` 可在编译成功后用系统默认 PDF 阅读器打开：

```powershell
.\tools\tex\build-thesis.cmd -Open
```

也可以直接调用脚本并查看日志：

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\tools\tex\build-thesis.ps1
```

脚本从 `projects/thesis/paper/main.tex` 编译，输出目录为 `projects/thesis/paper/build/`（已在 Git 中忽略，不提交编译产物）。

## 说明

- **首次编译需要网络**：Tectonic 会按需下载开放 TeX 宏包（如 `ctex`、`amsmath`、`geometry`），缓存后再次编译无需重复下载。已在 2026-12-24 用中文 `ctexart` 起始稿验证：可生成带中文文本层的 PDF。
- **当前配置仅验证 Windows x64**。仓库在 `.gitattributes` 中用 Git LFS 保存 `tectonic.exe`；macOS/Linux 成员请安装 Tectonic 0.17.0 后运行 `tectonic --outdir projects/thesis/paper/build projects/thesis/paper/main.tex`，不要执行本目录的 Windows 可执行文件。
- **二进制来源与校验**：官方 Release `tectonic@0.17.0` 的 `tectonic-0.17.0-x86_64-pc-windows-msvc.zip`，zip SHA-256 `f61ce51f0b0ade1015b7de7ef368541c5424e9756ecbd0d7af97d6d48030845f`，解包后的 `tectonic.exe` SHA-256 `99ffcfdbf1ebf8bdda9e791942e3d06aedb12463fddc33f07de6f5211c8bf08d`。来源：https://github.com/tectonic-typesetting/tectonic/releases/tag/tectonic%400.17.0 。
- `LICENSE` 保留 Tectonic 的许可与来源声明。

## 修改论文后的检查

- 修改 `.tex` 后运行上面的编译命令，确认退出码为 0 并查看 `paper/build/main.log` 里的 Warning。
- 不要把 `build/` 中的 PDF/log 中间产物提交；需要发布时用带说明的 Git tag 记录对应源文件。
- 若以后安装出新的 TeX 发行版或替换编译器，请更新本 README 的版本与哈希，并让整个团队统一升级。
