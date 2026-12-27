"use strict";

const { ItemView, Modal, Notice, Plugin } = require("obsidian");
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
const CALENDAR_MODE_KEY = "team-hub-helper:calendar-mode";
const PRIORITY_LABELS = { none: "无", low: "低", normal: "普通", high: "高" };
const TEAM_WEEK_VIEW = "team-week-view";
const WEEKDAY_NAMES = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];
const STATUS_LABELS = { open: "待办", "in-progress": "进行中", done: "已完成", none: "未分类" };
const OWNER_COLORS = ["#f59e0b", "#38bdf8", "#a78bfa", "#34d399", "#fb7185", "#facc15"];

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

function startOfWeek(date = new Date()) {
  const day = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  day.setDate(day.getDate() - ((day.getDay() + 6) % 7));
  return day;
}

function addDays(date, days) {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  next.setDate(next.getDate() + days);
  return next;
}

function dateKey(value) {
  if (!value) return "";
  if (value instanceof Date) return localDateString(value);
  const match = String(value).match(/^\d{4}-\d{2}-\d{2}/);
  return match ? match[0] : "";
}

function dateTimeParts(value) {
  if (!value) return { date: "", time: "" };
  if (value instanceof Date) {
    return {
      date: localDateString(value),
      time: `${twoDigits(value.getHours())}:${twoDigits(value.getMinutes())}`,
    };
  }
  const match = String(value).match(/^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}:\d{2}))?/);
  return match ? { date: match[1], time: match[2] || "" } : { date: "", time: "" };
}

function timeToMinutes(value) {
  if (!/^\d{2}:\d{2}$/.test(value || "")) return null;
  const [hours, minutes] = value.split(":").map(Number);
  if (hours > 23 || minutes > 59) return null;
  return hours * 60 + minutes;
}

function minutesToTime(total) {
  const minutes = Math.max(0, Math.min(24 * 60, Math.round(total)));
  if (minutes === 24 * 60) return "24:00";
  return `${twoDigits(Math.floor(minutes / 60))}:${twoDigits(minutes % 60)}`;
}

function monthDay(date) {
  return `${date.getMonth() + 1}/${date.getDate()}`;
}

function weekRangeLabel(start, end) {
  if (start.getFullYear() !== end.getFullYear()) {
    return `${start.getFullYear()}年${start.getMonth() + 1}月${start.getDate()}日 — ${end.getFullYear()}年${end.getMonth() + 1}月${end.getDate()}日`;
  }
  return `${start.getMonth() + 1}月${start.getDate()}日 — ${end.getMonth() + 1}月${end.getDate()}日`;
}

function weekdayIndex(date) {
  return (date.getDay() + 6) % 7;
}

function primaryOwner(task) {
  return task.owners[0] || "__unassigned";
}

function taskSpan(task) {
  const start = task.scheduled || task.due || "";
  if (!start) return null;
  let end = task.due || start;
  if (end < start) end = start;
  return { start, end };
}

function shortDate(value) {
  return value ? value.slice(5).replace("-", "/") : "";
}

function taskWhenLabel(task, span) {
  const start = shortDate(span.start);
  const end = shortDate(span.end);
  const startTime = task.scheduled === span.start ? task.scheduledTime || "" : "";
  const endTime = task.due === span.end ? task.dueTime || "" : "";
  if (span.start === span.end) {
    if (startTime && endTime) return `${start} ${startTime}–${endTime}`;
    if (startTime) return `${start} ${startTime}`;
    if (endTime) return `${start} ${endTime}`;
    return start;
  }
  return `${start}${startTime ? " " + startTime : ""} → ${end}${endTime ? " " + endTime : ""}`;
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
      makeEl("p", "team-quick-hint", "只需要写标题、选负责人；开始日期默认今天、开始时间默认 09:00，可改。Enter 创建，Esc 取消。")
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
    const dateLabel = makeEl("label", "team-quick-label", "计划开始（日期 + 开始时间）");
    dateLabel.htmlFor = "team-quick-schedule-input";
    this.scheduleInput = makeEl("input", "team-quick-date");
    this.scheduleInput.id = "team-quick-schedule-input";
    this.scheduleInput.type = "date";
    this.scheduleInput.value = localDateString();
    this.scheduleTimeInput = makeEl("input", "team-quick-time");
    this.scheduleTimeInput.id = "team-quick-schedule-time-input";
    this.scheduleTimeInput.type = "time";
    this.scheduleTimeInput.setAttribute("aria-label", "开始时间（可选）");
    this.scheduleTimeInput.title = "开始时间（可选；留空为时间未定）";
    const defaultScheduledTime = taskNotes?.settings?.taskCreationDefaults?.defaultScheduledTime;
    if (defaultScheduledTime && defaultScheduledTime !== "none") {
      this.scheduleTimeInput.value = defaultScheduledTime;
    }
    const scheduleRow = makeEl("div", "team-quick-datetime");
    scheduleRow.append(this.scheduleInput, this.scheduleTimeInput);
    dateField.append(dateLabel, scheduleRow);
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
    more.appendChild(makeEl("summary", "", "更多选项：截止日期 / 结束时间 / 优先级"));
    const moreBody = makeEl("div", "team-quick-more-body");
    const dueField = makeEl("div", "team-quick-field");
    const dueLabel = makeEl("label", "team-quick-label", "截止日期 / 结束时间（可选）");
    dueLabel.htmlFor = "team-quick-due-input";
    this.dueInput = makeEl("input", "team-quick-date");
    this.dueInput.id = "team-quick-due-input";
    this.dueInput.type = "date";
    this.dueTimeInput = makeEl("input", "team-quick-time");
    this.dueTimeInput.id = "team-quick-due-time-input";
    this.dueTimeInput.type = "time";
    this.dueTimeInput.setAttribute("aria-label", "截止时间 / 结束时间（可选）");
    this.dueTimeInput.title = "结束时间（可选；留空则按预计时长或默认 60 分钟显示）";
    const dueRow = makeEl("div", "team-quick-datetime");
    dueRow.append(this.dueInput, this.dueTimeInput);
    dueField.append(dueLabel, dueRow);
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
    const scheduleDate = this.scheduleInput.value;
    const scheduleTime = this.scheduleTimeInput.value;
    const scheduled = scheduleDate
      ? scheduleTime
        ? `${scheduleDate}T${scheduleTime}`
        : scheduleDate
      : undefined;
    const dueDate = this.dueInput?.value || (this.dueTimeInput?.value ? scheduleDate : "");
    const dueTime = this.dueTimeInput?.value || "";
    const due = dueDate ? (dueTime ? `${dueDate}T${dueTime}` : dueDate) : undefined;
    const payload = {
      title,
      scheduled,
      priority: this.prioritySelect.value,
      customFrontmatter: { [ownerKey]: [this.owner] },
      creationContext: "team-hub-helper-quick-create",
    };
    if (due) payload.due = due;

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

class TeamWeekView extends ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
    const now = new Date();
    this.anchorDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let savedMode = null;
    try {
      savedMode = window.localStorage.getItem(CALENDAR_MODE_KEY);
    } catch {
      // The default week view remains usable if local storage is unavailable.
    }
    this.viewMode = ["day", "week", "month"].includes(savedMode) ? savedMode : "week";
    this._renderTimer = null;
  }

  getViewType() {
    return TEAM_WEEK_VIEW;
  }

  getDisplayText() {
    return "团队时间线";
  }

  getIcon() {
    return "chart-gantt";
  }

  async onOpen() {
    this.contentEl.addClass("team-week-view");

    const onTaskFile = (file) => {
      if (file?.path?.startsWith("tasks/") || file?.path === "tasks") this._scheduleRender();
    };
    for (const eventName of ["modify", "create", "delete", "rename"]) {
      this.registerEvent(this.app.vault.on(eventName, onTaskFile));
    }
    this.registerEvent(this.app.metadataCache.on("changed", onTaskFile));
    for (const eventName of ["tasknotes:refresh-views", "tasknotes:refresh"]) {
      this.registerEvent(this.app.workspace.on(eventName, () => this._scheduleRender()));
    }
    await this.render();
  }

  async onClose() {
    if (this._renderTimer !== null) clearTimeout(this._renderTimer);
    this.contentEl.empty();
  }

  _scheduleRender(delay = 180) {
    if (this._renderTimer !== null) clearTimeout(this._renderTimer);
    this._renderTimer = setTimeout(() => {
      this._renderTimer = null;
      this.render();
    }, delay);
  }

  _ownerProfiles(tasks) {
    const configured = this.app.plugins.plugins["carrot-home"]?.settings?.contentAccounts;
    const profiles = Array.isArray(configured) && configured.length
      ? configured.map((account, index) => ({
          id: String(account.id),
          name: String(account.name || account.id),
          color: OWNER_COLORS[index % OWNER_COLORS.length],
        }))
      : [
          { id: "tofu", name: "tofu", color: OWNER_COLORS[0] },
          { id: "qiuli", name: "qiuli", color: OWNER_COLORS[1] },
          { id: "Q", name: "Q", color: OWNER_COLORS[2] },
        ];
    const known = new Set(profiles.map((profile) => profile.id));
    for (const task of tasks) {
      for (const owner of task.owners) {
        if (known.has(owner)) continue;
        known.add(owner);
        profiles.push({
          id: owner,
          name: owner,
          color: OWNER_COLORS[profiles.length % OWNER_COLORS.length],
        });
      }
    }
    if (tasks.some((task) => task.owners.length === 0)) {
      profiles.push({ id: "__unassigned", name: "未分配", color: "#9ca3af" });
    }
    return profiles;
  }

  _readTasks() {
    const tasks = [];
    for (const file of this.app.vault.getMarkdownFiles()) {
      if (!file.path.startsWith("tasks/") || file.name === "README.md") continue;
      const frontmatter = this.app.metadataCache.getFileCache(file)?.frontmatter;
      if (!frontmatter || frontmatter.type === "paper") continue;
      const rawOwners = Array.isArray(frontmatter.content_accounts)
        ? frontmatter.content_accounts
        : frontmatter.content_accounts
          ? [frontmatter.content_accounts]
          : [];
      const owners = rawOwners.map((owner) => String(owner)).filter(Boolean);
      const status = String(frontmatter.status || "open");
      const scheduledParts = dateTimeParts(frontmatter.scheduled);
      const dueParts = dateTimeParts(frontmatter.due);
      const scheduled = scheduledParts.date;
      const due = dueParts.date;
      tasks.push({
        path: file.path,
        file,
        title: String(frontmatter.title || file.basename),
        status,
        statusLabel: STATUS_LABELS[status] || status,
        done: status === "done" || status === "completed" || status === "cancelled" || status === "archived",
        scheduled,
        scheduledTime: scheduledParts.time,
        due,
        dueTime: dueParts.time,
        priority: String(frontmatter.priority || "normal"),
        owners,
        date: scheduled || due || "",
      });
    }
    return tasks;
  }

  _openTask(task) {
    this.app.workspace.openLinkText(task.path, "", true);
  }

  _taskChip(task, ownerName, ownerColor) {
    const chip = makeEl("button", "team-week-task");
    chip.type = "button";
    if (ownerColor) chip.style.setProperty("--team-owner-color", ownerColor);
    if (task.done) chip.classList.add("is-done");
    if (task.status === "in-progress") chip.classList.add("is-progress");
    if (task.priority === "high") chip.classList.add("is-high");
    chip.append(makeEl("span", "team-week-task-title", task.title));
    const meta = [];
    if (task.status === "in-progress") meta.push("进行中");
    if (task.due && task.due !== task.date) meta.push(`截止 ${task.due.slice(5).replace("-", "/")}`);
    if (task.priority === "high") meta.push("高优先");
    if (meta.length) chip.append(makeEl("span", "team-week-task-meta", meta.join(" · ")));
    const ownerText = task.owners.length ? task.owners.join(" + ") : ownerName;
    const tooltip = `${task.title}\n${ownerText} · ${task.date || "未排期"} · ${task.statusLabel}`;
    chip.title = tooltip;
    chip.setAttribute("aria-label", tooltip);
    chip.addEventListener("click", (event) => {
      event.stopPropagation();
      this._openTask(task);
    });
    return chip;
  }

  _setViewMode(mode) {
    if (!["day", "week", "month"].includes(mode)) return;
    this.viewMode = mode;
    try {
      window.localStorage.setItem(CALENDAR_MODE_KEY, mode);
    } catch {
      // View switching still works for this session.
    }
    this.contentEl.scrollTop = 0;
    this.render();
  }

  _shiftPeriod(delta) {
    if (this.viewMode === "month") {
      this.anchorDate = new Date(this.anchorDate.getFullYear(), this.anchorDate.getMonth() + delta, 1);
    } else {
      this.anchorDate = addDays(this.anchorDate, delta * (this.viewMode === "week" ? 7 : 1));
    }
    this.render();
  }

  _goToday() {
    const now = new Date();
    this.anchorDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    this.render();
  }

  _isCurrentPeriod(today) {
    if (this.viewMode === "day") return localDateString(this.anchorDate) === localDateString(today);
    if (this.viewMode === "week") {
      return localDateString(startOfWeek(this.anchorDate)) === localDateString(startOfWeek(today));
    }
    return (
      this.anchorDate.getFullYear() === today.getFullYear() &&
      this.anchorDate.getMonth() === today.getMonth()
    );
  }

  _appendSummary(contentEl, stats) {
    const summary = makeEl("div", "team-week-summary");
    for (const stat of stats) {
      const item = makeEl("span", "team-week-stat" + (stat.warning ? " is-warning" : ""));
      item.append(makeEl("span", "team-week-stat-label", stat.label), makeEl("b", "", String(stat.count)));
      summary.appendChild(item);
    }
    contentEl.appendChild(summary);
  }

  _appendExtras(contentEl, overdue, unscheduled) {
    const extras = makeEl("div", "team-week-extras");
    const addExtraGroup = (label, items, tone) => {
      if (!items.length) return;
      const group = makeEl("div", "team-week-extra" + (tone ? " " + tone : ""));
      group.append(makeEl("span", "team-week-extra-label", `${label} ${items.length}`));
      for (const task of items) {
        const link = makeEl("button", "team-week-extra-task", task.title);
        link.type = "button";
        link.title = `${task.title}\n${task.due ? `截止 ${task.due}` : task.scheduled ? `计划 ${task.scheduled}` : "未排期"}`;
        link.addEventListener("click", () => this._openTask(task));
        group.appendChild(link);
      }
      extras.appendChild(group);
    };
    addExtraGroup("逾期待处理", overdue, "is-warning");
    addExtraGroup("未排期", unscheduled, "is-muted");
    if (extras.childElementCount) contentEl.appendChild(extras);
  }

  _renderDayTimeline(contentEl, allTasks, profiles, dayDate, todayText) {
    const dayText = localDateString(dayDate);
    const periodItems = allTasks
      .map((task) => ({ task, span: taskSpan(task) }))
      .filter(({ span }) => span && span.start <= dayText && span.end >= dayText);
    const periodTasks = periodItems.map(({ task }) => task);
    const active = allTasks.filter((task) => !task.done);
    const overdue = active.filter((task) => {
      const span = taskSpan(task);
      return span && span.end < dayText;
    });
    const unscheduled = active.filter((task) => !taskSpan(task));

    this._appendSummary(contentEl, [
      { label: dayText === todayText ? "今天" : "当天", count: periodTasks.length },
      { label: "待办", count: periodTasks.filter((task) => task.status === "open").length },
      { label: "进行中", count: periodTasks.filter((task) => task.status === "in-progress").length },
      { label: "已完成", count: periodTasks.filter((task) => task.done).length },
      ...(overdue.length ? [{ label: "此前逾期", count: overdue.length, warning: true }] : []),
      ...(unscheduled.length ? [{ label: "未排期", count: unscheduled.length, warning: true }] : []),
    ]);

    const profileById = new Map(profiles.map((profile) => [profile.id, profile]));
    const timedByOwner = new Map(profiles.map((profile) => [profile.id, []]));
    const untimed = [];
    for (const item of periodItems) {
      const { task, span } = item;
      let start = null;
      if (task.scheduled === dayText && task.scheduledTime) {
        start = timeToMinutes(task.scheduledTime);
      }
      let end = null;
      let explicitEnd = false;
      if (start !== null) {
        if (task.due === dayText && task.dueTime) {
          const dueMinutes = timeToMinutes(task.dueTime);
          if (dueMinutes !== null && dueMinutes > start) {
            end = dueMinutes;
            explicitEnd = true;
          }
        }
        if (end === null) {
          const estimate = Number(task.timeEstimate);
          const duration = Number.isFinite(estimate) && estimate > 0 && estimate <= 12 * 60 ? estimate : 60;
          end = Math.min(24 * 60, start + duration);
          if (end <= start) end = Math.min(24 * 60, start + 60);
        }
      }
      if (start !== null && end !== null) {
        timedByOwner.get(primaryOwner(task))?.push({ task, span, start, end, explicitEnd });
      } else {
        untimed.push(item);
      }
    }

    if (untimed.length) {
      const block = makeEl("section", "team-day-untimed");
      block.append(makeEl("div", "team-day-untimed-title", `时间未定 / 全天 · ${untimed.length} 项`));
      const list = makeEl("div", "team-day-untimed-list");
      for (const { task } of untimed.sort((a, b) => a.task.title.localeCompare(b.task.title))) {
        const ownerId = primaryOwner(task);
        const profile = profileById.get(ownerId) || profiles[0];
        const chip = makeEl("button", "team-day-untimed-chip");
        chip.type = "button";
        chip.style.setProperty("--team-owner-color", profile.color);
        chip.append(
          makeEl("span", "team-day-untimed-owner", profile.name),
          makeEl("span", "team-day-untimed-name", task.title)
        );
        chip.title = `${task.title}\n${profile.name} · ${task.statusLabel}\n未填开始时间，未进入小时轴`;
        chip.setAttribute("aria-label", chip.title);
        chip.addEventListener("click", () => this._openTask(task));
        list.appendChild(chip);
      }
      block.appendChild(list);
      contentEl.appendChild(block);
    }

    const timedTotal = Array.from(timedByOwner.values()).reduce((sum, items) => sum + items.length, 0);

    const wrap = makeEl("div", "team-gantt-wrap");
    const chart = makeEl("div", "team-gantt-chart mode-day-hourly");
    const axis = makeEl("div", "team-gantt-axis");
    axis.appendChild(makeEl("div", "team-gantt-label-head", "任务"));
    const headCells = makeEl("div", "team-gantt-daycells team-day-hour-head");
    headCells.style.gridTemplateColumns = "repeat(24, minmax(0, 1fr))";
    const now = new Date();
    const currentHour = now.getHours();
    for (let hour = 0; hour < 24; hour += 1) {
      const cell = makeEl("div", "team-gantt-daycell team-day-hour-cell");
      if (dayText === todayText && hour === currentHour) cell.classList.add("is-now");
      cell.appendChild(makeEl("span", "team-day-hour-label", `${twoDigits(hour)}:00`));
      headCells.appendChild(cell);
    }
    axis.appendChild(headCells);
    chart.appendChild(axis);

    for (const profile of profiles) {
      const ownerItems = periodItems.filter(({ task }) => primaryOwner(task) === profile.id);
      const timed = timedByOwner.get(profile.id) || [];
      const groupHeader = makeEl("div", "team-gantt-group-header");
      groupHeader.style.setProperty("--team-owner-color", profile.color);
      groupHeader.append(
        makeEl("span", "team-week-owner-dot"),
        makeEl("span", "team-gantt-owner-name", profile.name),
        makeEl("span", "team-gantt-group-count", `${ownerItems.length} 项`)
      );
      chart.appendChild(groupHeader);

      if (!timed.length) {
        chart.appendChild(makeEl("div", "team-gantt-empty-row", "没有带时间的任务"));
        continue;
      }

      timed.sort((a, b) => a.start - b.start || a.task.title.localeCompare(b.task.title));
      for (const entry of timed) {
        const { task, start, end, explicitEnd } = entry;
        const timeLabel = `${minutesToTime(start)}–${minutesToTime(end)}`;
        const row = makeEl("div", "team-gantt-row team-day-hour-row");
        row.style.setProperty("--team-owner-color", profile.color);
        if (task.done) row.classList.add("is-done");

        const metaParts = [task.statusLabel, timeLabel];
        if (task.priority === "high") metaParts.push("高优先");
        const label = makeEl("button", "team-gantt-task-label");
        label.type = "button";
        label.title = `${task.title}\n${profile.name} · ${task.statusLabel}\n${timeLabel}${explicitEnd ? "" : "\n未填结束时间，按预计时长或默认 60 分钟显示"}`;
        label.setAttribute("aria-label", label.title);
        label.append(
          makeEl("span", "team-gantt-task-name", task.title),
          makeEl("span", "team-gantt-task-meta", metaParts.join(" · "))
        );
        label.addEventListener("click", () => this._openTask(task));

        const track = makeEl("div", "team-gantt-track team-gantt-hour-track");
        const background = makeEl("div", "team-gantt-track-bg team-gantt-hour-bg");
        background.style.gridTemplateColumns = "repeat(24, minmax(0, 1fr))";
        for (let hour = 0; hour < 24; hour += 1) {
          const cell = makeEl("span", "team-gantt-bg-cell team-day-hour-bg-cell");
          if (dayText === todayText && hour === currentHour) cell.classList.add("is-now");
          background.appendChild(cell);
        }
        track.appendChild(background);

        const bar = makeEl("button", "team-gantt-bar team-gantt-hour-bar");
        bar.type = "button";
        bar.style.setProperty("--team-owner-color", profile.color);
        bar.style.left = `${(start / 1440) * 100}%`;
        bar.style.width = `${Math.max(0.5, ((end - start) / 1440) * 100)}%`;
        if (task.done) bar.classList.add("is-done");
        if (task.status === "in-progress") bar.classList.add("is-progress");
        if (task.priority === "high") bar.classList.add("is-high");
        if (!explicitEnd) bar.classList.add("is-provisional");
        bar.title = label.title;
        bar.setAttribute("aria-label", `${task.title}\n${profile.name} · ${task.statusLabel}\n${timeLabel}`);
        bar.addEventListener("click", () => this._openTask(task));
        track.appendChild(bar);
        row.append(label, track);
        chart.appendChild(row);
      }
    }

    wrap.appendChild(chart);
    contentEl.appendChild(wrap);
    if (timedTotal === 0) {
      contentEl.appendChild(
        makeEl("div", "team-week-empty", "还没有填具体开始时间的任务。新建或编辑任务时补上开始时间，就会按小时显示在这里。")
      );
    }
    this._appendExtras(contentEl, overdue, unscheduled);
  }

  _renderTimeline(contentEl, allTasks, profiles, start, end, todayText, mode) {
    if (mode === "day") {
      this._renderDayTimeline(contentEl, allTasks, profiles, start, todayText);
      return;
    }
    const days = [];
    for (let cursor = new Date(start.getFullYear(), start.getMonth(), start.getDate()); cursor <= end; cursor = addDays(cursor, 1)) {
      days.push(cursor);
    }
    const dayTexts = days.map((day) => localDateString(day));
    const startText = dayTexts[0];
    const endText = dayTexts[dayTexts.length - 1];
    const periodItems = allTasks
      .map((task) => ({ task, span: taskSpan(task) }))
      .filter(({ span }) => span && span.start <= endText && span.end >= startText)
      .sort((a, b) => a.span.start.localeCompare(b.span.start) || a.task.title.localeCompare(b.task.title));
    const periodTasks = periodItems.map(({ task }) => task);
    const active = allTasks.filter((task) => !task.done);
    const overdue = active.filter((task) => {
      const span = taskSpan(task);
      return span && span.end < startText;
    });
    const unscheduled = active.filter((task) => !task.scheduled && !task.due);

    this._appendSummary(contentEl, [
      { label: mode === "day" ? (dayTexts[0] === todayText ? "今天" : "当天") : mode === "month" ? "当月" : "本周", count: periodTasks.length },
      { label: "待办", count: periodTasks.filter((task) => task.status === "open").length },
      { label: "进行中", count: periodTasks.filter((task) => task.status === "in-progress").length },
      { label: "已完成", count: periodTasks.filter((task) => task.done).length },
      ...(overdue.length ? [{ label: "此前逾期", count: overdue.length, warning: true }] : []),
      ...(unscheduled.length ? [{ label: "未排期", count: unscheduled.length, warning: true }] : []),
    ]);

    const wrap = makeEl("div", "team-gantt-wrap");
    const chart = makeEl("div", "team-gantt-chart mode-" + mode);
    const axis = makeEl("div", "team-gantt-axis");
    axis.appendChild(makeEl("div", "team-gantt-label-head", "任务"));
    const headCells = makeEl("div", "team-gantt-daycells");
    headCells.style.gridTemplateColumns = `repeat(${days.length}, minmax(0, 1fr))`;

    for (let index = 0; index < days.length; index += 1) {
      const day = days[index];
      const text = dayTexts[index];
      const weekday = weekdayIndex(day);
      const cell = makeEl("div", "team-gantt-daycell");
      if (text === todayText) cell.classList.add("is-today");
      if (weekday >= 5) cell.classList.add("is-weekend");
      if (mode === "month") {
        cell.append(
          makeEl("span", "team-gantt-dow", WEEKDAY_NAMES[weekday].slice(-1)),
          makeEl("span", "team-gantt-date", String(day.getDate()))
        );
      } else if (mode === "day") {
        cell.append(
          makeEl("span", "team-gantt-dow", WEEKDAY_NAMES[weekday]),
          makeEl("span", "team-gantt-date", monthDay(day))
        );
      } else {
        cell.append(
          makeEl("span", "team-gantt-dow", WEEKDAY_NAMES[weekday]),
          makeEl("span", "team-gantt-date", monthDay(day))
        );
      }
      if (text === todayText && mode !== "month") {
        cell.appendChild(makeEl("span", "team-gantt-today-tag", "今天"));
      }
      headCells.appendChild(cell);
    }
    axis.appendChild(headCells);
    chart.appendChild(axis);

    for (const profile of profiles) {
      const items = periodItems
        .filter(({ task }) => primaryOwner(task) === profile.id)
        .sort((a, b) => a.span.start.localeCompare(b.span.start) || a.task.title.localeCompare(b.task.title));
      const groupHeader = makeEl("div", "team-gantt-group-header");
      groupHeader.style.setProperty("--team-owner-color", profile.color);
      groupHeader.append(
        makeEl("span", "team-week-owner-dot"),
        makeEl("span", "team-gantt-owner-name", profile.name),
        makeEl("span", "team-gantt-group-count", `${items.length} 项`)
      );
      chart.appendChild(groupHeader);

      if (!items.length) {
        chart.appendChild(makeEl("div", "team-gantt-empty-row", "这个时段没有安排"));
        continue;
      }

      for (const { task, span } of items) {
        let first = dayTexts.findIndex((text) => text >= span.start);
        if (first < 0) first = 0;
        let last = -1;
        for (let index = dayTexts.length - 1; index >= 0; index -= 1) {
          if (dayTexts[index] <= span.end) {
            last = index;
            break;
          }
        }
        if (last < 0 || first > last) continue;

        const row = makeEl("div", "team-gantt-row");
        row.style.setProperty("--team-owner-color", profile.color);
        if (task.done) row.classList.add("is-done");

        const rangeText = taskWhenLabel(task, span);
        const metaParts = [task.statusLabel];
        metaParts.push(rangeText);
        if (task.priority === "high") metaParts.push("高优先");
        const label = makeEl("button", "team-gantt-task-label");
        label.type = "button";
        label.title = `${task.title}\n${profile.name} · ${task.statusLabel}\n${rangeText}`;
        label.setAttribute("aria-label", label.title);
        label.append(
          makeEl("span", "team-gantt-task-name", task.title),
          makeEl("span", "team-gantt-task-meta", metaParts.join(" · "))
        );
        label.addEventListener("click", () => this._openTask(task));

        const track = makeEl("div", "team-gantt-track");
        track.style.gridTemplateColumns = `repeat(${days.length}, minmax(0, 1fr))`;
        const background = makeEl("div", "team-gantt-track-bg");
        background.style.gridTemplateColumns = `repeat(${days.length}, minmax(0, 1fr))`;
        for (let index = 0; index < days.length; index += 1) {
          const cell = makeEl("span", "team-gantt-bg-cell");
          if (dayTexts[index] === todayText) cell.classList.add("is-today");
          if (weekdayIndex(days[index]) >= 5) cell.classList.add("is-weekend");
          background.appendChild(cell);
        }
        track.appendChild(background);

        const bar = makeEl("button", "team-gantt-bar");
        bar.type = "button";
        bar.style.setProperty("--team-owner-color", profile.color);
        bar.style.gridColumn = `${first + 1} / span ${last - first + 1}`;
        if (task.done) bar.classList.add("is-done");
        if (task.status === "in-progress") bar.classList.add("is-progress");
        if (task.priority === "high") bar.classList.add("is-high");
        if (span.start < startText) bar.classList.add("is-clipped-left");
        if (span.end > endText) bar.classList.add("is-clipped-right");
        bar.title = `${task.title}\n${profile.name} · ${task.statusLabel}\n${rangeText}`;
        bar.setAttribute("aria-label", bar.title);
        bar.addEventListener("click", () => this._openTask(task));
        track.appendChild(bar);
        row.append(label, track);
        chart.appendChild(row);
      }
    }

    wrap.appendChild(chart);
    contentEl.appendChild(wrap);

    if (periodTasks.length === 0) {
      contentEl.appendChild(makeEl("div", "team-week-empty", "这个时段还没有排期任务。"));
    }
    this._appendExtras(contentEl, overdue, unscheduled);
  }

  async render() {
    const contentEl = this.contentEl;
    const previousScroll = contentEl.scrollTop;
    contentEl.empty();
    contentEl.scrollTop = 0;
    contentEl.addClass("team-week-view");

    const allTasks = this._readTasks();
    const profiles = this._ownerProfiles(allTasks);
    const today = new Date();
    const todayText = localDateString(today);
    const mode = this.viewMode;

    let periodLabel;
    let subtitle;
    let previousLabel;
    let nextLabel;
    if (mode === "day") {
      periodLabel = `${this.anchorDate.getFullYear()}年${this.anchorDate.getMonth() + 1}月${this.anchorDate.getDate()}日 · ${WEEKDAY_NAMES[weekdayIndex(this.anchorDate)]}`;
      subtitle = "按负责人分组的当天小时轴（00:00–24:00）；填了开始时间的任务按实际时段显示，未填时间的列在下方。";
      previousLabel = "前一天";
      nextLabel = "后一天";
    } else if (mode === "month") {
      periodLabel = `${this.anchorDate.getFullYear()}年${this.anchorDate.getMonth() + 1}月`;
      subtitle = "按负责人分组的月时间线；色条从计划开始日画到截止日，点任务或色条打开。";
      previousLabel = "上一月";
      nextLabel = "下一月";
    } else {
      periodLabel = weekRangeLabel(startOfWeek(this.anchorDate), addDays(startOfWeek(this.anchorDate), 6));
      subtitle = "按负责人分组的周时间线；色条从计划开始日画到截止日（无截止则只标当天），时间显示在任务左侧。";
      previousLabel = "上一周";
      nextLabel = "下一周";
    }

    const header = makeEl("header", "team-week-header");
    const titleBlock = makeEl("div", "team-week-title-block");
    titleBlock.append(
      makeEl("div", "team-week-kicker", "毕业设计 · 团队分工"),
      makeEl("div", "team-week-subtitle", subtitle)
    );
    header.appendChild(titleBlock);

    const controls = makeEl("div", "team-week-controls");
    const modes = makeEl("div", "team-week-modes");
    modes.setAttribute("role", "group");
    modes.setAttribute("aria-label", "日历视图");
    for (const [value, text] of [["day", "日"], ["week", "周"], ["month", "月"]]) {
      const button = makeEl("button", "team-view-mode", text);
      button.type = "button";
      button.classList.toggle("is-active", value === mode);
      button.setAttribute("aria-pressed", String(value === mode));
      button.title = `${text}视图`;
      button.setAttribute("aria-label", `${text}视图`);
      button.addEventListener("click", () => this._setViewMode(value));
      modes.appendChild(button);
    }

    const previous = makeEl("button", "team-week-nav", "‹");
    previous.type = "button";
    previous.setAttribute("aria-label", previousLabel);
    previous.title = previousLabel;
    previous.addEventListener("click", () => this._shiftPeriod(-1));
    const next = makeEl("button", "team-week-nav", "›");
    next.type = "button";
    next.setAttribute("aria-label", nextLabel);
    next.title = nextLabel;
    next.addEventListener("click", () => this._shiftPeriod(1));
    const todayButton = makeEl("button", "team-week-today", "回到今天");
    todayButton.type = "button";
    todayButton.disabled = this._isCurrentPeriod(today);
    todayButton.addEventListener("click", () => this._goToday());
    const range = makeEl("span", "team-week-range", periodLabel);
    const addButton = makeEl("button", "team-week-add", "＋ 新任务");
    addButton.type = "button";
    addButton.addEventListener("click", () => this.plugin.openQuickTask());
    controls.append(modes, previous, range, next, todayButton, addButton);
    header.appendChild(controls);
    contentEl.appendChild(header);

    let rangeStart;
    let rangeEnd;
    if (mode === "day") {
      rangeStart = this.anchorDate;
      rangeEnd = this.anchorDate;
    } else if (mode === "month") {
      rangeStart = new Date(this.anchorDate.getFullYear(), this.anchorDate.getMonth(), 1);
      rangeEnd = new Date(this.anchorDate.getFullYear(), this.anchorDate.getMonth() + 1, 0);
    } else {
      rangeStart = startOfWeek(this.anchorDate);
      rangeEnd = addDays(rangeStart, 6);
    }
    this._renderTimeline(contentEl, allTasks, profiles, rangeStart, rangeEnd, todayText, mode);

    contentEl.scrollTop = previousScroll;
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
    this.registerView(TEAM_WEEK_VIEW, (leaf) => new TeamWeekView(leaf, this));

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
    document.querySelectorAll(".team-git-actions").forEach((element) => element.remove());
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
      const header = root.querySelector(".hearth-inner > .hearth-header");
      if (header) this._syncActions(header);
    }
  }

  _syncActions(header) {
    let bar = header.parentElement.querySelector(":scope > .team-git-actions");
    if (!bar) {
      bar = document.createElement("div");
      bar.className = "team-git-actions";
      bar.setAttribute("role", "group");
      bar.setAttribute("aria-label", "当前分支 Git 同步");
      for (const [id, label] of [
        ["pull", "手动拉取"],
        ["push", "提交并推送"],
        ["pause-automatic-routines", "自动同步"],
      ]) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = label;
        button.onclick = () => {
          if (!this.app.commands.executeCommandById("obsidian-git:" + id)) {
            new Notice("Git 命令不可用，请检查 Obsidian Git 插件");
          }
          this.localizeAll();
          window.setTimeout(() => this.localizeAll(), 300);
          this.scheduleRefresh(250);
        };
        bar.appendChild(button);
      }
      header.before(bar);
    }
    const git = this.app.plugins.plugins["obsidian-git"];
    const busy = !git?.gitReady || !!git.state?.operation;
    for (const button of bar.children) {
      if (button.disabled !== busy) button.disabled = busy;
    }
    const toggle = bar.lastElementChild;
    const paused = git?.localStorage?.getPausedAutomatics?.();
    const label = !git?.gitReady ? "Git 未就绪" : paused ? "自动同步 · 已暂停" : "自动同步 · 已开启";
    if (toggle.textContent !== label) {
      toggle.textContent = label;
      toggle.setAttribute("aria-pressed", String(!!git?.gitReady && !paused));
      toggle.title = !git?.gitReady
        ? "等待 Git 加载"
        : (paused ? "恢复" : "暂停") + "自动拉取和提交并推送";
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
