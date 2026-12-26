# 团队成员的个人工作区

每位成员有一个自己的文件夹：

| 成员 | 个人文件夹 | GitHub | 仓库角色 |
| --- | --- | --- | --- |
| tofu | [`people/tofu/`](tofu/README.md) | [@tofuliuo](https://github.com/tofuliuo) | 协作者（待接受邀请） |
| qiuli | [`people/qiuli/`](qiuli/README.md) | [@QiuLiaaa](https://github.com/QiuLiaaa) | 协作者（待接受邀请） |
| Q | [`people/q/`](q/README.md) | [@Qdogegg](https://github.com/Qdogegg) | owner / maintainer |

## 这里的“独立”指写入分区，不是隐私隔离

仓库是公开的。这里的个人文件夹只表示**内容归谁写、由谁维护**，所有人都能阅读。不要在里面写密钥、私人联系方式或其他敏感信息。

约定很少，而且大部分由工具自动执行：

- 每个人默认只写自己的 `people/<成员>/` 文件夹；其他人的个人笔记默认只读。若要建议修改，开 PR 或在评论里说明。
- 个人区的 `owner` 必须与文件夹名一致；生命周期用 `state`，**不要用 TaskNotes 的 `status`**（会被 Carrot Home 误认成任务）。
- 个人区适合放草稿、原始想法、读书记录。希望团队采用的内容，成熟后移到 `ideas/`、`literature/` 或 `projects/thesis/` 并补证据；原始个人草稿保留。
- GitHub 的 `.github/CODEOWNERS` 会在发起 PR 时自动请求对应成员审阅；GitHub Actions 会自动运行 `tools/validate_vault.py` 检查字段、链接和参考文献键。日常改动通过 Obsidian Git 自动同步到 `main`，手工 PR 用于重要的共享修改。

完整流程见 [团队简要说明书](../docs/team-guide.md)；本地 AI agent 配置见 [协作者本地 Agent 安装手册](../docs/agent-setup.md)。
