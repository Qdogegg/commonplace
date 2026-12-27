"use strict";

const { Plugin, Notice } = require("obsidian");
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
    this.app.workspace.onLayoutReady(() => {
      this.localizeAll();
      this.refresh();
    });
  }

  onunload() {
    if (this._observer) this._observer.disconnect();
    if (this._refreshTimer !== null) clearTimeout(this._refreshTimer);
    document.querySelectorAll(".team-git-actions").forEach(el => el.remove());
    if (this.statusEl) this.statusEl.remove();
    document.body.classList.remove("team-hub-ui-ready");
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
        const button = bar.createEl("button", { text: label });
        button.type = "button";
        button.onclick = () => {
          if (!this.app.commands.executeCommandById("obsidian-git:" + id)) {
            new Notice("Git 命令不可用，请检查 Obsidian Git 插件");
          }
          this.localizeAll();
          this.scheduleRefresh(250);
        };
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
      toggle.title = !git?.gitReady ? "等待 Git 加载" :
        (paused ? "恢复" : "暂停") + "自动拉取和提交并推送";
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
