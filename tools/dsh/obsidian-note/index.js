/**
 * Host half of the Obsidian note-card bundle.
 *
 * Any session can use the card. The client sends the path together with its
 * session id; the host resolves the path against that session's working
 * directory, verifies it stays inside the workspace or an Obsidian vault, and
 * opens it through Obsidian's official URI.
 *
 * Routes:
 *   GET  /obsidian-note/preview?path=<path>&sessionId=<id>&cwd=<workspace>
 *   POST /obsidian-note/open         {"path":"<path>","sessionId":"<id>","cwd":"<workspace>"}
 *
 * `cwd` is only a fallback for a session that is no longer live (for example
 * when an old chat message is reopened). A live session's directory comes from
 * DSH's own workingDirectory service.
 */
import { existsSync } from 'node:fs'
import { readFile, realpath, stat } from 'node:fs/promises'
import { spawn } from 'node:child_process'
import { basename, dirname, isAbsolute, join, relative, resolve } from 'node:path'
import { homedir } from 'node:os'

export const name = 'obsidian-note'
export const inject = ['webServer']

const MAX_BODY_BYTES = 64 * 1024
const MAX_NOTE_BYTES = 1024 * 1024

const NOTE_INSTRUCTION = [
  '## Obsidian note cards',
  'The obsidian-note plugin is available in this workspace. When you create or edit Markdown notes in this Obsidian vault, end the final answer with an `obsidian` code block containing the main note path relative to the current working directory, including `.md`:',
  '```obsidian',
  '<relative path>.md',
  '```',
  'It renders as a preview card that opens in Obsidian. For 2-5 changed notes, use one card per note; for more, use the main note plus a path list. Do not use `obsidian://` or `file:///` links in chat. The path must stay inside the current workspace or an Obsidian vault.',
].join('\n')

function sendJson(res, status, payload) {
  res.statusCode = status
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.setHeader('cache-control', 'no-store')
  res.setHeader('x-content-type-options', 'nosniff')
  res.end(JSON.stringify(payload))
}

function sendMethodNotAllowed(res, allow) {
  res.statusCode = 405
  res.setHeader('allow', allow)
  res.end()
}

async function readBoundedBody(req) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.byteLength
    if (size > MAX_BODY_BYTES) {
      req.resume()
      return null
    }
    chunks.push(chunk)
  }
  return Buffer.concat(chunks, size).toString('utf8')
}

function getService(ctx, key) {
  try {
    return ctx.get(key)
  } catch {
    return undefined
  }
}

function normalizeInput(value) {
  return String(value ?? '').trim()
}

function isInside(root, target) {
  const rel = relative(root, target)
  return rel !== '' && !rel.startsWith('..') && !isAbsolute(rel)
}

function rootContains(root, target) {
  const rel = relative(root, target)
  return rel === '' || (!rel.startsWith('..') && !isAbsolute(rel))
}

function parseTags(frontmatter) {
  const tags = []
  let inTags = false
  for (const line of frontmatter.split(/\r?\n/)) {
    const key = /^([A-Za-z0-9_-]+)\s*:\s*(.*)$/.exec(line)
    if (key !== null) {
      inTags = key[1].toLowerCase() === 'tags'
      if (inTags) {
        const inline = key[2].trim()
        if (inline.startsWith('[') && inline.endsWith(']')) {
          for (const part of inline.slice(1, -1).split(',')) {
            const tag = part.trim().replace(/^['"]|['"]$/g, '')
            if (tag !== '') tags.push(tag)
          }
        }
      }
      continue
    }
    if (inTags) {
      const item = /^\s*-\s+(.+?)\s*$/.exec(line)
      if (item !== null) {
        const tag = item[1].replace(/^['"]|['"]$/g, '')
        if (tag !== '') tags.push(tag)
      } else if (/^\S/.test(line)) {
        inTags = false
      }
    }
  }
  return [...new Set(tags)]
}

function stripMarkdown(value) {
  return value
    .replace(/!\[\[[^\]]*\]\]/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, target, label) => label ?? target)
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^>\s?/gm, '')
    .replace(/\s+#+\s*$/g, '')
    .trim()
}

function makePreview(realPath, relPath, fileStat, raw, vaultName) {
  const text = raw.replace(/^\uFEFF/, '')
  const frontmatterMatch = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text)
  const frontmatter = frontmatterMatch === null ? '' : frontmatterMatch[1]
  const body = frontmatterMatch === null ? text : text.slice(frontmatterMatch[0].length)
  const heading = /^#\s+(.+)$/m.exec(body)
  const title = heading === null
    ? basename(realPath).replace(/\.md$/i, '')
    : stripMarkdown(heading[1])
  const headings = []
  for (const line of body.split(/\r?\n/)) {
    const match = /^(#{1,3})\s+(.+)$/.exec(line)
    if (match !== null) headings.push(stripMarkdown(match[2]))
  }
  if (headings[0] === title) headings.shift()
  const bodyForExcerpt = /^#\s+.*\r?\n/.test(body) ? body.replace(/^#\s+.*\r?\n/, '') : body
  const excerpt = stripMarkdown(bodyForExcerpt
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/^>\s*\[![^\]]+\][^\n]*\n?/gm, '')
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, 1200))
  const slash = relPath.lastIndexOf('/')
  return {
    path: relPath,
    title,
    folder: slash < 0 ? '根目录' : relPath.slice(0, slash),
    vault: vaultName ?? null,
    mtime: fileStat.mtime.toISOString(),
    size: fileStat.size,
    tags: parseTags(frontmatter),
    headings: headings.slice(0, 6),
    excerpt: excerpt === '' ? '（这篇笔记还没有正文）' : excerpt,
  }
}

export function buildObsidianUri(vault, relPath) {
  const fileParam = relPath.replace(/\.md$/i, '').split('/').map(part => encodeURIComponent(part)).join('/')
  return `obsidian://open?vault=${encodeURIComponent(vault)}&file=${fileParam}`
}

export function buildObsidianPathUri(absolutePath) {
  return `obsidian://open?path=${encodeURIComponent(absolutePath)}`
}

function launchObsidian(uri) {
  if (process.platform === 'win32') {
    const powershell = join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe')
    const executable = existsSync(powershell) ? powershell : 'powershell.exe'
    return new Promise((resolvePromise, rejectPromise) => {
      let settled = false
      const finish = (error) => {
        if (settled) return
        settled = true
        clearTimeout(timer)
        if (error !== undefined) rejectPromise(error)
        else {
          child.unref()
          resolvePromise()
        }
      }
      const child = spawn(executable, [
        '-NoProfile',
        '-NonInteractive',
        '-Command',
        'try { Start-Process -FilePath $env:DSH_OBSIDIAN_URI -ErrorAction Stop } catch { Write-Error $_.Exception.Message; exit 1 }',
      ], {
        env: { ...process.env, DSH_OBSIDIAN_URI: uri },
        stdio: 'ignore',
        windowsHide: true,
      })
      const timer = setTimeout(() => { finish() }, 2500)
      child.once('error', error => { finish(error) })
      child.once('exit', code => {
        if (code === 0) finish()
        else finish(new Error(`PowerShell exited with code ${String(code)}`))
      })
    })
  }
  const executable = process.platform === 'darwin' ? 'open' : 'xdg-open'
  return new Promise((resolvePromise, rejectPromise) => {
    const child = spawn(executable, [uri], { stdio: 'ignore' })
    child.once('error', rejectPromise)
    child.once('exit', code => {
      if (code === 0) {
        child.unref()
        resolvePromise()
      } else {
        rejectPromise(new Error(`${executable} exited with code ${String(code)}`))
      }
    })
  })
}

function obsidianRegistryPath() {
  if (process.platform === 'win32') {
    return process.env.APPDATA ? join(process.env.APPDATA, 'obsidian', 'obsidian.json') : null
  }
  if (process.platform === 'darwin') {
    return join(homedir(), 'Library', 'Application Support', 'obsidian', 'obsidian.json')
  }
  return join(process.env.XDG_CONFIG_HOME || join(homedir(), '.config'), 'obsidian', 'obsidian.json')
}

async function readRegisteredVaults() {
  const registry = obsidianRegistryPath()
  if (registry === null) return []
  let parsed
  try {
    parsed = JSON.parse(await readFile(registry, 'utf8'))
  } catch {
    return []
  }
  const entries = parsed !== null && typeof parsed === 'object'
    && parsed.vaults !== null && typeof parsed.vaults === 'object'
    ? parsed.vaults
    : {}
  const vaults = []
  for (const [id, entry] of Object.entries(entries)) {
    if (entry === null || typeof entry !== 'object' || typeof entry.path !== 'string' || entry.path === '') continue
    let root
    try {
      root = await realpath(entry.path)
      if (!(await stat(root)).isDirectory()) continue
    } catch {
      continue
    }
    vaults.push({ id, root, name: basename(root) })
  }
  return vaults
}

function findVaultRootByMarker(input) {
  let current
  try {
    current = resolve(input)
  } catch {
    return null
  }
  while (true) {
    if (existsSync(join(current, '.obsidian'))) return current
    const parent = dirname(current)
    if (parent === current) return null
    current = parent
  }
}

function findVaultForFile(realFile, vaults) {
  let best = null
  for (const vault of vaults) {
    if (rootContains(vault.root, realFile) && (best === null || vault.root.length > best.root.length)) {
      best = vault
    }
  }
  if (best !== null) return best
  const root = findVaultRootByMarker(realFile)
  return root === null ? null : { id: null, root, name: basename(root) }
}

async function realDirectory(value) {
  if (typeof value !== 'string' || value.trim() === '') return null
  try {
    const real = await realpath(value)
    return (await stat(real)).isDirectory() ? real : null
  } catch {
    return null
  }
}

function isKnownVaultPath(path, vaults) {
  if (findVaultRootByMarker(path) !== null) return true
  return vaults.some(vault => rootContains(vault.root, path) || rootContains(path, vault.root))
}

async function resolveContext(ctx, request, vaults, legacy) {
  const sessionId = typeof request.sessionId === 'string' ? request.sessionId.trim() : ''
  const claimedCwd = typeof request.cwd === 'string' ? request.cwd.trim() : ''
  const sessions = getService(ctx, 'sessions')
  const workingDirectory = getService(ctx, 'workingDirectory')

  if (sessionId !== '') {
    let session = null
    try {
      session = sessions?.get(sessionId) ?? null
    } catch {
      session = null
    }
    if (session !== null) {
      let cwd = null
      try {
        cwd = workingDirectory?.get(session) ?? null
      } catch {
        cwd = null
      }
      if (typeof cwd !== 'string' || cwd.trim() === '') {
        cwd = typeof session.header?.cwd === 'string' ? session.header.cwd : null
      }
      const originalCwd = typeof session.header?.cwd === 'string' ? session.header.cwd : null
      return { cwd, originalCwd, legacy: false, sessionId }
    }
    const claimed = await realDirectory(claimedCwd)
    if (claimed !== null && isKnownVaultPath(claimed, vaults)) {
      return { cwd: claimed, originalCwd: claimed, legacy: false, sessionId, claimed: true }
    }
    return null
  }

  if (claimedCwd !== '') {
    const claimed = await realDirectory(claimedCwd)
    if (claimed !== null && isKnownVaultPath(claimed, vaults)) {
      return { cwd: claimed, originalCwd: claimed, legacy: false, claimed: true }
    }
    return null
  }

  if (legacy !== null && legacy.root !== null) {
    return { cwd: legacy.root, originalCwd: legacy.root, legacy: true }
  }
  return null
}

async function buildAllowedRoots(context, vaults) {
  const roots = new Set()
  const add = async (value) => {
    const real = await realDirectory(value)
    if (real !== null) roots.add(real)
  }
  await add(context.cwd)
  await add(context.originalCwd)
  for (const vault of vaults) roots.add(vault.root)
  for (const dir of [context.cwd, context.originalCwd]) {
    const real = await realDirectory(dir)
    if (real !== null) {
      const marker = findVaultRootByMarker(real)
      if (marker !== null) roots.add(marker)
    }
  }
  return [...roots]
}

async function resolveNote(input, context, vaults, allowedRoots) {
  const raw = normalizeInput(input)
  if (raw === '' || raw.includes('\0')) return { error: 'not-found' }

  const bases = []
  if (typeof context.cwd === 'string' && context.cwd !== '') bases.push(context.cwd)
  if (typeof context.originalCwd === 'string' && context.originalCwd !== '' && context.originalCwd !== context.cwd) {
    bases.push(context.originalCwd)
  }
  const candidates = isAbsolute(raw)
    ? [resolve(raw)]
    : bases.map(base => resolve(base, raw))
  let escaped = false
  let chosen = null
  for (const candidate of candidates) {
    let real
    try {
      real = await realpath(candidate)
    } catch {
      continue
    }
    if (!allowedRoots.some(root => rootContains(root, real))) {
      escaped = true
      continue
    }
    chosen = real
    break
  }
  if (chosen === null) return { error: escaped ? 'path-not-allowed' : 'not-found' }

  let fileStat
  try {
    fileStat = await stat(chosen)
  } catch {
    return { error: 'not-found' }
  }
  if (!fileStat.isFile() || !/\.md$/i.test(chosen)) return { error: 'not-found' }
  const vault = findVaultForFile(chosen, vaults)
  if (vault === null) return { error: 'not-in-vault' }
  const vaultRel = relative(vault.root, chosen).replace(/\\/g, '/')
  if (vaultRel.split('/').includes('.obsidian')) return { error: 'not-found' }
  return { real: chosen, vault, vaultRel, stat: fileStat }
}

const ERROR_STATUS = {
  'not-found': 404,
  'session-unavailable': 404,
  'no-session': 404,
  'path-not-allowed': 403,
  'not-in-vault': 403,
}

const ERROR_MESSAGES = {
  'not-found': 'note does not exist inside the workspace',
  'session-unavailable': 'the session is no longer available',
  'no-session': 'the current workspace could not be determined',
  'path-not-allowed': 'the note is outside the allowed workspace or vault',
  'not-in-vault': 'the file is not inside an Obsidian vault',
}

function sendResolutionError(res, error) {
  sendJson(res, ERROR_STATUS[error] ?? 404, { code: error, message: ERROR_MESSAGES[error] ?? 'note is not available' })
}

export function apply(ctx, config) {
  const legacyRootRaw = typeof config?.vaultRoot === 'string' && config.vaultRoot !== ''
    ? config.vaultRoot
    : null
  const legacyVaultName = typeof config?.vaultName === 'string' && config.vaultName !== ''
    ? config.vaultName
    : (legacyRootRaw === null ? null : basename(legacyRootRaw))
  const legacy = legacyRootRaw === null ? null : { root: legacyRootRaw }

  const readVaultsForRequest = async () => {
    const vaults = await readRegisteredVaults()
    if (legacyRootRaw !== null) {
      const root = await realDirectory(legacyRootRaw)
      if (root !== null && !vaults.some(vault => vault.root === root)) {
        vaults.push({ id: legacyVaultName, root, name: legacyVaultName, legacy: true })
      }
    }
    return vaults
  }

  const resolveRequest = async (request) => {
    const vaults = await readVaultsForRequest()
    const context = await resolveContext(ctx, request, vaults, legacy)
    if (context === null) {
      return { error: typeof request.sessionId === 'string' && request.sessionId !== '' ? 'session-unavailable' : 'no-session' }
    }
    const allowedRoots = await buildAllowedRoots(context, vaults)
    return resolveNote(request.input, context, vaults, allowedRoots)
  }

  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: '/obsidian-note/preview',
    handler: async (req, res) => {
      if (req.method !== 'GET') {
        sendMethodNotAllowed(res, 'GET')
        return
      }
      let params
      try {
        const url = new URL(String(req.url), 'http://localhost')
        params = {
          input: url.searchParams.get('path'),
          sessionId: url.searchParams.get('sessionId'),
          cwd: url.searchParams.get('cwd'),
        }
      } catch {
        sendJson(res, 400, { code: 'bad-request', message: 'request URL is invalid' })
        return
      }
      const note = await resolveRequest(params)
      if (note.error !== undefined) {
        sendResolutionError(res, note.error)
        return
      }
      if (note.stat.size > MAX_NOTE_BYTES) {
        sendJson(res, 413, { code: 'note-too-large', message: 'note is larger than 1 MiB' })
        return
      }
      try {
        const raw = await readFile(note.real, 'utf8')
        sendJson(res, 200, makePreview(note.real, note.vaultRel, note.stat, raw, note.vault.name))
      } catch {
        sendJson(res, 500, { code: 'read-failed', message: 'failed to read the note' })
      }
    },
  }), 'obsidian-note: GET /obsidian-note/preview')

  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: '/obsidian-note/open',
    handler: async (req, res) => {
      if (req.method !== 'POST') {
        sendMethodNotAllowed(res, 'POST')
        return
      }
      const essence = String(req.headers['content-type']).split(';', 1)[0]?.trim().toLowerCase()
      if (essence !== 'application/json') {
        sendJson(res, 415, { code: 'unsupported-media-type', message: 'content-type must be application/json' })
        return
      }
      let text
      try {
        text = await readBoundedBody(req)
      } catch {
        sendJson(res, 400, { code: 'bad-request', message: 'request body unreadable' })
        return
      }
      if (text === null) {
        sendJson(res, 413, { code: 'payload-too-large', message: 'request body is too large' })
        return
      }
      let body
      try {
        body = JSON.parse(text)
      } catch {
        body = null
      }
      if (body === null || typeof body !== 'object' || typeof body.path !== 'string') {
        sendJson(res, 400, { code: 'bad-request', message: 'body must be JSON with a string path' })
        return
      }
      const note = await resolveRequest({
        input: body.path,
        sessionId: typeof body.sessionId === 'string' ? body.sessionId : undefined,
        cwd: typeof body.cwd === 'string' ? body.cwd : undefined,
      })
      if (note.error !== undefined) {
        sendResolutionError(res, note.error)
        return
      }
      const uri = note.vault.id !== null && note.vault.id !== undefined
        ? buildObsidianUri(note.vault.id, note.vaultRel)
        : buildObsidianPathUri(note.real)
      try {
        await launchObsidian(uri)
        sendJson(res, 200, { ok: true, vault: note.vault.name })
      } catch (error) {
        sendJson(res, 502, {
          code: 'launch-failed',
          message: error instanceof Error ? error.message : String(error),
        })
      }
    },
  }), 'obsidian-note: POST /obsidian-note/open')

  const systemPrompt = getService(ctx, 'systemPrompt')
  if (systemPrompt !== undefined && typeof systemPrompt.section === 'function') {
    ctx.effect(() => systemPrompt.section({
      name: 'obsidian-note',
      order: 900,
      interpolate: false,
      text: (context) => {
        const session = context?.session
        if (session === undefined || session === null) return ''
        if (session.header?.origin === 'subagent') return ''
        const workingDirectory = getService(ctx, 'workingDirectory')
        let directory = null
        try {
          directory = workingDirectory?.get(session) ?? null
        } catch {
          directory = null
        }
        if (typeof directory !== 'string' || directory === '') {
          directory = typeof session.header?.cwd === 'string' ? session.header.cwd : null
        }
        if (typeof directory !== 'string' || directory === '') return ''
        return findVaultRootByMarker(directory) === null ? '' : NOTE_INSTRUCTION
      },
    }), 'obsidian-note: system prompt')
  }
}
