# Obsidian 官方 Connectors 与 DSH

## 官方连接器是什么

截至 2026-12-24，Obsidian 官方连接器是开源的 **Agent Skills**（`obsidianmd/obsidian-skills`），**不是一个 MCP server**；仓库说明明确写着它只包含 skills，没有 hooks 或后台进程。DSH 通过自身的 skills 机制加载它们。

- 固定版本：**v1.2.4**，commit `43d0e1faa2c671b07264cfd5e2406d6f5745eba5`（2026-12-14）。来源：https://github.com/obsidianmd/obsidian-skills
- 已包含的官方 skills：`obsidian-markdown`、`obsidian-bases`、`json-canvas`、`obsidian-cli`、`obsidian-headless`、`defuddle`、`knap`。

## 本机已做的配置

1. 将官方 `plugins/obsidian/skills/` 的七个 skill 目录安装到 DSH 的用户级 skills 目录 `C:\Users\qw\.dsh\skills\`。DSH 的 skill 目录会自动发现，并在当前会话的可用 skill 列表中出现了 `obsidian-cli`、`obsidian-markdown` 等；实际调用 `obsidian-cli` 返回了官方说明。
2. 在同一仓库内保存项目级副本 `.agents/skills/`（官方许可保存在 `.agents/LICENSE-obsidian-skills` 与 `.agents/LICENSE-obsidian-plugin`）。以后 DSH 以本仓库或其子目录作为工作目录时会优先扫描 `<projectRoot>/.agents/skills`，新成员克隆后即可使用同一套官方连接器。其他支持 Agent Skills 的 agent 也可以从其 skills 目录加载这套文件。
3. 打开 Obsidian 的 **设置 → 关于 → 高级 → 命令行界面** 开关，并通过“注册”把 `D:\obsidian` 写入用户 PATH（1.15.1 中文界面中的位置；官方文档称 General/通用）。
4. Obsidian 日志显示已加载 1.16.2 应用包，但 CLI 报告 `1.15.1 (installer 1.9.12)`，安装器仍是旧版，缺少新版自带的 `Obsidian.com` 终端重定向器（Obsidian 设置页也提示安装器过旧）。因此本机新建了 `D:\obsidian\obsidian.cmd` 小包装，直接调用官方 `Obsidian.exe` 并原样转发参数；又在当前 DSH 进程继承的 PATH 中已有、但原本不存在的 `C:\Users\qw\.dotnet\tools\` 放了同名包装，让**当前会话**也能立即解析到 `obsidian` 命令。已验证 `obsidian version` 和 `obsidian vault="毕业设计" read path="tasks/README.md"` 能通过 CLI 访问本仓库。两个 `.cmd` 包装属于本机配置，不在 Git 仓库中。
5. 备注：CLI 目前会提示 “Your Obsidian installer is out of date...”，但上述读取与帮助命令正常。要得到官方 `Obsidian.com` 并消除提示，需从 https://obsidian.md/download 更新 Windows 安装器（1.12.7+）后，在 Obsidian 设置中重新打开/注册 CLI。未安装 Obsidian Sync/Publish；`obsidian-headless` 只是随官方 connector 一并提供，当前没有配置订阅或命令。`defuddle`/`knap` 若被调用，其官方说明要求时才另行安装对应工具。

## 在新会话或新电脑上使用

- 当前 DSH 进程是在修改 PATH 之前启动的，所以额外用 `%USERPROFILE%\.dotnet\tools\obsidian.cmd` 让已打开的会话也能立即运行 `obsidian`；重启 DSH/新开终端后，用户 PATH 中的 `D:\obsidian` 会生效。日后若更新了官方安装器，`Obsidian.com` 的优先级高于 `.cmd`，两个包装会自然让位，可删除它们。
- 新电脑：安装最新版 Obsidian → 设置中启用并注册 CLI → 在 DSH 用户级 skills 目录复制 `~/.dsh/skills` 的副本（或直接在本仓库内启动 DSH 使用 `.agents/skills/`）→ 确认 `obsidian version` 与 `vault=毕业设计` 可访问。
- 隐私：官方 connector 本身不发送数据；一旦 agent 调用它读取笔记，被读取内容会进入当前 AI 对话。不要把未脱敏、受限数据交给云端模型。
