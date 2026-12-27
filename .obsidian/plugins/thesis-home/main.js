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
  constructor(plugin) {
    super(plugin.app)
    this.plugin = plugin
  }

  async onOpen() {
    const root = this.contentEl
    this.setTitle('立即备份')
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
      if (!rows.length) list.setText('没有文件变更，可推送已有提交。')
      const message = root.createEl('input',{type:'text',cls:'thesis-message',attr:{'aria-label':'提交说明'}})
      message.value = '备份研究笔记 · ' + new Date().toLocaleString('zh-CN',{hour12:false})
      message.select()
      const result = root.createEl('p')
      const submit = button(root,'提交并推送', async () => {
        if (this.plugin.busy) return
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
  backup() {
    if (this.busy) return new Notice('正在备份中')
    new Backup(this).open()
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
