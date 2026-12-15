import { useState, useRef, useEffect, useLayoutEffect } from 'react'
import { API_URL, CONTACT_EMAIL, CONTACT_HREF, STORIES_ENABLED } from './config'
import { caseStudies } from './caseStudies'
import { ASK_EVENT, OPEN_EVENT } from './askGuide'
import { isGrant, visitId } from './track.js'
import { PepperInChat } from './pepper'
import { pepperAnswer } from './pepperState'

// The widths where the page has a left column (the bio card sits on the side,
// not on top). Must match the "Docked chat" block in App.css and the block at
// the end of CaseStudy.css.
const DOCK_QUERY = '(min-width: 769px)'

// While an answer is still being written, hide what would flash and then
// change: a citation or **bold** whose closing marks haven't arrived, and a
// list line that is only its bullet so far.
const tidyPartial = (text) => {
  let t = text.replace(/\[\[[^\]]*\]?$/, '').replace(/\[$/, '')
  if ((t.match(/\*\*/g) || []).length % 2) {
    const i = t.lastIndexOf('**')
    t = t.slice(0, i) + t.slice(i + 2)
  }
  return t.replace(/\n[ \t]*(?:[-•]|\d+[.)]?)[ \t]*$/, '')
}

// An answer as a screen reader should hear it: no [[source]] markers, no
// **bold** marks or list bullets.
const spoken = (text) => text
  .replace(/\[\[[^\]]*\]\]/g, '')
  .replace(/\*\*/g, '')
  .replace(/^[ \t]*(?:[-•*]|\d+[.)])[ \t]+/gm, '')
  .replace(/[ \t]+([.,;:!?])/g, '$1')
  .replace(/\s+/g, ' ')
  .trim()

// The sources an answer cites so far, numbered in the order they first appear
// (as the server numbers them once the answer is done).
const citedSoFar = (text) => {
  const ids = []
  for (const [, inner] of text.matchAll(/\[\[([^\]]+)\]\]/g)) {
    inner.split(',').map((id) => id.trim()).forEach((id) => { if (id && !ids.includes(id)) ids.push(id) })
  }
  return ids.map((id) => ({ id, label: '', href: null }))
}

// What the chat offers depends on the page it sits on (Grant, 2026-12-14:
// "make the Ask page aware, and have prompts show up contextually"). On a
// case study the starter questions are about that project, each naming it so
// the question stands on its own; the server is told the page too
// (api/ask.js), so "this project" means it.
const GENERAL_PROMPTS = [
  'What does Grant do at Microsoft?',
  'Is he a strong senior AI design hire?',
  'How does he use AI in his work?',
  'Walk me through the Storage Mover project',
  'How does he work with engineers and PMs?',
]
const pageAsk = (path) => {
  const slug = path.match(/^\/work\/([a-z0-9-]+)/)?.[1]
  const cs = slug && caseStudies[slug]
  if (cs) {
    const name = cs.navLabel || cs.title
    return {
      name,
      prompts: [
        `Summarize ${name} in a few lines`,
        `What was Grant's role on ${name}?`,
        `What came out of ${name}?`,
        `What does ${name} show about how he works?`,
        'Is he a strong senior AI design hire?',
      ],
    }
  }
  if (path.replace(/\/+$/, '') === '/about') {
    return {
      name: null,
      prompts: [
        'What does Grant do outside of work?',
        'How does he work with engineers and PMs?',
        'How does he use AI in his work?',
        'Is he a strong senior AI design hire?',
      ],
    }
  }
  return { name: null, prompts: GENERAL_PROMPTS }
}

// Two presentations of one chat:
//  - docked (any page, whenever there is a left column): a bar at the bottom
//    of that column, under the bio card on the homepage; clicking it grows it
//    into a chat card that pushes the bio up. It stays open while pages change
//    beside it.
//  - sheet (the phone layout, where the bio card is on top): a bar along the
//    bottom, centred, and a sheet that slides up.
export default function ChatInterface({ onNavigate } = {}) {
  const [messages, setMessages] = useState([])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isOverlayOpen, setIsOverlayOpen] = useState(false)
  // Read aloud by screen readers (the live region at the end): "Thinking…"
  // while an answer is on its way, then the answer once it is finished.
  const [announcement, setAnnouncement] = useState('')
  const [showPrompts, setShowPrompts] = useState(false)
  const messagesEndRef = useRef(null)
  const messagesRef = useRef(null)
  // The answer being written: what has arrived (target), how much of it is
  // on screen (shown), and the conversation it belongs to (cleared = new one).
  const reveal = useRef({ target: '', shown: 0, ended: false, raf: 0, onDrained: null })
  const conversation = useRef(0)
  const scrollToQuestion = useRef(false)
  const inputRef = useRef(null)
  const promptsRef = useRef(null)
  const sheetRef = useRef(null)
  const drag = useRef(null)
  const dragJustEnded = useRef(false)
  const cardInputRef = useRef(null)
  const [wide, setWide] = useState(() => typeof window !== 'undefined' && !!window.matchMedia?.(DOCK_QUERY).matches)
  const isDocked = wide
  // Read on every render: the card re-measures when the page changes (below).
  const path = typeof window !== 'undefined' ? window.location.pathname : ''

  useEffect(() => {
    const mq = window.matchMedia?.(DOCK_QUERY)
    if (!mq) return
    const onChange = () => setWide(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  // Leaving docked mode with the card open (the window got narrow) must not
  // turn it into a sheet over the page: close it.
  const wasDocked = useRef(isDocked)
  useEffect(() => {
    if (wasDocked.current && !isDocked) setIsOverlayOpen(false)
    wasDocked.current = isDocked
  }, [isDocked])

  // Open in any form: the page lights up "AI" in the top-right switch.
  useEffect(() => {
    const root = document.documentElement
    if (isOverlayOpen) root.dataset.chat = 'open'
    else delete root.dataset.chat
    return () => { delete root.dataset.chat }
  }, [isOverlayOpen])

  // Docked and open: tell the page how tall the card is, so the bio card above
  // it moves up by exactly that much (see "Docked chat" in App.css). If the
  // window is too short for both, the bio steps aside ("solo"). A page with
  // no bio card (a case study) gives the chat the whole column.
  useEffect(() => {
    const root = document.documentElement
    if (!(isDocked && isOverlayOpen)) {
      delete root.dataset.ask
      return
    }
    const TOP = 150, SOLO_TOP = 96, BOTTOM = 24, GAP = 12, MAX = 560, MIN = 260, FLOOR = 200
    const measure = () => {
      const bio = document.querySelector('.sidebar-card')
      const room = window.innerHeight - TOP - BOTTOM - (bio ? GAP + bio.offsetHeight : 0)
      const solo = !!bio && room < MIN
      const height = Math.max(FLOOR, Math.min(MAX, solo ? window.innerHeight - SOLO_TOP - BOTTOM : room))
      root.style.setProperty('--ask-h', `${Math.round(height)}px`)
      root.dataset.ask = solo ? 'solo' : 'open'
    }
    measure()
    window.addEventListener('resize', measure)
    return () => { window.removeEventListener('resize', measure); delete root.dataset.ask }
  }, [isDocked, isOverlayOpen, path])

  // Escape closes the chat, in either presentation.
  useEffect(() => {
    if (!isOverlayOpen) return
    const onKey = (e) => { if (e.key === 'Escape') setIsOverlayOpen(false) }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [isOverlayOpen])

  // A screen reader can't see the answer being written, so it is told: once
  // when the question is sent, and once with the whole answer when it has
  // finished (not word by word as it writes itself in).
  const announced = useRef(0)
  useEffect(() => {
    if (isLoading && !messages.at(-1)?.streaming) setAnnouncement('Thinking…')
  }, [isLoading, messages])
  useEffect(() => {
    if (!messages.length) { announced.current = 0; setAnnouncement(''); return }
    const last = messages.at(-1)
    if (last.role !== 'assistant' || last.streaming || announced.current === messages.length) return
    announced.current = messages.length
    setAnnouncement(`Answer: ${spoken(last.content)}`)
  }, [messages])

  // On a phone the chat is a sheet over the page, so it behaves as a dialog:
  // the page behind can't be reached with Tab or a screen reader while it is
  // open, focus moves into the sheet (not the text box, which would raise
  // the keyboard over the answer), and goes back where it was when it closes.
  useEffect(() => {
    const sheet = sheetRef.current
    if (isDocked || !isOverlayOpen || !sheet) return
    const opener = document.activeElement
    const muted = []
    for (const parent of [sheet.parentElement, document.body]) {
      for (const el of parent?.children || []) {
        if (el.contains(sheet) || el.inert || el.matches('.chat-overlay, .chat-backdrop, .chat-live, script')) continue
        el.inert = true
        muted.push(el)
      }
    }
    const frame = requestAnimationFrame(() => sheet.focus({ preventScroll: true }))
    return () => {
      cancelAnimationFrame(frame)
      muted.forEach((el) => { el.inert = false })
      // Back to what opened it; if that has gone (a suggested question in the
      // popup), to the way back into the conversation, or the prompts button.
      const back = [opener, document.querySelector('.expand-chat-button'), document.querySelector('.chat-input-bar .prompts-toggle-button')]
        .find((el) => el instanceof HTMLElement && el.isConnected && el !== document.body && !sheet.contains(el))
      if (sheet.contains(document.activeElement) || document.activeElement === document.body) back?.focus({ preventScroll: true })
    }
  }, [isDocked, isOverlayOpen])

  const here = pageAsk(path)
  const suggestedPrompts = here.prompts
  const askAbout = here.name ? `Ask about ${here.name}…` : "Ask about Grant's work…"
  // Where every answer points next
  const contact = { label: 'Get in touch', href: CONTACT_HREF }

  // Like Claude's own apps: the question just asked moves to the top of the
  // conversation and its answer is written in below it, so the reader starts
  // at the answer's first line instead of chasing its last. The space at the
  // end (messagesEndRef) keeps a short answer's question able to reach the top.
  const fitTail = () => {
    const box = messagesRef.current
    const end = messagesEndRef.current
    const asked = box?.querySelectorAll('.message.user')
    const last = asked?.[asked.length - 1]
    if (!box || !end) return null
    if (!last) { end.style.height = '0px'; return null }
    const below = end.getBoundingClientRect().top - last.getBoundingClientRect().top
    end.style.height = `${Math.max(0, box.clientHeight - below - 64)}px`
    return last
  }
  useLayoutEffect(() => {
    if (!isOverlayOpen) return
    const last = fitTail()
    if (!last || !scrollToQuestion.current) return
    scrollToQuestion.current = false
    const box = messagesRef.current
    const top = box.scrollTop + last.getBoundingClientRect().top - box.getBoundingClientRect().top - 24
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    box.scrollTo({ top, behavior: still ? 'auto' : 'smooth' })
  }, [messages, isLoading, isOverlayOpen])

  // Reopening the chat returns to the latest question.
  useEffect(() => {
    if (isOverlayOpen) scrollToQuestion.current = true
  }, [isOverlayOpen])

  useEffect(() => () => cancelAnimationFrame(reveal.current.raf), [])

  // Lock body scroll while the sheet is open. The docked card sits beside the
  // page, which stays scrollable.
  useEffect(() => {
    if (isOverlayOpen && !isDocked) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }

    return () => {
      document.body.style.overflow = ''
    }
  }, [isOverlayOpen, isDocked])

  // Close prompts when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (promptsRef.current && !promptsRef.current.contains(e.target)) {
        setShowPrompts(false)
      }
    }

    if (showPrompts) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showPrompts])

  // A suggested question. On a phone it is asked straight away: putting it in
  // the input and focusing it raised the keyboard, which covered the question
  // and the half-open sheet (Grant, 2026-12-02). Docked on a wide screen, it
  // goes into the input to edit or send.
  const handlePromptClick = (prompt) => {
    setShowPrompts(false)
    if (!isDocked) { sendMessage(prompt, 'prompt'); return }
    promptInInput.current = prompt
    setInputValue(prompt)
    ;(isOverlayOpen ? cardInputRef : inputRef).current?.focus()
  }

  // Docked: clicking the bar opens the card and moves the cursor into it.
  const openDockedCard = () => {
    if (!isDocked) return
    setShowPrompts(false)
    setIsOverlayOpen(true)
  }

  // Once the docked card is open and painted, the cursor moves into it (the
  // bar that was clicked has just faded out underneath).
  useEffect(() => {
    if (!(isDocked && isOverlayOpen)) return
    let second = 0
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => {
        const el = cardInputRef.current
        if (!el) return
        el.focus({ preventScroll: true })
        el.setSelectionRange(el.value.length, el.value.length)
      })
    })
    return () => { cancelAnimationFrame(first); cancelAnimationFrame(second) }
  }, [isDocked, isOverlayOpen])

  // `asked` is a question handed over by the page (a "Summarize" pill); with
  // none, the question is whatever is typed in the input.
  // `via` says how it was asked (a suggested prompt, the page, or typed), kept
  // with the question for Grant to read (api/_lib/store.js).
  const sendMessage = async (asked, via = 'page') => {
    const fromPage = typeof asked === 'string'
    const text = (fromPage ? asked : inputValue).trim()
    if (!text) return
    if (!fromPage) via = text === promptInInput.current?.trim() ? 'prompt' : 'typed'
    promptInInput.current = null
    // One answer at a time: a pill pressed mid-answer just shows the chat.
    if (isLoading) { setIsOverlayOpen(true); return }

    const userMessage = { role: 'user', content: text }
    const updatedMessages = [...messages, userMessage]
    // A question about Pepper, Grant's cat, is answered here with a sticker
    // (pepper.jsx); it never reaches the model.
    const aboutPepper = pepperAnswer(text)
    setMessages(aboutPepper ? [...updatedMessages, aboutPepper] : updatedMessages)
    // A question from the page leaves a half-typed one alone.
    if (!fromPage) setInputValue('')
    if (aboutPepper) {
      setIsOverlayOpen(true)
      scrollToQuestion.current = true
      return
    }
    setIsLoading(true)
    setIsOverlayOpen(true)
    scrollToQuestion.current = true
    const mine = conversation.current

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        // The answer as it is written (one JSON object per line), or, from a
        // server without the model, the finished answer as JSON.
        headers: { 'Content-Type': 'application/json', Accept: 'application/x-ndjson, application/json' },
        // Answers go back with their [[id]] markers so the model keeps citing.
        body: JSON.stringify({
          messages: updatedMessages.map(({ role, content }) => ({ role, content })),
          page: window.location.pathname,
          via,
          ...(isGrant() && { self: true }),
          visit: visitId(),
        })
      })

      if ((response.headers.get('content-type') || '').includes('application/x-ndjson')) {
        const done = await readStream(response, mine)
        if (conversation.current !== mine) return
        if (!done?.success) throw new Error('The answer stopped before it finished')
        finishAnswer(done)
        return
      }

      const data = await response.json()

      if (response.status === 429) {
        setMessages(prev => [...prev, {
          role: 'assistant',
          plain: true,
          content: data.error || "Slow down! You're asking too many questions. Try again in a couple minutes."
        }])
        return
      }

      if (data.success) {
        setMessages(prev => [...prev, { role: 'assistant', content: data.response, sources: data.sources || [] }])
      } else {
        throw new Error(data.error || 'API error')
      }
    } catch (error) {
      if (conversation.current !== mine) return
      console.error('Chat error:', error)
      cancelAnimationFrame(reveal.current.raf)
      const failed = { role: 'assistant', plain: true, content: `The AI guide can't be reached right now. You can email Grant at ${CONTACT_EMAIL}.` }
      // A half-written answer is replaced, not left hanging.
      setMessages(prev => prev.at(-1)?.streaming ? [...prev.slice(0, -1), failed] : [...prev, failed])
    } finally {
      if (conversation.current === mine) setIsLoading(false)
    }
  }

  // The answer being written replaces the last message (or becomes it).
  const setWriting = (content) => setMessages(prev => (
    prev.at(-1)?.streaming
      ? [...prev.slice(0, -1), { ...prev.at(-1), content }]
      : [...prev, { role: 'assistant', content, streaming: true }]
  ))

  // Text appears at a steady pace, like Claude's own apps, rather than in the
  // bursts the network delivers it in. The pace is set by the clock, not by
  // frames, so a slow phone keeps up too: what has arrived but isn't on screen
  // yet halves about every 0.1s, and never moves slower than ~150 characters a
  // second, so the answer finishes within a moment of its last piece arriving.
  // Asked for less motion, it shows each piece as it lands.
  const tick = (now) => {
    const r = reveal.current
    const dt = Math.min(250, now - (r.last ?? now))
    r.last = now
    const backlog = r.target.length - r.shown
    if (backlog > 0) {
      const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      const step = Math.ceil(Math.max(backlog * (1 - Math.exp(-dt / 140)), dt * 0.15, 1))
      r.shown = still ? r.target.length : Math.min(r.target.length, r.shown + step)
      setWriting(r.target.slice(0, r.shown))
    }
    if (r.shown < r.target.length || !r.ended) {
      r.raf = requestAnimationFrame(tick)
    } else {
      r.raf = 0
      r.onDrained?.()
    }
  }

  // Reads the streamed answer; resolves with its "done" line once everything
  // that arrived has been shown.
  const readStream = async (response, mine) => {
    const r = reveal.current
    cancelAnimationFrame(r.raf)
    Object.assign(r, { target: '', shown: 0, ended: false, onDrained: null, last: undefined, raf: requestAnimationFrame(tick) })
    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''
    let done = null
    for (;;) {
      const { value, done: finished } = await reader.read()
      if (conversation.current !== mine) { reader.cancel().catch(() => {}); cancelAnimationFrame(r.raf); return null }
      buffer += decoder.decode(value || new Uint8Array(), { stream: !finished })
      const lines = buffer.split('\n')
      buffer = lines.pop()
      for (const line of lines) {
        if (!line.trim()) continue
        const event = JSON.parse(line)
        if (event.type === 'text') r.target += event.text
        if (event.type === 'done') done = event
      }
      if (finished) break
    }
    await new Promise((resolve) => {
      r.ended = true
      r.onDrained = resolve
      if (!r.raf) resolve()
    })
    return done
  }

  // The finished answer, as the server resolved it, takes the place of the
  // text written so far: citations become links and the sources are listed.
  const finishAnswer = (done) => {
    const answer = { role: 'assistant', content: done.response, sources: done.sources || [] }
    setMessages(prev => prev.at(-1)?.streaming ? [...prev.slice(0, -1), answer] : [...prev, answer])
  }

  // Questions handed over by the page (askGuide.js). The listener is set once
  // and always calls the newest sendMessage, which sees the current messages.
  const sendRef = useRef(sendMessage)
  // A suggested prompt placed in the input to edit (docked), so sending it
  // unchanged still counts as a prompt.
  const promptInInput = useRef(null)
  useEffect(() => { sendRef.current = sendMessage })

  // The text boxes grow with what is in them (a two-line starter question
  // was cut off), up to the height their CSS allows, then scroll.
  useLayoutEffect(() => {
    for (const el of [inputRef.current, cardInputRef.current]) {
      if (!el) continue
      el.style.height = 'auto'
      if (el.value) el.style.height = `${el.scrollHeight}px`
      else el.style.removeProperty('height')
    }
  }, [inputValue, isOverlayOpen])

  // Something to send: the send button lights up in gold, so the next step
  // (press it, or Enter) is plain without saying so (Grant, 2026-12-14).
  const ready = !isLoading && !!inputValue.trim()
  useEffect(() => {
    const onAsk = (e) => sendRef.current(e.detail)
    const onOpen = () => setIsOverlayOpen(true)
    window.addEventListener(ASK_EVENT, onAsk)
    window.addEventListener(OPEN_EVENT, onOpen)
    return () => {
      window.removeEventListener(ASK_EVENT, onAsk)
      window.removeEventListener(OPEN_EVENT, onOpen)
    }
  }, [])

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      if (isDocked && !isOverlayOpen && !inputValue.trim()) { openDockedCard(); return }
      sendMessage()
    }
  }

  const closeOverlay = () => {
    setIsOverlayOpen(false)
  }

  const clearAndClose = () => {
    // Any answer still being written belongs to the conversation just cleared.
    conversation.current++
    cancelAnimationFrame(reveal.current.raf)
    setIsLoading(false)
    setMessages([])
    setIsOverlayOpen(false)
  }

  const openOverlay = () => {
    setIsOverlayOpen(true)
  }

  // A link in the chat opens a page. Docked, the card covers nothing: it stays
  // open and the page changes beside it, animated as usual. As a sheet it
  // covers the page, so the page changes at once behind it (instant) and the
  // sheet sliding away reveals it.
  const openSource = (href) => {
    if (!isDocked) closeOverlay()
    onNavigate?.(href, { instant: !isDocked })
  }

  // Drag the sheet down by its header to dismiss it, like a native sheet: it
  // follows the finger, and on release either closes (pulled far or flicked)
  // or settles back. Touch and pen only; a mouse has the buttons.
  const onSheetPointerDown = (e) => {
    if (e.pointerType === 'mouse') return
    drag.current = { startY: e.clientY, startT: performance.now(), dy: 0, moved: false, id: e.pointerId }
  }
  const onSheetPointerMove = (e) => {
    const d = drag.current
    if (!d || e.pointerId !== d.id) return
    const dy = Math.max(0, e.clientY - d.startY)
    if (!d.moved && dy < 8) return
    if (!d.moved) {
      d.moved = true
      // Keep following the finger if it leaves the header.
      try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* pointer already gone */ }
    }
    d.dy = dy
    const sheet = sheetRef.current
    sheet.style.transition = 'none'
    sheet.style.transform = `translateY(${dy}px)`
  }
  const onSheetPointerEnd = () => {
    const d = drag.current
    drag.current = null
    if (!d?.moved) return
    const sheet = sheetRef.current
    const velocity = d.dy / Math.max(1, performance.now() - d.startT) // px per ms
    sheet.style.transition = ''
    sheet.style.transform = ''
    // A drag that started on a header button must not also press it.
    dragJustEnded.current = true
    setTimeout(() => { dragJustEnded.current = false }, 0)
    if (d.dy > 120 || velocity > 0.6) closeOverlay()
  }
  const swallowClickAfterDrag = (e) => {
    if (dragJustEnded.current) { e.stopPropagation(); e.preventDefault() }
  }

  // "(AI EXPERIMENT) … Case Study": an answer that cites a case study can
  // become a story about it, written for the question that was asked
  // (StoryCanvas, /story/<slug>). Hidden while stories are off (config.js).
  const storyFor = (message, index) => {
    if (!STORIES_ENABLED) return null
    const slug = message.sources
      ?.map((s) => s.href?.match(/^\/work\/([^#/?]+)/)?.[1])
      .find((s) => s && caseStudies[s])
    if (!slug) return null
    const asked = messages[index - 1]?.role === 'user' ? messages[index - 1].content : ''
    return { href: `/story/${slug}?q=${encodeURIComponent(asked)}`, name: caseStudies[slug].navLabel }
  }

  const formatMessage = (content, sources = []) => {
    if (!content) return null

    const paragraphs = content.split(/\n\n+/)

    return paragraphs.map((paragraph, pIndex) => {
      const lines = paragraph.split('\n')
      const isBulletList = lines.every(line =>
        line.trim().startsWith('- ') ||
        line.trim().startsWith('• ') ||
        line.trim() === ''
      )

      if (isBulletList && lines.some(l => l.trim())) {
        return (
          <ul key={pIndex} className="message-list">
            {lines
              .filter(line => line.trim())
              .map((line, lIndex) => (
                <li key={lIndex}>{formatInlineText(line.replace(/^[-•]\s*/, ''), sources)}</li>
              ))}
          </ul>
        )
      }

      const isNumberedList = lines.every(line =>
        /^\d+[.)]\s/.test(line.trim()) || line.trim() === ''
      )

      if (isNumberedList && lines.some(l => l.trim())) {
        return (
          <ol key={pIndex} className="message-list">
            {lines
              .filter(line => line.trim())
              .map((line, lIndex) => (
                <li key={lIndex}>{formatInlineText(line.replace(/^\d+[.)]\s*/, ''), sources)}</li>
              ))}
          </ol>
        )
      }

      return <p key={pIndex}>{formatInlineText(paragraph, sources)}</p>
    })
  }

  // Renders **bold** and [[source-id]] citations. A citation becomes its
  // number in this answer's source list; one the server didn't list is dropped.
  const formatInlineText = (text, sources = []) => {
    const parts = []
    let remaining = text
    let key = 0

    while (remaining) {
      const match = remaining.match(/\*\*(.+?)\*\*|\s*\[\[([^\]]+)\]\]/)
      if (match) {
        if (match.index > 0) {
          parts.push(<span key={key++}>{remaining.slice(0, match.index)}</span>)
        }
        if (match[1] !== undefined) {
          parts.push(<strong key={key++}>{match[1]}</strong>)
        } else {
          match[2].split(',').map((id) => id.trim()).forEach((id) => {
            const n = sources.findIndex((s) => s.id === id)
            if (n < 0) return
            const source = sources[n]
            parts.push(source.href
              ? <button key={key++} type="button" className="cite" onClick={() => openSource(source.href)} aria-label={`Source ${n + 1}: ${source.label}`}>{n + 1}</button>
              : <span key={key++} className="cite cite-static" aria-label={`Source ${n + 1}: ${source.label}`}>{n + 1}</span>)
          })
        }
        remaining = remaining.slice(match.index + match[0].length)
        continue
      }

      parts.push(<span key={key++}>{remaining}</span>)
      break
    }

    return parts.length > 0 ? parts : text
  }

  const SendIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="22" y1="2" x2="11" y2="13"></line>
      <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
    </svg>
  )

  return (
    <>
      {/* Fixed Bottom Input Bar */}
      <div role="region" aria-label="Ask about Grant's work" className={`chat-input-bar ask-docked ${isOverlayOpen ? 'hidden' : ''}`} onClickCapture={isDocked ? (e) => { e.stopPropagation(); openDockedCard() } : undefined}>
        <div className={`chat-input-wrapper ${showPrompts ? 'prompts-open' : ''}`}>
          {/* Prompts popup */}
          {showPrompts && (
            <div className="prompts-popup" ref={promptsRef}>
              <div className="prompts-header">Try asking...</div>
              {suggestedPrompts.map((prompt, index) => (
                <button
                  key={index}
                  className="prompt-chip"
                  onClick={() => handlePromptClick(prompt)}
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          <div className={`chat-input-container ${showPrompts ? 'prompts-open' : ''}`}>
            <button
              className="prompts-toggle-button"
              onClick={() => setShowPrompts(!showPrompts)}
              aria-label="Show suggested prompts"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="4" y1="8" x2="16" y2="8"></line>
                <line x1="4" y1="14" x2="14" y2="14"></line>
                <line x1="4" y1="20" x2="12" y2="20"></line>
                <path d="M19 2l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" fill="currentColor" stroke="none"></path>
              </svg>
            </button>

            <textarea
              ref={inputRef}
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value)
                // Docked, typing here carries on in the card. Only typing, a
                // click or Enter opens it: Tab passing through the bar doesn't.
                if (isDocked) openDockedCard()
              }}
              onKeyDown={handleKeyDown}
              placeholder={isDocked && messages.length > 0 ? 'Back to your conversation…' : askAbout}
              aria-label={askAbout.replace('…', '')}
              disabled={isLoading}
              rows={1}
            />
            <button
              className={ready ? 'send-ready' : undefined}
              onClick={() => sendMessage()}
              disabled={isLoading || !inputValue.trim()}
              aria-label="Send message"
            >
              <SendIcon />
            </button>
          </div>
        </div>

        {/* Expand button - shows when there are messages and overlay is closed */}
        {messages.length > 0 && (
          <button className="expand-chat-button" onClick={openOverlay} aria-label="Back to your conversation">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="18 15 12 9 6 15"></polyline>
            </svg>
            <span className="expand-chat-label" aria-hidden="true">Back to your conversation</span>
          </button>
        )}
      </div>

      {/* Chat Overlay */}
      <div className={`ask-card-shadow ${isOverlayOpen ? 'open' : ''}`} aria-hidden="true" />
      <div
        ref={sheetRef}
        role={isDocked ? 'region' : 'dialog'}
        aria-modal={isDocked ? undefined : true}
        aria-label="Conversation"
        tabIndex={-1}
        className={`chat-overlay ask-docked ${isOverlayOpen ? 'open' : ''}`}
        aria-hidden={!isOverlayOpen}
      >
        <div className="chat-overlay-bg-glow" />

        <div
          className="chat-overlay-header"
          onPointerDown={onSheetPointerDown}
          onPointerMove={onSheetPointerMove}
          onPointerUp={onSheetPointerEnd}
          onPointerCancel={onSheetPointerEnd}
          onClickCapture={swallowClickAfterDrag}
        >
          <span className="chat-grabber" aria-hidden="true" />
          <button className="close-button" onClick={closeOverlay} aria-label="Minimize chat">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </button>
          <div className="chat-title-wrapper">
            <span className="chat-title">Ask AI (experiment)</span>
            {/* The model the answers come from: MODEL in api/_lib/claude.js. */}
            <span className="chat-disclaimer">Claude Opus 5.5 • for entertainment only</span>
          </div>
          <button className="clear-button" onClick={clearAndClose} aria-label="Clear chat">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <div className="chat-overlay-messages" ref={messagesRef}>
          {/* Nothing asked yet (the docked card opens before a question): offer
              the questions people usually start with. */}
          {messages.length === 0 && !isLoading && (
            <div className="chat-empty">
              <div className="chat-empty-label">Try asking</div>
              {suggestedPrompts.map((prompt) => (
                <button key={prompt} type="button" className="prompt-chip chat-empty-prompt" onClick={() => handlePromptClick(prompt)}>
                  {prompt}
                </button>
              ))}
            </div>
          )}
          {messages.map((message, index) => (
            <div key={index} className={`message ${message.role}`}>
              <div className="message-content">
                <span className="visually-hidden">{message.role === 'user' ? 'You: ' : 'Answer: '}</span>
                {message.role === 'assistant'
                  ? (message.streaming
                    ? formatMessage(tidyPartial(message.content), citedSoFar(message.content))
                    : formatMessage(message.content, message.sources))
                  : message.content}
                {message.pepper && <PepperInChat id={message.pepper} />}
              </div>
              {message.role === 'assistant' && !message.plain && !message.streaming && (
                message.sources?.length > 0 ? (
                  <ol className="message-sources" aria-label="Sources">
                    {message.sources.map((s, n) => (
                      <li key={s.id}>
                        <span className="message-source-n">{n + 1}</span>
                        {s.href
                          ? <button type="button" className="message-source-link" onClick={() => openSource(s.href)}>{s.label}</button>
                          : <span className="message-source-static">{s.label}</span>}
                      </li>
                    ))}
                    {(() => {
                      const story = storyFor(message, index)
                      return story && (
                        <li className="message-story">
                          <button type="button" className="message-story-link" onClick={() => openSource(story.href)}>
                            {/* Grant, 2026-12-02: labelled as the experiment it is, no arrow. */}
                            ✦ (AI EXPERIMENT) {story.name} Case Study
                          </button>
                        </li>
                      )
                    })()}
                  </ol>
                ) : message.content.includes(CONTACT_EMAIL) && (
                  // Nothing on the site backs this answer and it sends the
                  // reader to Grant (salary, visas…): offer the email. Not for
                  // a joke turning down an off-topic question.
                  <div className="message-unsourced">
                    Not covered on this site ·{' '}
                    <a
                      className="message-ask-grant"
                      href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Question from your portfolio')}&body=${encodeURIComponent(messages[index - 1]?.role === 'user' ? messages[index - 1].content : '')}`}
                    >Ask Grant directly</a>
                  </div>
                )
              )}
            </div>
          ))}

          {isLoading && !messages.at(-1)?.streaming && (
            <div className="message assistant loading">
              <div className="message-content">
                <span className="typing-indicator" aria-hidden="true">
                  <span></span>
                  <span></span>
                  <span></span>
                </span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} className="chat-tail" aria-hidden="true" />
        </div>

        {/* Never a dead end: a way to reach Grant once the chat has answered.
            No list of case studies here (Grant, 2026-12-02: "Do not recommend
            these"); the answers already link to the pages they cite. */}
        {messages.some(m => m.role === 'assistant' && !m.streaming) && (
          <div className="chat-forward">
            <div className="chat-forward-links">
              <a className="chat-forward-link chat-forward-cta" href={contact.href}>{contact.label}</a>
            </div>
          </div>
        )}

        {/* Input inside overlay for continued conversation */}
        <div className="chat-overlay-input">
          <textarea
            ref={cardInputRef}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={messages.length > 0 ? 'Ask a follow-up…' : askAbout}
            aria-label={messages.length > 0 ? 'Ask a follow-up' : askAbout.replace('…', '')}
            disabled={isLoading}
            rows={1}
          />
          <button
            className={ready ? 'send-ready' : undefined}
            onClick={() => sendMessage()}
            disabled={isLoading || !inputValue.trim()}
            aria-label="Send message"
          >
            <SendIcon />
          </button>
        </div>
      </div>

      <div className="chat-live visually-hidden" role="status" aria-live="polite" aria-atomic="true">{announcement}</div>

      {/* Backdrop */}
      {isOverlayOpen && !isDocked && <div className="chat-backdrop" onClick={closeOverlay} />}
    </>
  )
}
