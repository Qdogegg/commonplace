const {Plugin, ItemView, Modal, Notice, setIcon} = require('obsidian')
const {execFile} = require('child_process')
const {promisify} = require('util')
const path = require('path')
const execute = promisify(execFile)
const VIEW = 'thesis-home'

function button(parent, label, action, icon) {
  const el = parent.createEl('button')
  if (icon) setIcon(el.createSpan(), icon)
  el.createSpan({text: label})
  el.onclick = action
  return el
}

class Backup extends Modal {
  constructor(plugin, push) {
    super(plugin.app)
    this.push = push
    this.plugin = plugin
  }

  async onOpen() {
    const root = this.contentEl
    this.setTitle(this.push ? '立即备份' : '手动提交 · 仅本地')
    const info = root.createEl('p', {text:'正在检查 Git…'})
    const git = this.plugin.git.bind(this.plugin)
    try {
      const branch = (await git('symbolic-ref','--short','HEAD')).trim()
      const remote = (await git('remote','get-url','--push','origin')).trim()
      if (!/^(https:\/\/github\.com\/|git@github\.com:)Qdogegg\/commonplace(\.git)?$/i.test(remote))
        throw Error('请检查 origin 地址，当前目标与团队仓库不符。')
      info.setText('公开仓库 Qdogegg/commonplace  →  ' + branch)
      const status = () => git('status','--porcelain=v1','-z','--no-renames','-uall')
      const before = await status()
      const rows = before.split('\0').filter(Boolean)
      const list = root.createDiv({cls:'thesis-files'})
      const selected = new Set()
      for (const row of rows) {
        const file = row.slice(3)
        const line = list.createEl('label')
        const check = line.createEl('input',{type:'checkbox'})
        check.checked = !row.startsWith('??') || file.startsWith('.obsidian/plugins/thesis-home/')
        check.disabled = row[0] !== ' ' && row[0] !== '?'
        check.onchange = () => check.checked ? selected.add(file) : selected.delete(file)
        check.onchange()
        line.createSpan({text:row})
      }
      if (!rows.length) list.setText(this.push ? '没有文件变更，可推送已有提交。' : '没有文件变更')
      const message = root.createEl('input',{type:'text',cls:'thesis-message',attr:{'aria-label':'提交说明'}})
      message.value = '备份研究笔记 · ' + new Date().toLocaleString('zh-CN',{hour12:false})
      message.select()
      const result = root.createEl('p')
      const submit = button(root,this.push ? '提交并推送' : '提交到本地', async () => {
        if (this.plugin.busy) return
        if (!this.push && !selected.size) return result.setText('请选择文件')
        if (selected.size && !message.value.trim()) return result.setText('请填写提交说明')
        this.plugin.busy = true
        submit.disabled = true
        result.setText('正在备份…')
        let committed = false
        try {
          if ((await git('symbolic-ref','--short','HEAD')).trim() !== branch ||
              (await git('remote','get-url','--push','origin')).trim() !== remote ||
              await status() !== before) throw Error('文件或目标有变化，请重新打开备份窗口。')
          if (selected.size) {
            await git('--literal-pathspecs','add','-A','--',...selected)
            await git('commit','-m',message.value.trim())
            committed = true
          }
          if (!this.push) {
            new Notice('已提交到本地 · ' + branch)
            this.close()
            return
          }
          await git('push','-u','origin','HEAD:refs/heads/' + branch)
          new Notice('已推送到 ' + branch + ' · ' + (await git('rev-parse','--short','HEAD')).trim())
          this.close()
        } catch (error) {
          result.setText((committed ? '已本地提交，重新打开可重试推送。' : '备份未完成。') + (error.stderr || error.message).slice(-500))
          new Notice('备份未完成，请查看 Git 提示')
          submit.disabled = false
        } finally {
          this.plugin.busy = false
        }
      },'cloud-upload')
      submit.addClass('mod-cta')
    } catch (error) {
      info.setText(error.stderr || error.message)
    }
  }
}

class Home extends ItemView {
  constructor(leaf, plugin) {
    super(leaf)
    this.plugin = plugin
  }
  getViewType() { return VIEW }
  getDisplayText() { return '团队主页' }
  getIcon() { return 'house' }
  async onOpen() {
    this.contentEl.addClass('thesis-page')
    this.draw()
    this.registerEvent(this.app.workspace.on('active-leaf-change', leaf => {
      if (leaf === this.leaf) this.draw()
    }))
  }
  draw() {
    this.contentEl.empty()
    const page = this.contentEl.createDiv({cls:'thesis-wrap'})
    const hero = page.createDiv({cls:'thesis-hero'})
    hero.createEl('h1',{text:'毕业设计 · 团队工作台'})
    button(hero,'立即备份',()=>this.plugin.backup(),'cloud-upload')
    const controls = page.createDiv({cls:'thesis-controls'})
    button(controls,'手动拉取',()=>this.plugin.sync('pull'),'download')
    button(controls,'手动提交',()=>this.plugin.backup(false),'git-commit-horizontal')
    for (const [mode,label,minutes] of [['pull','自动拉取',10],['commit','自动提交并推送',15]]) {
      const toggle = button(controls,label,()=>{
        this.plugin.toggle(mode,minutes)
        refresh()
      })
      const refresh = () => {
        const enabled = this.plugin.enabled(mode)
        toggle.setText(label + (enabled ? ' · 每' + minutes + '分钟' : ' · 关'))
        toggle.setAttribute('aria-pressed',String(enabled))
        toggle.toggleClass('mod-cta',enabled)
      }
      refresh()
    }
    page.createEl('small',{text:'自动提交已跟踪文件的修改，并将当前分支的待推送提交发布到公开仓库。新文件请手动勾选。'})
    const open = file => this.app.workspace.openLinkText(file,'',true)
    const files = this.app.vault.getMarkdownFiles()
    const papers = files.filter(f=>/^literature\/[^/]+\//.test(f.path))
    const tasks = files.filter(f=>f.path.startsWith('tasks/') && f.basename !== 'README')
    const grid = page.createDiv({cls:'thesis-grid'})
    for (const [name,file,icon,detail] of [
      ['项目总览','projects/thesis/README.md','telescope','研究问题、判断与决策'],
      ['文献库','literature/README.md','library',papers.length+' 篇论文卡片'],
      ['任务中心','tasks/README.md','list-checks',tasks.length+' 项任务 · 使用说明'],
      ['团队手册','docs/team-guide.md','book-open','协作流程与分工'],
      ['公共区','shared/README.md','folders','共享资料与项目入口'],
      ['Agent 手册','docs/agent-setup.md','terminal','安装与配置']
    ]) {
      const card = button(grid,name,()=>open(file),icon)
      card.createEl('small',{text:detail})
    }
    page.createEl('h3',{text:'成员工作区'})
    const members = page.createDiv({cls:'thesis-members'})
    for (const name of ['tofu','qiuli','Q'])
      button(members,name,()=>open('people/'+name.toLowerCase()+'/README.md'),'user-round')
    const section = (title,notes) => {
      page.createEl('h3',{text:title})
      for(const note of notes) {
        const title = this.app.metadataCache.getFileCache(note)?.frontmatter?.title || note.basename
        const row = button(page,String(title),()=>open(note.path),'file-text')
        row.addClass('thesis-row')
        row.createEl('small',{text:note.parent.path})
      }
    }
    if (tasks.length) section('团队任务',tasks)
    section('最近更新',files.filter(f=>/^(people|literature|projects|ideas|meetings|shared)\//.test(f.path) &&
      !['README','AGENTS'].includes(f.basename)).sort((a,b)=>b.stat.mtime-a.stat.mtime).slice(0,5))
  }
}

module.exports = class Team extends Plugin {
  async git(...args) {
    const env = {...process.env,GIT_TERMINAL_PROMPT:'0'}
    env.PATH = [env.PATH,'/opt/homebrew/bin','/usr/local/bin'].join(path.delimiter)
    const {stdout} = await execute('git',args,{cwd:this.app.vault.adapter.getBasePath(),env,timeout:120000,maxBuffer:4194304})
    return stdout
  }
  enabled(mode) {
    return this.app.loadLocalStorage('thesis-home-' + mode) !== 'off'
  }
  toggle(mode, minutes) {
    const enable = !this.enabled(mode)
    this.app.saveLocalStorage('thesis-home-' + mode,enable ? 'on' : 'off')
    this.schedule(mode,minutes)
  }
  schedule(mode,minutes) {
    window.clearInterval(this.timers[mode])
    if (this.enabled(mode)) {
      this.timers[mode] = window.setInterval(()=>this.sync(mode,true),minutes*60000)
    }
  }
  async sync(mode, automatic=false) {
    if (this.busy || this.dialog) {
      if (!automatic) new Notice('请先完成当前 Git 操作')
      return
    }
    this.busy = true
    try {
      const branch = (await this.git('symbolic-ref','--short','HEAD')).trim()
      const status = await this.git('status','--porcelain','-uno')
      if (mode === 'pull') {
        if (status) {
          if (!automatic) new Notice('请先提交本地改动，再拉取')
          return
        }
        const before = await this.git('rev-parse','HEAD')
        await this.git('pull','--ff-only','--no-rebase','--no-autostash')
        const changed = before !== await this.git('rev-parse','HEAD')
        if (changed || !automatic) new Notice(branch + (changed ? ' 已拉取更新' : ' 已是最新版本'))
      } else {
        const key = 'thesis-home-pending-' + branch
        const pending = this.app.loadLocalStorage(key)
        if (!status && !pending) return
        const remote = (await this.git('remote','get-url','--push','--all','origin')).trim()
        if (!/^(https:\/\/github\.com\/|git@github\.com:)Qdogegg\/commonplace(\.git)?$/i.test(remote))
          throw Error('请检查团队仓库 origin 地址')
        if (pending) {
          if (!await this.pushAuto(branch,key,pending)) return
          if (!status) return
        }
        if (status.split('\n').some(line=>line && !line.startsWith(' M '))) {
          new Notice('有暂存、删除或冲突文件，请手动提交')
          return
        }
        await this.git('commit','-a','-m','自动提交 · ' + new Date().toLocaleString('zh-CN',{hour12:false}))
        const commit = (await this.git('rev-parse','HEAD')).trim()
        this.app.saveLocalStorage(key,commit)
        await this.pushAuto(branch,key,commit)
      }
    } catch (error) {
      new Notice((mode === 'pull' ? '拉取失败，检查上游分支与网络。' : '自动提交失败。') + (error.stderr || error.message).slice(-260),9000)
    } finally {
      this.busy = false
    }
  }
  async pushAuto(branch,key,commit) {
    try {
      await this.git('merge-base','--is-ancestor',commit,'refs/heads/' + branch)
      const upstream = 'refs/remotes/origin/' + branch
      const refs = await this.git('for-each-ref','--format=%(refname)','--contains',commit,upstream)
      if (!refs.split('\n').includes(upstream)) {
        await this.git('push','origin',commit + ':refs/heads/' + branch)
      }
      this.app.saveLocalStorage(key,null)
      new Notice(branch + ' 已同步至远端 · ' + commit.slice(0,7))
      return true
    } catch (error) {
      new Notice(branch + ' 已本地提交，推送未完成，下次自动重试。' + (error.stderr || error.message).slice(-200),9000)
      return false
    }
  }
  backup(push=true) {
    if (this.busy) return new Notice('正在备份中')
    if (this.dialog) return
    this.dialog = new Backup(this,push)
    this.dialog.onClose = () => { this.dialog = null }
    this.dialog.open()
  }
  async home() {
    const workspace = this.app.workspace
    let leaf = workspace.getLeavesOfType(VIEW)[0]
    if (!leaf) {
      leaf = workspace.getLeaf('tab')
      await leaf.setViewState({type:VIEW,active:true})
    }
    await workspace.revealLeaf(leaf)
  }
  onload() {
    this.timers = {}
    this.schedule('pull',10)
    this.schedule('commit',15)
    this.register(()=>Object.values(this.timers).forEach(id=>window.clearInterval(id)))
    this.registerView(VIEW,leaf=>new Home(leaf,this))
    for (const [id,icon,name,callback] of [
      ['home','house','团队主页',()=>this.home()],
      ['backup','cloud-upload','立即备份',()=>this.backup()]
    ]) {
      this.addRibbonIcon(icon,name,callback)
      this.addCommand({id,name,callback})
    }
    this.app.workspace.onLayoutReady(()=>this.home())
  }
}
