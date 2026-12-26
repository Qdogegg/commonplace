window.__ModuleLoader__.load({
  id: '@local/obsidian-note',
  factory(require) {
    const React = require('react')
    const { useEffect, useRef, useState } = React
    const h = React.createElement

    const CSS = `
      .dsh-obsidian-note-card {
        position: relative;
        display: flex;
        align-items: flex-start;
        gap: 10px;
        box-sizing: border-box;
        margin: 0;
        padding: 10px 12px;
        border: 0.5px solid var(--dsw-alias-border-l2, rgba(127,127,127,.25));
        border-radius: var(--dsw-radius-md, 10px);
        background: var(--dsw-alias-card-fill, rgba(127,127,127,.06));
        font: inherit;
        line-height: 1.45;
        cursor: pointer;
      }
      .dsh-obsidian-note-card:hover {
        z-index: 20;
        background: var(--dsw-alias-card-fill-hover, var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.1)));
      }
      .dsh-obsidian-note-icon {
        flex: 0 0 auto;
        margin-top: 2px;
        color: var(--dsw-alias-label-tertiary, currentColor);
      }
      .dsh-obsidian-note-body {
        flex: 1 1 auto;
        min-width: 0;
      }
      .dsh-obsidian-note-title {
        overflow: hidden;
        color: var(--dsw-alias-label-primary, inherit);
        font-size: 1em;
        font-weight: 600;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .dsh-obsidian-note-folder {
        overflow: hidden;
        margin-top: 1px;
        color: var(--dsw-alias-label-tertiary, inherit);
        font-size: .79em;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .dsh-obsidian-note-excerpt {
        display: -webkit-box;
        overflow: hidden;
        margin-top: 4px;
        color: var(--dsw-alias-label-secondary, inherit);
        font-size: .9em;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
      }
      .dsh-obsidian-note-open {
        flex: 0 0 auto;
        align-self: center;
        margin-left: 4px;
        padding: 5px 10px;
        border: 0.5px solid var(--dsw-alias-border-l2, rgba(127,127,127,.3));
        border-radius: var(--dsw-radius-sm, 6px);
        background: transparent;
        color: var(--dsw-alias-label-primary, inherit);
        font: inherit;
        font-size: .86em;
        white-space: nowrap;
        cursor: pointer;
      }
      .dsh-obsidian-note-open:hover:not([aria-disabled="true"]) {
        background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.1));
      }
      .dsh-obsidian-note-open[aria-disabled="true"] {
        cursor: default;
        opacity: .6;
      }
      .dsh-obsidian-note-open:focus-visible {
        outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, currentColor);
        outline-offset: 2px;
      }
      .dsh-obsidian-note-popover {
        position: absolute;
        z-index: 9999;
        box-sizing: border-box;
        max-height: 340px;
        overflow: auto;
        padding: 12px 14px;
        border: 0.5px solid var(--dsw-alias-border-l2, rgba(127,127,127,.3));
        border-radius: var(--dsw-radius-md, 10px);
        background: var(--dsw-alias-hovercard-bg, Canvas);
        color: var(--dsw-alias-hovercard-label-primary, CanvasText);
        box-shadow: var(--dsw-elevation-panel, 0 12px 32px rgba(0,0,0,.22));
        font: inherit;
        line-height: 1.55;
        white-space: pre-wrap;
        word-break: break-word;
      }
      .dsh-obsidian-note-popover-title {
        font-size: 1em;
        font-weight: 600;
        white-space: normal;
      }
      .dsh-obsidian-note-popover-path {
        margin-top: 2px;
        color: var(--dsw-alias-hovercard-label-tertiary, CanvasText);
        font-size: .79em;
        white-space: normal;
        word-break: break-all;
      }
      .dsh-obsidian-note-popover-meta {
        margin-top: 6px;
        color: var(--dsw-alias-hovercard-label-tertiary, CanvasText);
        font-size: .79em;
        white-space: normal;
      }
      .dsh-obsidian-note-tag {
        display: inline-block;
        margin: 0 4px 4px 0;
        padding: 0 5px;
        border: 1px solid currentColor;
        border-radius: 4px;
        color: var(--dsw-alias-hovercard-label-secondary, CanvasText);
        font-size: .79em;
      }
      .dsh-obsidian-note-headings {
        margin: 7px 0 0;
        padding-left: 16px;
        color: var(--dsw-alias-hovercard-label-secondary, CanvasText);
        font-size: .9em;
      }
      .dsh-obsidian-note-headings li {
        margin: 1px 0;
      }
      .dsh-obsidian-note-popover-excerpt {
        margin-top: 6px;
        color: var(--dsw-alias-hovercard-label-primary, CanvasText);
        font-size: .9em;
      }
      .dsh-obsidian-note-error {
        color: var(--dsw-alias-hovercard-state-error, #ff9b9b);
      }
    `

    function NoteIcon() {
      return h('svg', {
        className: 'dsh-obsidian-note-icon',
        width: 18,
        height: 18,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.7,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
      },
        h('path', { d: 'M6 3.5h8l4 4V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1Z' }),
        h('path', { d: 'M14 3.5V8h4' }),
        h('path', { d: 'M8.5 12h7M8.5 15.5h5' }),
      )
    }

    function formatTime(value) {
      if (typeof value !== 'string' || value === '') return ''
      const date = new Date(value)
      if (Number.isNaN(date.getTime())) return ''
      try {
        return date.toLocaleString('zh-CN', { dateStyle: 'medium', timeStyle: 'short' })
      } catch {
        return date.toLocaleString()
      }
    }

    function formatSize(bytes) {
      if (typeof bytes !== 'number' || bytes <= 0) return ''
      if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`
      return `${Math.max(1, Math.round(bytes / 1024))} KB`
    }

    const ERROR_COPY = {
      'not-found': '找不到这篇笔记',
      'note-too-large': '笔记太大，无法预览',
      'launch-failed': '无法打开 Obsidian',
      'bad-request': '请求无效',
      'unsupported-media-type': '请求格式不支持',
      'payload-too-large': '请求内容太大',
      'read-failed': '读取笔记失败',
      'session-unavailable': '会话已不可用，请重新打开这个会话',
      'not-in-vault': '这个文件不在 Obsidian 资料库中',
      'path-not-allowed': '只能打开当前工作区或 Obsidian 资料库中的笔记',
      'no-session': '无法确定当前工作区',
    }

    async function readJson(response) {
      const body = await response.json().catch(() => ({}))
      if (!response.ok) {
        const code = body !== null && typeof body === 'object' ? body.code : undefined
        const fallback = response.status === 401
          ? '没有访问权限，请刷新页面'
          : response.status === 404
            ? '找不到这篇笔记'
            : '请求失败，请稍后重试'
        throw new Error(ERROR_COPY[code] ?? fallback)
      }
      return body
    }

    function friendlyError(error) {
      const message = error instanceof Error ? error.message : String(error)
      if (/Failed to fetch|NetworkError|Load failed|fetch failed/i.test(message)) {
        return '无法连接到本地服务，请刷新页面后重试'
      }
      return message
    }

    function scrollParent(element) {
      let node = element.parentElement
      while (node !== null) {
        const overflow = getComputedStyle(node).overflowY
        if (overflow === 'auto' || overflow === 'scroll') return node
        node = node.parentElement
      }
      return null
    }

    function NoteCard({ code, streaming, children, sessionId, useSessions }) {
      const sessionCwd = useSessions(s => s.byId[sessionId]?.cwd)
      const path = String(code ?? '')
        .split(/\r?\n/)
        .map(line => line.trim())
        .find(line => line !== '') ?? ''
      const normalizedPath = path.replace(/\\/g, '/')
      const [preview, setPreview] = useState(null)
      const [previewError, setPreviewError] = useState(null)
      const [hovered, setHovered] = useState(false)
      const [above, setAbove] = useState(false)
      const [maxHeight, setMaxHeight] = useState(340)
      const [openState, setOpenState] = useState('idle')
      const [openError, setOpenError] = useState(null)
      const popoverId = React.useId()
      const cardRef = useRef(null)
      const hideTimer = useRef(null)
      const resetTimer = useRef(null)
      const previewRequested = useRef(false)
      const previewAbort = useRef(null)
      const mounted = useRef(false)

      const updatePlacement = () => {
        const card = cardRef.current
        if (card === null) return
        const rect = card.getBoundingClientRect()
        const scroller = scrollParent(card)
        const scrollerRect = scroller === null
          ? { top: 0, bottom: window.innerHeight }
          : scroller.getBoundingClientRect()
        const spaceAbove = rect.top - scrollerRect.top
        const spaceBelow = scrollerRect.bottom - rect.bottom
        const openAbove = spaceBelow < 340 && spaceAbove > spaceBelow
        setAbove(openAbove)
        setMaxHeight(Math.max(120, Math.min(340, (openAbove ? spaceAbove : spaceBelow) - 12)))
      }

      useEffect(() => {
        if (!mounted.current) {
          mounted.current = true
          return () => {
            if (previewAbort.current !== null) previewAbort.current.abort()
          }
        }
        previewRequested.current = false
        if (previewAbort.current !== null) previewAbort.current.abort()
        previewAbort.current = null
        setPreview(null)
        setPreviewError(null)
        return () => {
          if (previewAbort.current !== null) previewAbort.current.abort()
        }
      }, [normalizedPath, streaming, sessionId, sessionCwd])

      useEffect(() => () => {
        if (hideTimer.current !== null) clearTimeout(hideTimer.current)
        if (resetTimer.current !== null) clearTimeout(resetTimer.current)
      }, [])

      useEffect(() => {
        if (!hovered) return undefined
        updatePlacement()
        window.addEventListener('scroll', updatePlacement, true)
        window.addEventListener('resize', updatePlacement)
        return () => {
          window.removeEventListener('scroll', updatePlacement, true)
          window.removeEventListener('resize', updatePlacement)
        }
      }, [hovered])

      if (streaming || normalizedPath === '') return children ?? null

      const loadPreview = () => {
        if (previewRequested.current) return
        previewRequested.current = true
        const controller = new AbortController()
        previewAbort.current = controller
        setPreviewError(null)
        const query = new URLSearchParams({ path: normalizedPath })
        if (typeof sessionId === 'string' && sessionId !== '') query.set('sessionId', sessionId)
        if (typeof sessionCwd === 'string' && sessionCwd !== '') query.set('cwd', sessionCwd)
        fetch(`/obsidian-note/preview?${query.toString()}`, {
          signal: controller.signal,
          headers: { accept: 'application/json' },
        })
          .then(readJson)
          .then(data => { setPreview(data) })
          .catch(error => {
            if (error?.name === 'AbortError') return
            previewRequested.current = false
            setPreviewError(friendlyError(error))
          })
      }

      const show = () => {
        if (hideTimer.current !== null) {
          clearTimeout(hideTimer.current)
          hideTimer.current = null
        }
        loadPreview()
        updatePlacement()
        setHovered(true)
      }

      const hide = () => {
        if (hideTimer.current !== null) clearTimeout(hideTimer.current)
        hideTimer.current = setTimeout(() => { setHovered(false) }, 240)
      }

      const open = async () => {
        if (openState === 'opening') return
        setOpenState('opening')
        setOpenError(null)
        try {
          const response = await fetch('/obsidian-note/open', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ path: normalizedPath, sessionId, cwd: sessionCwd }),
          })
          await readJson(response)
          setOpenState('opened')
          setOpenError(null)
          if (resetTimer.current !== null) clearTimeout(resetTimer.current)
          resetTimer.current = setTimeout(() => {
            setOpenState(current => (current === 'opened' ? 'idle' : current))
          }, 1800)
        } catch (error) {
          setOpenState('error')
          setOpenError(friendlyError(error))
          if (resetTimer.current !== null) clearTimeout(resetTimer.current)
          resetTimer.current = setTimeout(() => {
            setOpenError(null)
            setOpenState(current => (current === 'error' ? 'idle' : current))
          }, 2600)
        }
      }

      const openFromCard = (event) => {
        if (event.defaultPrevented) return
        const target = event.target
        if (target instanceof Element
          && (target.closest('button') !== null || target.closest('.dsh-obsidian-note-popover') !== null)) return
        const selection = window.getSelection()
        if (selection !== null && !selection.isCollapsed && selection.anchorNode !== null
          && cardRef.current !== null && cardRef.current.contains(selection.anchorNode)) return
        void open()
      }

      const name = normalizedPath.split('/').pop() ?? normalizedPath
      const title = preview?.title || name.replace(/\.md$/i, '')
      const folder = preview?.folder
        || (normalizedPath.includes('/') ? normalizedPath.slice(0, normalizedPath.lastIndexOf('/')) : '根目录')
      const excerpt = preview?.excerpt || (previewError === null ? '悬停查看笔记预览' : '预览读取失败，仍可尝试打开')
      const buttonLabel = openState === 'opened'
        ? '已请求打开'
        : openState === 'opening'
          ? '打开中…'
          : openState === 'error'
            ? '打开失败'
            : '在 Obsidian 打开'

      const position = {
        left: 0,
        width: 'min(440px, calc(100vw - 48px))',
        maxHeight,
        ...(above ? { bottom: 'calc(100% + 8px)' } : { top: 'calc(100% + 8px)' }),
      }

      const popover = hovered
        ? h('div', {
          id: popoverId,
          className: 'dsh-obsidian-note-popover',
          style: position,
          role: 'tooltip',
          onMouseEnter: show,
          onMouseLeave: hide,
        },
        h('div', { className: 'dsh-obsidian-note-popover-title' }, title),
        h('div', { className: 'dsh-obsidian-note-popover-path' }, normalizedPath),
        h('div', { className: 'dsh-obsidian-note-popover-meta' },
          [formatTime(preview?.mtime), formatSize(preview?.size)]
            .filter(Boolean)
            .join(' · '),
        ),
        preview?.tags?.length
          ? h('div', { style: { marginTop: 6 } },
            preview.tags.slice(0, 8).map(tag => h('span', { className: 'dsh-obsidian-note-tag', key: tag }, tag)),
          )
          : null,
        preview?.headings?.length
          ? h('ul', { className: 'dsh-obsidian-note-headings' },
            preview.headings.slice(0, 4).map((heading, index) => h('li', { key: `${String(index)}:${heading}` }, heading)),
          )
          : null,
        h('div', { className: 'dsh-obsidian-note-popover-excerpt' },
          preview === null && previewError === null
            ? '正在读取预览…'
            : previewError !== null
              ? h('span', { className: 'dsh-obsidian-note-error' }, `预览读取失败：${previewError}`)
              : preview.excerpt,
        ),
        openState === 'error' && openError !== null
          ? h('div', { className: 'dsh-obsidian-note-error', style: { marginTop: 6 } }, `打开失败：${openError}`)
          : null,
        )
        : null

      return h('div', {
        ref: cardRef,
        className: 'dsh-obsidian-note-card',
        'data-obsidian-note': normalizedPath,
        role: 'group',
        'aria-label': `Obsidian 笔记：${title}`,
        onClick: openFromCard,
        onMouseEnter: show,
        onMouseLeave: hide,
      },
      h('style', null, CSS),
      h(NoteIcon),
      h('div', { className: 'dsh-obsidian-note-body' },
        h('div', { className: 'dsh-obsidian-note-title' }, title),
        h('div', { className: 'dsh-obsidian-note-folder' }, folder),
        h('div', { className: 'dsh-obsidian-note-excerpt' }, excerpt),
      ),
      h('button', {
        type: 'button',
        className: 'dsh-obsidian-note-open',
        onClick: open,
        onFocus: show,
        onBlur: hide,
        onKeyDown: event => { if (event.key === 'Escape') setHovered(false) },
        'aria-disabled': openState === 'opening',
        'aria-live': 'polite',
        'aria-describedby': hovered ? popoverId : undefined,
      }, buttonLabel),
      popover,
      )
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ctx.slots.inject('conversation.chat.markdown.fence', () => ctx.slots.register({
          name: 'conversation.chat.markdown.fence',
          key: 'obsidian',
          id: '@local/obsidian-note/fence',
        }, NoteCard))
      },
    }
  },
})
