"use strict";

const { Modal, Notice, Plugin } = require("obsidian");
const { execFile } = require("child_process");
const fs = require("fs");
const path = require("path");

const HOME_SELECTOR =
  '.workspace-leaf-content[data-type="carrot-home-view"], .modal.carrot-home-modal';
const GIT_EVENTS = [
  "obsidian-git:refresh",
  "obsidian-git:refreshed",
  "obsidian-git:status-changed",
  "obsidian-git:head-change",
  "obsidian-git:refs-changed",
  "obsidian-git:repository-state-changed",
];
const OPERATION_LABELS = {
  1: "拉取中",
  2: "提交中",
  3: "推送中",
  4: "获取远程中",
  5: "切换分支中",
};
const OWNER_STORAGE_KEY = "team-hub-helper:last-owner";
const PRIORITY_LABELS = { none: "无", low: "低", normal: "普通", high: "高" };

function replaceAccountTerms(value) {
  if (!value || !value.includes("账号")) return value;
  return value.replace(/内容账号/g, "负责人").replace(/账号/g, "负责人");
}

function runGit(root, args) {
  return new Promise((resolve, reject) => {
    execFile(
      "git",
      ["-C", root, ...args],
      { encoding: "utf8", windowsHide: true, timeout: 15000, maxBuffer: 4 * 1024 * 1024 },
      (error, stdout, stderr) => {
        if (error) {
          error.stderr = stderr || "";
          reject(error);
          return;
        }
        resolve(stdout);
      }
    );
  });
}

function twoDigits(number) {
  return String(number).padStart(2, "0");
}

function formatClock(timestamp) {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "";
  const now = new Date();
  const clock = `${twoDigits(date.getHours())}:${twoDigits(date.getMinutes())}`;
  if (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  ) {
    return clock;
  }
  return `${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())} ${clock}`;
}

function localDateString(date = new Date()) {
  return `${date.getFullYear()}-${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())}`;
}

function makeEl(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

class QuickTaskModal extends Modal {
  constructor(app, plugin) {
    super(app);
    this.plugin = plugin;
    this.owner = "";
    this.ownerButtons = new Map();
    this.saving = false;
  }

  onOpen() {
    this.modalEl.addClass("team-quick-task-modal");
    this.titleEl.setText("快速新建任务");
    this.contentEl.empty();
    this.contentEl.addClass("team-quick-task-content");

    const taskNotes = this.app.plugins.plugins["tasknotes"];
    const homeAccounts = this.app.plugins.plugins["carrot-home"]?.settings?.contentAccounts;
    const owners = Array.isArray(homeAccounts) && homeAccounts.length
      ? homeAccounts.map((account) => ({ id: String(account.id), name: String(account.name || account.id) }))
      : [
          { id: "tofu", name: "tofu" },
          { id: "qiuli", name: "qiuli" },
          { id: "Q", name: "Q" },
        ];
    const rememberedOwner = window.localStorage.getItem(OWNER_STORAGE_KEY) || "";
    this.owner = owners.some((account) => account.id === rememberedOwner) ? rememberedOwner : "";

    this.contentEl.appendChild(
      makeEl("p", "team-quick-hint", "只需要写标题、选负责人；其余沿用默认。Enter 创建，Esc 取消。")
    );

    const form = makeEl("form", "team-quick-form");
    this.contentEl.appendChild(form);

    const titleField = makeEl("div", "team-quick-field");
    const titleLabel = makeEl("label", "team-quick-label", "任务是什么？");
    titleLabel.htmlFor = "team-quick-title-input";
    this.titleInput = makeEl("input", "team-quick-title-input");
    this.titleInput.id = "team-quick-title-input";
    this.titleInput.type = "text";
    this.titleInput.autocomplete = "off";
    this.titleInput.placeholder = "例如：画张拉整体示意图并核对尺寸";
    titleField.append(titleLabel, this.titleInput);
    form.appendChild(titleField);

    const ownerField = makeEl("div", "team-quick-field");
    const ownerLabel = makeEl("div", "team-quick-label", "负责人");
    ownerLabel.appendChild(makeEl("span", "team-quick-note", "点选一次，之后记住上次选择"));
    const ownerChoices = makeEl("div", "team-quick-owner-choices");
    ownerChoices.setAttribute("role", "group");
    ownerChoices.setAttribute("aria-label", "负责人");
    for (const account of owners) {
      const button = makeEl("button", "team-quick-owner", account.name);
      button.type = "button";
      button.dataset.owner = account.id;
      button.setAttribute("aria-pressed", "false");
      button.addEventListener("click", () => this._selectOwner(account.id));
      this.ownerButtons.set(account.id, button);
      ownerChoices.appendChild(button);
    }
    ownerField.append(ownerLabel, ownerChoices);
    form.appendChild(ownerField);

    const dateField = makeEl("div", "team-quick-field");
    const dateLabel = makeEl("label", "team-quick-label", "计划开始");
    dateLabel.htmlFor = "team-quick-schedule-input";
    this.scheduleInput = makeEl("input", "team-quick-date");
    this.scheduleInput.id = "team-quick-schedule-input";
    this.scheduleInput.type = "date";
    this.scheduleInput.value = localDateString();
    dateField.append(dateLabel, this.scheduleInput);
    form.appendChild(dateField);

    const defaults = makeEl("div", "team-quick-defaults");
    defaults.append(
      makeEl("span", "team-quick-defaults-label", "自动带上"),
      makeEl("span", "team-quick-chip", "项目：毕业设计"),
      makeEl("span", "team-quick-chip", "状态：待办"),
      makeEl("span", "team-quick-chip", "标签：task"),
      makeEl("span", "team-quick-chip", "正文模板")
    );
    form.appendChild(defaults);

    const more = makeEl("details", "team-quick-more");
    more.appendChild(makeEl("summary", "", "更多选项：截止日期 / 优先级"));
    const moreBody = makeEl("div", "team-quick-more-body");
    const dueField = makeEl("div", "team-quick-field");
    const dueLabel = makeEl("label", "team-quick-label", "截止日期（可选）");
    dueLabel.htmlFor = "team-quick-due-input";
    this.dueInput = makeEl("input", "team-quick-date");
    this.dueInput.id = "team-quick-due-input";
    this.dueInput.type = "date";
    dueField.append(dueLabel, this.dueInput);
    const priorityField = makeEl("div", "team-quick-field");
    const priorityLabel = makeEl("label", "team-quick-label", "优先级");
    priorityLabel.htmlFor = "team-quick-priority-select";
    this.prioritySelect = makeEl("select", "team-quick-priority");
    this.prioritySelect.id = "team-quick-priority-select";
    const configuredPriorities = taskNotes?.settings?.customPriorities;
    const priorities = Array.isArray(configuredPriorities) && configuredPriorities.length
      ? configuredPriorities
      : [
          { value: "none", label: "无" },
          { value: "low", label: "低" },
          { value: "normal", label: "普通" },
          { value: "high", label: "高" },
        ];
    for (const priority of priorities) {
      const option = makeEl("option", "", PRIORITY_LABELS[priority.value] || priority.label || priority.value);
      option.value = priority.value;
      this.prioritySelect.appendChild(option);
    }
    this.prioritySelect.value = taskNotes?.settings?.defaultTaskPriority || "normal";
    if (!this.prioritySelect.value) this.prioritySelect.value = "normal";
    priorityField.append(priorityLabel, this.prioritySelect);
    moreBody.append(dueField, priorityField);
    more.appendChild(moreBody);
    form.appendChild(more);

    const actions = makeEl("div", "team-quick-actions");
    this.errorEl = makeEl("div", "team-quick-error");
    this.errorEl.setAttribute("role", "alert");
    this.submitButton = makeEl("button", "mod-cta team-quick-submit", "创建任务");
    this.submitButton.type = "submit";
    const cancelButton = makeEl("button", "team-quick-cancel", "取消");
    cancelButton.type = "button";
    cancelButton.addEventListener("click", () => this.close());
    actions.append(this.errorEl, this.submitButton, cancelButton);
    form.appendChild(actions);

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      this._submit();
    });
    this.titleInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && !event.isComposing) {
        event.preventDefault();
        this._submit();
      }
    });

    this._syncOwnerButtons();
    window.setTimeout(() => this.titleInput?.focus(), 40);
  }

  onClose() {
    this.contentEl.empty();
  }

  _selectOwner(ownerId) {
    this.owner = ownerId;
    this._setError("");
    this._syncOwnerButtons();
  }

  _syncOwnerButtons() {
    for (const [ownerId, button] of this.ownerButtons) {
      const selected = ownerId === this.owner;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    }
  }

  _setError(message) {
    if (this.errorEl) this.errorEl.textContent = message;
  }

  async _submit() {
    if (this.saving) return;
    const title = this.titleInput.value.trim();
    if (!title) {
      this._setError("先写一句话说明要做什么。");
      this.titleInput.focus();
      return;
    }
    if (!this.owner) {
      this._setError("请选择负责人。");
      this.ownerButtons.values().next().value?.focus();
      return;
    }
    const taskNotes = this.app.plugins.plugins["tasknotes"];
    const service = taskNotes?.taskService;
    if (!service?.createTask) {
      this._setError("TaskNotes 还没有准备好，请稍后再试。");
      return;
    }

    const ownerField = taskNotes.settings?.userFields?.find((field) => field.id === "owner");
    const ownerKey = ownerField?.key || "content_accounts";
    const payload = {
      title,
      scheduled: this.scheduleInput.value || undefined,
      priority: this.prioritySelect.value,
      customFrontmatter: { [ownerKey]: [this.owner] },
      creationContext: "team-hub-helper-quick-create",
    };
    if (this.dueInput?.value) payload.due = this.dueInput.value;

    this.saving = true;
    this._setError("");
    this.submitButton.disabled = true;
    this.submitButton.textContent = "正在创建…";
    try {
      const result = await service.createTask(payload, { applyDefaults: true });
      window.localStorage.setItem(OWNER_STORAGE_KEY, this.owner);
      taskNotes.taskRepository?.invalidate?.(result?.file ?? null, null, "team-hub-helper-create");
      this.app.workspace.trigger("tasknotes:refresh-views");
      this._refreshHomeCards();
      window.setTimeout(() => this._refreshHomeCards(), 300);
      new Notice(`已创建任务：${title}`);
      this.close();
    } catch (error) {
      console.error("[team-hub-helper] quick task creation failed:", error);
      this.saving = false;
      this.submitButton.disabled = false;
      this.submitButton.textContent = "创建任务";
      this._setError("创建失败：" + String(error?.message || error));
    }
  }

  _refreshHomeCards() {
    for (const leaf of this.app.workspace.getLeavesOfType("carrot-home-view")) {
      try {
        leaf.view?.refreshCards?.(["tasks", "schedule"]);
      } catch (error) {
        console.error("[team-hub-helper] failed to refresh Carrot Home cards:", error);
      }
    }
  }
}

class TeamHubHelper extends Plugin {
  async onload() {
    this._observer = null;
    this._refreshTimer = null;
    this._refreshing = false;
    this._refreshAgain = false;
    this._lastErrorSignature = "";

    document.body.classList.add("team-hub-ui-ready");

    this._observer = new MutationObserver(() => this.localizeAll());
    this._observer.observe(document.body, {
      childList: true,
      characterData: true,
      subtree: true,
      attributes: true,
    });

    this.statusEl = this.addStatusBarItem();
    this.statusEl.classList.add("team-sync-status", "is-loading");
    this.dotEl = document.createElement("span");
    this.dotEl.className = "team-sync-dot";
    this.textEl = document.createElement("span");
    this.textEl.className = "team-sync-text";
    this.textEl.textContent = "自动同步 · 检查中…";
    this.statusEl.append(this.dotEl, this.textEl);
    this.statusEl.setAttribute("data-tooltip-position", "top");

    for (const eventName of GIT_EVENTS) {
      this.registerEvent(this.app.workspace.on(eventName, () => this.scheduleRefresh(250)));
    }
    for (const eventName of ["modify", "create", "delete", "rename"]) {
      this.registerEvent(this.app.vault.on(eventName, () => this.scheduleRefresh(500)));
    }
    this.registerInterval(window.setInterval(() => this.refresh(), 5000));

    this.localizeAll();
    this.addCommand({
      id: "quick-create-task",
      name: "快速新建任务",
      callback: () => this.openQuickTask(),
    });

    this._quickCreateClick = (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;
      const boardTrigger = target.closest(".hearth-task-add, .hearth-kanban-column-create");
      const emptyTrigger =
        target.closest(".chw-empty-actions") &&
        target.tagName === "BUTTON" &&
        (target.textContent || "").includes("新建");
      if (!boardTrigger && !emptyTrigger) return;
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      this.openQuickTask();
    };
    document.addEventListener("click", this._quickCreateClick, true);
    this.register(() => document.removeEventListener("click", this._quickCreateClick, true));

    this.app.workspace.onLayoutReady(() => {
      this.localizeAll();
      this.refresh();
    });
  }

  onunload() {
    if (this._observer) this._observer.disconnect();
    if (this._refreshTimer !== null) clearTimeout(this._refreshTimer);
    if (this.statusEl) this.statusEl.remove();
    document.body.classList.remove("team-hub-ui-ready");
  }

  openQuickTask() {
    if (!this.app.plugins.plugins["tasknotes"]?.taskService?.createTask) {
      new Notice("TaskNotes 还没有准备好，请稍后再试。");
      return;
    }
    new QuickTaskModal(this.app, this).open();
  }

  localizeAll() {
    for (const root of document.querySelectorAll(HOME_SELECTOR)) {
      this._localizeRoot(root);
    }
  }

  _localizeRoot(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.includes("账号")) {
          return NodeFilter.FILTER_REJECT;
        }
        if (node.parentElement?.closest("script,style,code,pre")) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    const textNodes = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode);
    for (const node of textNodes) {
      const next = replaceAccountTerms(node.nodeValue);
      if (next !== node.nodeValue) node.nodeValue = next;
    }
    for (const element of root.querySelectorAll("*")) {
      for (const attribute of Array.from(element.attributes)) {
        if (!attribute.value.includes("账号")) continue;
        const next = replaceAccountTerms(attribute.value);
        if (next !== attribute.value) element.setAttribute(attribute.name, next);
      }
    }
  }

  scheduleRefresh(delay = 250) {
    if (this._refreshTimer !== null) clearTimeout(this._refreshTimer);
    this._refreshTimer = setTimeout(() => {
      this._refreshTimer = null;
      this.refresh();
    }, delay);
  }

  async refresh() {
    if (this._refreshing) {
      this._refreshAgain = true;
      return;
    }
    this._refreshing = true;
    try {
      await this._refreshOnce();
    } finally {
      this._refreshing = false;
      if (this._refreshAgain) {
        this._refreshAgain = false;
        this.scheduleRefresh(50);
      }
    }
  }

  async _refreshOnce() {
    const adapter = this.app.vault.adapter;
    const root = typeof adapter.getBasePath === "function" ? adapter.getBasePath() : adapter.basePath;
    if (!root) {
      this._setStatus("error", "自动同步 · 无法定位仓库", "这个 vault 不是本地文件夹，无法读取 Git 状态。", []);
      return;
    }

    let output;
    try {
      output = await runGit(root, ["status", "--porcelain=v2", "--branch", "--untracked-files=all"]);
    } catch (error) {
      const detail = String(error.stderr || error.message || error).trim().slice(0, 300);
      const signature = "git-status:" + detail;
      if (signature !== this._lastErrorSignature) {
        console.warn("[team-hub-helper] git status failed:", detail);
        this._lastErrorSignature = signature;
      }
      this._setStatus(
        "error",
        "自动同步 · 无法读取 Git 状态",
        "无法读取仓库状态；请检查 git 是否可用。\n" + detail,
        []
      );
      return;
    }

    let branch = "";
    let ahead = 0;
    let behind = 0;
    let changed = 0;
    let conflicts = 0;
    for (const line of output.split(/\r?\n/)) {
      if (!line) continue;
      if (line.startsWith("# branch.head ")) {
        branch = line.slice("# branch.head ".length).trim();
      } else if (line.startsWith("# branch.ab ")) {
        const match = line.match(/\+(\d+)\s+-(\d+)/);
        if (match) {
          ahead = Number(match[1]);
          behind = Number(match[2]);
        }
      } else if (!line.startsWith("# ")) {
        changed += 1;
        if (line.startsWith("u ")) conflicts += 1;
      }
    }

    const gitPlugin = this.app.plugins.plugins["obsidian-git"];
    const lastSync = this._readLastSync(root, branch || "main", gitPlugin);
    const lastSyncLabel = lastSync ? formatClock(lastSync) : "";
    const autoPull = gitPlugin?.settings?.autoPullInterval ?? 10;
    const autoSave = gitPlugin?.settings?.autoSaveInterval ?? 15;
    const tooltip = [
      `Git 自动同步：每 ${autoPull} 分钟拉取，每 ${autoSave} 分钟提交并推送`,
      `当前分支：${branch || "未知"}${ahead ? ` · 领先远程 ${ahead}` : ""}${behind ? ` · 落后远程 ${behind}` : ""}`,
      `未提交变更：${changed} 项${conflicts ? `（其中冲突 ${conflicts} 项）` : ""}`,
      `上次同步：${lastSyncLabel || "尚无记录"}`,
    ];

    if (!gitPlugin) {
      tooltip.push("没有检测到 Obsidian Git 插件。");
      this._setStatus("error", "自动同步 · 未发现 Git 插件", tooltip.join("\n"), []);
      return;
    }
    if (!gitPlugin.gitReady) {
      tooltip.push("Obsidian Git 正在初始化。");
      this._setStatus("loading", "自动同步 · 等待 Git…", tooltip.join("\n"), []);
      return;
    }
    if (gitPlugin.localStorage?.getPausedAutomatics?.()) {
      tooltip.push("自动同步已暂停。");
      this._setStatus("paused", "自动同步 · 已暂停", tooltip.join("\n"), []);
      return;
    }

    const operation = gitPlugin.state?.operation || 0;
    if (operation) {
      tooltip.push(OPERATION_LABELS[operation] || "同步中…");
      this._setStatus("syncing", `自动同步 · ${OPERATION_LABELS[operation] || "同步中"}…`, tooltip.join("\n"), []);
      return;
    }
    if (gitPlugin.state?.offlineMode) {
      tooltip.push("最近一次网络操作失败，已进入离线模式；恢复网络后会自动重试。");
      this._setStatus("error", "自动同步 · 同步失败（离线）", tooltip.join("\n"), []);
      return;
    }
    if (conflicts) {
      tooltip.push("请先解决 Git 冲突。");
      this._setStatus("error", `自动同步 · ${conflicts} 个冲突待处理`, tooltip.join("\n"), []);
      return;
    }
    if (changed > 0) {
      this._setStatus("dirty", `自动同步 · ${changed} 项变更 · 待同步`, tooltip.join("\n"), []);
      return;
    }
    if (ahead > 0 || behind > 0) {
      const portions = [];
      if (ahead) portions.push(`${ahead} 个提交待推送`);
      if (behind) portions.push(`${behind} 个提交待拉取`);
      this._setStatus("dirty", `自动同步 · ${portions.join("，")}`, tooltip.join("\n"), []);
      return;
    }
    this._setStatus(
      "clean",
      `自动同步 · 已同步${lastSyncLabel ? " " + lastSyncLabel : ""} · 0 项变更`,
      tooltip.join("\n"),
      []
    );
  }

  _readLastSync(root, branch, gitPlugin) {
    const timestamps = [];
    const localStorage = gitPlugin?.localStorage;
    if (localStorage) {
      for (const method of ["getLastAutoBackup", "getLastAutoPull", "getLastAutoPush"]) {
        try {
          if (typeof localStorage[method] !== "function") continue;
          const value = localStorage[method]();
          if (!value) continue;
          const parsed = new Date(value).getTime();
          if (Number.isFinite(parsed)) timestamps.push(parsed);
        } catch {
          // Ignore missing or malformed Obsidian Git history values.
        }
      }
    }
    try {
      const ref = path.join(root, ".git", "refs", "remotes", "origin", branch);
      const stat = fs.statSync(ref);
      if (Number.isFinite(stat.mtimeMs)) timestamps.push(stat.mtimeMs);
    } catch {
      // A detached HEAD or unusual ref layout simply falls back to plugin timestamps.
    }
    return timestamps.length ? Math.max(...timestamps) : null;
  }

  _setStatus(state, text, tooltip) {
    this.statusEl.className = `status-bar-item team-sync-status is-${state}`;
    this.textEl.textContent = text;
    this.statusEl.setAttribute("aria-label", tooltip);
    this.statusEl.setAttribute("title", tooltip);
  }
}

module.exports = TeamHubHelper;
