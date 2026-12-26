# Obsidian 笔记卡

把聊天里的笔记路径变成一张可预览、可打开的卡片。插件全局生效：同一个 DSH profile 下的其他工作区、其他会话也能用。

## 用法

在回复里输出一个 `obsidian` 代码块，内容为笔记相对当前会话工作目录的路径：

````markdown
```obsidian
20_408/01_数据结构/Cache写策略与分配策略.md
```
````

当会话位于 Obsidian vault 内时，插件会自动在系统提示词里提醒 agent 使用这种卡片；不需要每个工作区都写 `AGENTS.md`。工作区本身或父目录带 `.obsidian` 即可被识别。

DSH 会把代码块渲染成笔记卡：

- 卡片显示标题、目录和两行摘要；首次悬停/聚焦时才读取预览。
- 鼠标悬停在卡片上，弹出预览浮窗：修改时间、标签、前几个小标题、正文摘要。
- 点击卡片空白处或“在 Obsidian 打开”按钮，主机端按当前会话的工作目录解析路径，找到文件所属的 Obsidian vault，再交给系统打开。
- 已注册的 vault 使用 `obsidian://open?vault=<vault id>&file=<vault relative path>`；未注册但带 `.obsidian` 的 vault 使用 Obsidian 的绝对路径 URI 作为兜底。
- 路径必须指向当前工作区或 Obsidian vault 内的 Markdown 文件；不存在、越界、不在 vault 内或不是 `.md` 的路径会被拒绝。

## 限制

- 只支持 Markdown 笔记；Excalidraw、图片和 PDF 不进入卡片。
- 预览是纯文本摘要，公式和图片不在浮窗里渲染。
- 必须是当前工作区或已注册/可识别的 Obsidian vault 内的文件。
- 卡片不修改笔记，也不创建文件。
