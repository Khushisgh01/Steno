import { useEffect, useRef, useState } from 'react'

const paths = {
  flow: (
    <>
      <rect x="3" y="4" width="6" height="5" rx="1.5" />
      <rect x="15" y="4" width="6" height="5" rx="1.5" />
      <rect x="9" y="15" width="6" height="5" rx="1.5" />
      <path d="M9 6.5h6M12 9v6" />
    </>
  ),
  lines: <path d="M4 6h16M4 12h12M4 18h8" />,
  table: <path d="M4 5h16v14H4zM4 10h16M4 14h16m-8-9v14" />,
  mic: (
    <>
      <rect x="9" y="2.5" width="6" height="13" rx="3" />
      <path d="M5 10.5v2a7 7 0 0 0 14 0v-2M12 19.5v3m-4 0h8" />
    </>
  ),
  page: <path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6" />,
  wave: <path d="M3 12h3l2-5 4 10 4-12 2 7h3" />,
  spark: <path d="M12 2c0 6-4 10-10 10 6 0 10 4 10 10 0-6 4-10 10-10-6 0-10-4-10-10Z" />,
  quote: <path d="M10 7c-3 1-4 3-4 6h4v4H5v-4m14-6c-3 1-4 3-4 6h4v4h-5v-4" />,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
  arrowDown: <path d="M12 4v15m-6-6 6 6 6-6" />,
  diagonal: <path d="M6 18 18 6M8 6h10v10" />,
  play: <path d="m9 5 11 7-11 7z" />,
  stop: <rect x="6" y="6" width="12" height="12" rx="2" />,
  download: <path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4" />,
  undo: <path d="m8 5-5 5 5 5m-5-5h11a5 5 0 0 1 5 5v3" />,
  redo: <path d="m16 5 5 5-5 5m5-5H10a5 5 0 0 0-5 5v3" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  check: <path d="m5 12 5 5L20 7" />,
  plus: <path d="M12 5v14M5 12h14" />,
  trash: <path d="M5 7h14M10 4h4m-7 3 1 12a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2l1-12" />,
  copy: (
    <>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </>
  ),
  chevronLeft: <path d="m15 6-6 6 6 6" />,
  chevronRight: <path d="m9 6 6 6-6 6" />,
}

function Icon({ name, size = 20 }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
    >
      {paths[name]}
    </svg>
  )
}

const pill =
  'inline-flex min-h-11 items-center justify-center gap-2.5 rounded-full border px-5 py-2 text-sm font-bold transition-[background-color,transform,box-shadow,border-color] duration-200 motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0 motion-safe:active:scale-[.97]'
const primary = `${pill} border-indigo-ink bg-indigo-ink text-white hover:bg-[#414394] hover:shadow-[0_6px_18px_#302d622e]`
const secondary = `${pill} border-rule bg-sheet/55 text-ink hover:bg-wash hover:shadow-[0_4px_12px_#302d6214]`
const frame = 'mx-auto w-full max-w-[1280px] px-5 sm:px-9 lg:px-12'
const kicker = 'text-sm font-bold tracking-[.15em] uppercase text-indigo-ink'

const defaultColumns = ['No.', 'Section', 'Status']

const demoText =
  "Title this Slow Morning Issue. It's a calm guide for our first edition. Map a flowchart from Outline to Draft to Review to Publish. Add a table with columns No., Section, and Status: 01 Opening Letter is drafted, 02 Three Picks is in progress, and 03 Weekend Prompt is planned."

const demoDoc = {
  title: 'Slow Morning Issue',
  intro: 'A calm guide for our first edition.',
  notes:
    'Open with a short letter on slower starts to the week.\nShare three curated picks worth making time for.\nClose with one small prompt to try this weekend.',
  flow: ['Outline', 'Draft', 'Review', 'Publish'],
  columns: defaultColumns,
  rows: [
    ['01', 'Opening Letter', 'Drafted'],
    ['02', 'Three Picks', 'In progress'],
    ['03', 'Weekend Prompt', 'Planned'],
  ],
}

const summaryDoc = {
  title: 'Campus Library Hours Pilot',
  meta: 'Research memo',
  paragraphs: [
    'Over the past semester, library foot traffic rose 34 percent on weekday evenings between 8 PM and midnight. Surveys from 280 students pointed to limited quiet seating and early weekday closings as the main barriers to finishing coursework, while the third-floor archive room sat below 40 percent occupancy after 6 PM due to unclear signage.',
    'To close those gaps without full-time hires, facilities proposed an eight-week pilot starting October 14. It extends reading-room hours to midnight three nights a week, turns the archive room into a quiet zone, and posts clear evening signage.',
  ],
  summary:
    'Evening traffic rose 34% after 8 PM. Starting October 14, an eight-week pilot extends reading-room hours to midnight three nights weekly and reopens the archive room as a quiet zone.',
  keyPoints: [
    '34% higher evening traffic (peak: 8 PM–midnight)',
    'Archive room under 40% full after 6 PM',
    'No full-time hires needed for Oct 14 pilot',
  ],
  keywords: ['Evening traffic', '280 students', 'Quiet zone', 'Oct 14 pilot'],
}

const summaryEditorDoc = {
  title: summaryDoc.title,
  intro: 'Facilities memo summarizing evening demand findings and an eight-week pilot.',
  notes: summaryDoc.paragraphs.join('\n\n'),
  flow: ['Evening survey', 'Identify gaps', 'Oct 14 pilot', 'Review results'],
  columns: ['No.', 'Proposal', 'Status'],
  rows: [
    ['01', 'Extend reading room to midnight', 'Proposed'],
    ['02', 'Convert archive room to quiet zone', 'Proposed'],
    ['03', 'Post clear evening signage', 'Ready'],
  ],
}

const blankDoc = {
  title: 'Untitled draft',
  intro: '',
  notes: '',
  flow: [],
  columns: defaultColumns,
  rows: [],
}

const sampleDictation =
  'Title this Product Launch Plan. We are getting ready to ship version one by the end of the month. Finalize the landing page copy and record a short demo video before launch day. Map a flowchart from Build to Test to Launch to Gather feedback. Add a table with columns No., Task, and Status: 01 Landing page copy is done, 02 Demo video is in progress, and 03 Release email is planned.'

const micLabels = {
  idle: 'MIC READY',
  listening: 'LISTENING…',
  processing: 'PROCESSING…',
  error: 'SPEECH UNAVAILABLE',
  denied: 'MIC ACCESS DENIED',
}

function cleanLabel(value) {
  return value.replace(/^["'“”]+|["'“”.,;!?]+$/g, '').trim()
}

function parseFlowFromSpeech(text) {
  const match = text.match(/\b(?:flow\s*chart|flow)(?:\s+(?:from|of|showing))?(?:\s*[:\-])?\s+([^.?!]+)/i)
  if (!match) return null
  const raw = match[1].trim()
  const parts = raw
    .split(/\s*(?:->|→|\bthen\b|\bto\b|,)\s*/i)
    .map((part) => cleanLabel(part.replace(/^(?:from|and|then)\s+/i, '')))
    .filter((part) => part.length > 0 && part.length <= 28)
  return parts.length >= 2 ? parts.slice(0, 6) : null
}

function parseTableColumnsFromSpeech(text) {
  const colsMatch = text.match(/\btable\s+with\s+columns?\s+([^:]+):/i)
  if (!colsMatch) return null
  const cols = colsMatch[1]
    .split(/\s*(?:,\s*|\band\b)\s*/i)
    .map((h) => h.replace(/^["'“”]+|["'“”,;]+$/g, '').trim())
    .filter(Boolean)
  return cols.length === 3 ? cols : null
}

function parseRowsFromSpeech(text) {
  const rowsMatch = text.match(/\btable(?:\s+with[^:]+)?\s*:\s*([^.?!]+)/i)
  if (!rowsMatch) return null
  const segments = rowsMatch[1]
    .split(/\s*(?:,|;\s*|\band\b)\s*/i)
    .map((s) => s.trim())
    .filter(Boolean)
  const parsed = []
  segments.forEach((seg) => {
    const pair = seg.match(/^(.+?)\s+(?:is|are|:|-|–)\s+(.+)$/i)
    if (pair) {
      let rawName = cleanLabel(pair[1])
      let num = String(parsed.length + 1).padStart(2, '0')
      const numPrefix = rawName.match(/^(\d{1,3})\s+(.+)$/)
      if (numPrefix) {
        num = numPrefix[1].padStart(2, '0')
        rawName = numPrefix[2].trim()
      }
      const statusRaw = cleanLabel(pair[2])
      const status = statusRaw.charAt(0).toUpperCase() + statusRaw.slice(1)
      if (rawName && status) {
        parsed.push([num, rawName, status])
      }
    }
  })
  return parsed.length > 0 ? parsed : null
}

function buildDocFromSpeech(text) {
  const cleaned = text.trim()
  if (!cleaned) return demoDoc
  if (cleaned === demoText) return demoDoc

  const titleMatch = cleaned.match(/\btitle(?:\s+this|\s+is|\s*:)\s+([^.?!]+)/i)
  const title = titleMatch ? cleanLabel(titleMatch[1]) : 'Voice Draft'

  const flow = parseFlowFromSpeech(cleaned) || []
  const columns = parseTableColumnsFromSpeech(cleaned) || defaultColumns
  const rows = parseRowsFromSpeech(cleaned) || []

  const sentences = cleaned
    .split(/(?<=[.?!])\s+/)
    .map((s) => s.trim())
    .filter(Boolean)

  const bodySentences = sentences.filter((s) => {
    if (titleMatch && s.toLowerCase().includes(titleMatch[0].toLowerCase())) return false
    if (/\b(?:flow\s*chart|flow)\b/i.test(s) && flow.length > 0) return false
    if (/\btable\b/i.test(s) && rows.length > 0) return false
    return true
  })

  const intro = bodySentences[0] || sentences[0] || cleaned
  const notes =
    bodySentences.length > 1 ? bodySentences.slice(1).join('\n') : bodySentences.length === 1 ? '' : cleaned

  return { title, intro, notes, flow, columns, rows }
}

function applySpeechToDoc(prev, text) {
  const cleaned = text.trim()
  if (!cleaned) return prev
  if (cleaned === demoText) return demoDoc

  const next = {
    ...prev,
    flow: [...prev.flow],
    columns: prev.columns ? [...prev.columns] : [...defaultColumns],
    rows: prev.rows.map((r) => [...r]),
  }

  const titleMatch = cleaned.match(/\btitle(?:\s+this|\s+is|\s*:)\s+([^.?!]+)/i)
  if (titleMatch) {
    next.title = cleanLabel(titleMatch[1])
  }

  const parsedFlow = parseFlowFromSpeech(cleaned)
  if (parsedFlow) {
    next.flow = parsedFlow
  }

  const parsedCols = parseTableColumnsFromSpeech(cleaned)
  if (parsedCols) {
    next.columns = parsedCols
  }

  const parsedRows = parseRowsFromSpeech(cleaned)
  if (parsedRows) {
    next.rows = parsedRows
  }

  next.notes = next.notes ? `${next.notes}\n${cleaned}` : cleaned
  return next
}

function countWords(text) {
  return (text || '').trim().split(/\s+/).filter(Boolean).length
}

const SUMMARY_STOPWORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'but', 'by', 'can', 'do', 'for', 'get', 'got', 'had',
  'has', 'her', 'him', 'his', 'how', 'its', 'let', 'may', 'new', 'not', 'now', 'off', 'old', 'our',
  'out', 'own', 'per', 'put', 'say', 'see', 'set', 'she', 'the', 'too', 'try', 'use', 'was', 'way',
  'who', 'why', 'yet', 'you',
  'about', 'above', 'after', 'again', 'against', 'along', 'also', 'among', 'around', 'because',
  'before', 'being', 'below', 'between', 'both', 'could', 'doing', 'down', 'during', 'each', 'early',
  'either', 'enough', 'every', 'first', 'from', 'further', 'getting', 'great', 'have', 'having',
  'here', 'hers', 'himself', 'into', 'just', 'like', 'made', 'main', 'make', 'making', 'many',
  'might', 'more', 'most', 'much', 'must', 'next', 'only', 'other', 'ours', 'over', 'part', 'past',
  'ready', 'same', 'several', 'shall', 'share', 'short', 'should', 'since', 'small', 'some', 'start',
  'starting', 'still', 'such', 'than', 'that', 'their', 'them', 'then', 'there', 'these', 'they',
  'this', 'those', 'three', 'through', 'time', 'times', 'toward', 'under', 'until', 'upon', 'very',
  'want', 'well', 'were', 'what', 'when', 'where', 'which', 'while', 'whom', 'will', 'with',
  'within', 'without', 'word', 'words', 'worth', 'would', 'your', 'untitled', 'section', 'status',
  'notes', 'table', 'flow', 'flowchart', 'title', 'draft', 'issue', 'guide', 'memo', 'plan',
  'planned', 'proposed', 'done', 'progress', 'open', 'close', 'end', 'day', 'week', 'weeks',
  'month', 'year', 'one', 'two', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'full',
  'percent',
])

function stemWord(word) {
  return word
    .replace(/(ings|ing|ers|ies|ied|tion|ion|ment|ness|able|ible|ly|ed|es|s)$/i, (m) =>
      m === 'ies' || m === 'ied' ? 'y' : '',
    )
    .replace(/[^a-z0-9]/g, '')
}

function tokenizeContent(text) {
  return (text.toLowerCase().match(/[a-z0-9][a-z0-9'-]*/g) || []).filter(
    (w) => w.length >= 3 && !SUMMARY_STOPWORDS.has(w) && !/^\d+$/.test(w),
  )
}

function splitSentences(text) {
  return (text || '')
    .split(/\n+/)
    .flatMap((para) => para.trim().split(/(?<=[.!?])\s+(?=[A-Z0-9])/))
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
}

function jaccardSimilarity(a, b) {
  const sa = new Set(a)
  const sb = new Set(b)
  if (!sa.size || !sb.size) return 0
  let inter = 0
  for (const x of sa) if (sb.has(x)) inter++
  return inter / (sa.size + sb.size - inter)
}

function extractKeywords(doc) {
  const segments = [
    ...splitSentences([doc.intro, doc.notes].filter(Boolean).join('\n')),
    ...doc.rows.map((r) => r[1]).filter(Boolean),
  ]
  const uni = new Map()
  const bi = new Map()

  for (const segment of segments) {
    const rawWords = (segment.toLowerCase().match(/[a-z0-9][a-z0-9%'-]*/g) || []).map((w) =>
      w.replace(/^'+|'+$/g, ''),
    )
    for (let i = 0; i < rawWords.length; i++) {
      const w = rawWords[i]
      if (w.length >= 3 && !SUMMARY_STOPWORDS.has(w) && !/^\d+$/.test(w)) {
        const k = stemWord(w) || w
        const prev = uni.get(k)
        uni.set(k, { count: (prev?.count || 0) + 1, label: prev?.label || w })
      }
      if (i + 1 < rawWords.length) {
        const a = rawWords[i]
        const b = rawWords[i + 1]
        if (
          a.length >= 3 &&
          b.length >= 3 &&
          !SUMMARY_STOPWORDS.has(a) &&
          !SUMMARY_STOPWORDS.has(b) &&
          !/^\d+$/.test(a) &&
          !/^\d+$/.test(b)
        ) {
          const key = `${a} ${b}`
          bi.set(key, (bi.get(key) || 0) + 1)
        }
      }
    }
  }

  const chosen = []
  const usedStems = new Set()
  for (const [phrase] of [...bi.entries()].sort((a, b) => b[1] - a[1])) {
    if (chosen.length >= 3) break
    const parts = phrase.split(' ').map(stemWord)
    if (parts.some((p) => usedStems.has(p))) continue
    chosen.push(phrase)
    parts.forEach((p) => usedStems.add(p))
  }

  const titleStems = new Set(tokenizeContent(doc.title).map(stemWord))
  for (const [k, v] of [...uni.entries()].sort((a, b) => b[1].count - a[1].count)) {
    if (chosen.length >= 4) break
    if (usedStems.has(k) || (chosen.length >= 2 && titleStems.has(k))) continue
    chosen.push(v.label)
    usedStems.add(k)
  }

  return chosen.map((phrase) => phrase.charAt(0).toUpperCase() + phrase.slice(1))
}

function summarizeDocument(doc) {
  if (
    doc.title === summaryDoc.title &&
    (doc.notes || '').trim() === summaryDoc.paragraphs.join('\n\n').trim()
  ) {
    const fullWords = countWords(summaryDoc.paragraphs.join(' '))
    const summaryWords = countWords(summaryDoc.summary)
    return {
      tldr: summaryDoc.summary,
      takeaways: summaryDoc.keyPoints,
      keywords: summaryDoc.keywords,
      fullWords,
      summaryWords,
      reductionPct: Math.round(((fullWords - summaryWords) / fullWords) * 100),
    }
  }

  const fullText = [
    doc.intro,
    doc.notes,
    doc.flow.join(' '),
    doc.rows.map((r) => `${r[1]} ${r[2]}`).join(' '),
  ]
    .join(' ')
    .trim()
  const fullWords = countWords(fullText)

  const sentences = splitSentences([doc.intro, doc.notes].filter(Boolean).join('\n'))
  const tf = new Map()
  const titleStems = new Set(tokenizeContent(doc.title).map(stemWord))

  for (const s of sentences) {
    for (const w of tokenizeContent(s)) {
      const k = stemWord(w) || w
      tf.set(k, (tf.get(k) || 0) + 1)
    }
  }
  const maxTf = Math.max(1, ...tf.values())

  const scored = sentences.map((text, idx) => {
    const toks = tokenizeContent(text).map((w) => stemWord(w) || w)
    const freqScore = toks.reduce((sum, k) => sum + (tf.get(k) || 0) / maxTf, 0) / Math.max(4, toks.length)
    const titleBoost = toks.some((k) => titleStems.has(k)) ? 0.15 : 0
    const metricBoost = /\d/.test(text) ? 0.2 : 0
    const positionBoost = idx === 0 ? 0.2 : idx === sentences.length - 1 ? 0.12 : 0
    const formatted = /[.!?]$/.test(text) ? text : `${text}.`
    return { idx, text: formatted, toks, score: freqScore + titleBoost + metricBoost + positionBoost }
  })

  const targetCount = sentences.length >= 4 ? 2 : 1
  const selected = []
  for (const candidate of [...scored].sort((a, b) => b.score - a.score)) {
    if (selected.length >= targetCount) break
    if (selected.every((item) => jaccardSimilarity(item.toks, candidate.toks) < 0.45)) {
      selected.push(candidate)
    }
  }
  selected.sort((a, b) => a.idx - b.idx)

  const tldr =
    selected.length > 0
      ? selected.map((item) => item.text).join(' ')
      : doc.title
        ? `${doc.title}.`
        : 'Add text or dictate to generate a summary.'

  const statusCounts = doc.rows.reduce((acc, row) => {
    const label = (row[2] || '').trim()
    if (!label) return acc
    const key = label.toLowerCase()
    acc[key] = acc[key] ? { label: acc[key].label, count: acc[key].count + 1 } : { label, count: 1 }
    return acc
  }, {})
  const statusSummary = Object.values(statusCounts)
    .map((item) => `${item.count} ${item.label.toLowerCase()}`)
    .join(' · ')

  const takeaways = []
  const selectedIdx = new Set(selected.map((s) => s.idx))
  const remainingBest = scored
    .filter((s) => !selectedIdx.has(s.idx))
    .sort((a, b) => b.score - a.score)[0]
  if (remainingBest) {
    const trimmed =
      remainingBest.text.length > 68
        ? `${remainingBest.text.slice(0, 65).trimEnd()}…`
        : remainingBest.text
    takeaways.push(trimmed)
  }
  if (doc.flow.length > 0) {
    takeaways.push(
      doc.flow.length > 4
        ? `Flow: ${doc.flow[0]} → ${doc.flow[1]} → … → ${doc.flow[doc.flow.length - 1]}`
        : `Flow: ${doc.flow.join(' → ')}`,
    )
  }
  if (statusSummary) {
    takeaways.push(`Table: ${statusSummary}`)
  }

  const summaryWords = countWords(tldr)
  const reductionPct = fullWords > 0 ? Math.max(0, Math.round(((fullWords - summaryWords) / fullWords) * 100)) : 0

  return {
    tldr,
    takeaways,
    keywords: extractKeywords(doc),
    statusSummary,
    fullWords,
    summaryWords,
    reductionPct,
  }
}

function useSpeech(onFinal) {
  const [state, setState] = useState('idle')
  const [live, setLive] = useState('')
  const [transcript, setTranscript] = useState('')
  const active = useRef(null)
  const callback = useRef(onFinal)
  callback.current = onFinal
  useEffect(
    () => () => {
      if (active.current) {
        active.current.onend = active.current.onerror = active.current.onresult = null
        active.current.abort()
      }
    },
    [],
  )
  function toggle() {
    if (state === 'processing') return
    if (active.current) {
      setState('processing')
      active.current.stop()
      return
    }
    const Speech = window.SpeechRecognition ?? window.webkitSpeechRecognition
    if (!Speech) {
      setState('error')
      return
    }
    const recognition = new Speech()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = 'en-US'
    let failed = false
    let captured = ''
    recognition.onresult = (event) => {
      let interim = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]
        const text = result[0].transcript.trim()
        if (result.isFinal) {
          captured = `${captured} ${text}`.trim()
          setTranscript((previous) => `${previous} ${text}`.trim())
        } else interim += `${text} `
      }
      setLive(interim.trim())
    }
    recognition.onerror = ({ error }) => {
      failed = true
      setState(['not-allowed', 'service-not-allowed'].includes(error) ? 'denied' : 'error')
    }
    recognition.onend = () => {
      active.current = null
      setLive('')
      if (captured) callback.current(captured)
      if (!failed) setState('idle')
    }
    try {
      recognition.start()
      active.current = recognition
      setState('listening')
    } catch {
      setState('error')
    }
  }
  return {
    state,
    transcript,
    live,
    toggle,
    sample: (text) => {
      setTranscript(text)
      setState('idle')
      callback.current(text)
    },
    setTranscriptText: (text) => {
      setTranscript(text)
      setLive('')
      setState('idle')
    },
    clear: () => {
      setTranscript('')
      setLive('')
    },
  }
}

function Reveal({ children, className = '', delay = 0 }) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      setVisible(true)
      return
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.14, rootMargin: '0px 0px -32px 0px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return (
    <div
      ref={ref}
      className={`reveal ${visible ? 'is-visible' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  )
}

function Wordmark() {
  return (
    <a href="#" className="group inline-flex min-h-11 items-center gap-2.5" aria-label="Steno home">
      <svg
        aria-hidden="true"
        width="34"
        height="34"
        viewBox="0 0 36 36"
        className="rounded-[10px] bg-indigo-ink text-sheet transition-transform duration-300 motion-safe:group-hover:-rotate-6 motion-safe:group-hover:scale-105"
      >
        <path
          d="M9 21h4l3-8 4 12 3-8h4M25 9v5m-2.5-2.5h5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="font-mark text-[32px] leading-none font-bold tracking-[-.08em]">
        steno<span className="text-indigo-ink">.</span>
      </span>
    </a>
  )
}

function Navbar() {
  const [menu, setMenu] = useState(false)
  const links = [
    ['#how', 'How it works'],
    ['#summary', 'Summary'],
    ['#walkthrough', 'Features'],
    ['#faq', 'FAQ'],
  ]
  return (
    <header className={`${frame} sticky top-0 z-20 pt-2 sm:pt-4 motion-safe:animate-arrive`}>
      <nav
        aria-label="Main navigation"
        className="flex min-h-[62px] items-center justify-between gap-3 rounded-full border border-rule bg-sheet/95 px-3 shadow-[0_3px_16px_#322d180e] backdrop-blur-md transition-shadow duration-300 hover:shadow-[0_6px_24px_#322d181a] sm:px-5"
      >
        <Wordmark />
        <div className="hidden items-center gap-5 md:flex lg:gap-8">
          {links.map(([href, label]) => (
            <a
              key={href}
              href={href}
              className="inline-flex min-h-11 items-center text-sm transition-colors hover:text-indigo-ink hover:underline underline-offset-4"
            >
              {label}
            </a>
          ))}
        </div>
        <div className="flex items-center gap-1.5 sm:gap-3">
          <a className={`${primary} group !px-3 sm:!px-5`} href="#editor">
            Open editor{' '}
            <span className="transition-transform duration-200 motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5">
              <Icon name="diagonal" size={16} />
            </span>
          </a>
          <button
            className="grid size-11 place-items-center rounded-full border border-rule transition-colors hover:bg-wash md:hidden"
            onClick={() => setMenu(!menu)}
            aria-label="Navigation menu"
            aria-expanded={menu}
            aria-controls="mobile-nav"
          >
            <Icon name="menu" />
          </button>
        </div>
      </nav>
      {menu && (
        <div
          id="mobile-nav"
          className="absolute right-5 top-full mt-2 grid min-w-48 rounded-2xl border border-rule bg-sheet p-2 shadow-lg motion-safe:animate-slide-down md:hidden"
        >
          {links.map(([href, label]) => (
            <a
              key={href}
              href={href}
              onClick={() => setMenu(false)}
              className="flex min-h-11 items-center rounded-xl px-3 transition-colors hover:bg-wash"
            >
              {label}
            </a>
          ))}
        </div>
      )}
    </header>
  )
}

function Wave({ className = '', active = false }) {
  return (
    <div aria-hidden="true" className={`flex h-9 items-center gap-1 ${className}`}>
      {[7, 11, 18, 10, 24, 32, 15, 24, 12, 19, 9, 15, 6].map((height, index) => (
        <i
          key={index}
          className={`w-0.5 rounded-full bg-current ${active ? 'motion-safe:animate-signal' : ''}`}
          style={{ height, animationDelay: `${-((index * 137) % 820)}ms` }}
        />
      ))}
    </div>
  )
}

function MicButton({ state, onClick }) {
  const listening = state === 'listening'
  return (
    <button
      type="button"
      disabled={state === 'processing'}
      aria-label={listening ? 'Stop dictation' : 'Start dictation'}
      aria-pressed={listening}
      onClick={onClick}
      className={`relative grid size-12 shrink-0 place-items-center rounded-full border text-white transition-colors ${listening ? 'border-[#803a48] bg-[#803a48]' : 'border-indigo-ink bg-indigo-ink hover:bg-[#414394]'}`}
    >
      {listening && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full border border-current motion-safe:animate-ripple"
        />
      )}
      <Icon name={listening ? 'stop' : 'mic'} size={23} />
    </button>
  )
}

function Flowchart({ steps, compact = false, animate = false }) {
  if (!steps || steps.length === 0) return null
  return (
    <ol
      aria-label="Process flowchart"
      className={`flex flex-col items-stretch sm:flex-row sm:flex-wrap sm:items-center ${compact ? 'gap-1.5 sm:gap-2' : 'gap-2 sm:gap-2.5'}`}
    >
      {steps.map((label, index) => {
        const isFirst = index === 0
        const isLast = index === steps.length - 1
        const nodeTone = isFirst
          ? 'border-indigo-ink bg-indigo-ink text-sheet'
          : isLast
            ? 'border-indigo-ink/50 bg-apricot text-ink'
            : 'border-rule bg-wash/60 text-ink'
        return (
          <li
            key={`${label}-${index}`}
            className={`flex flex-col items-center sm:flex-row ${compact ? 'gap-1.5 sm:gap-2' : 'gap-2 sm:gap-2.5'} ${animate ? 'motion-safe:animate-arrive' : ''}`}
            style={animate ? { animationDelay: `${120 + index * 110}ms` } : undefined}
          >
            <div
              className={`flex w-full min-w-0 items-center justify-center gap-2 rounded-xl border text-center font-bold shadow-[0_2px_0_#302d6218] sm:w-auto ${compact ? 'px-2.5 py-1.5 text-xs' : 'px-3.5 py-2.5 text-sm'} ${nodeTone}`}
            >
              <span
                className={`inline-grid size-5 shrink-0 place-items-center rounded-full text-[10px] font-bold ${isFirst ? 'bg-sheet/20 text-sheet' : 'bg-sheet/90 text-indigo-ink'}`}
              >
                {index + 1}
              </span>
              <span className="break-words">{label}</span>
            </div>
            {!isLast && (
              <span aria-hidden="true" className="text-indigo-ink">
                <span className="inline-flex sm:hidden">
                  <Icon name="arrowDown" size={compact ? 14 : 16} />
                </span>
                <span className="hidden sm:inline-flex">
                  <Icon name="arrow" size={compact ? 14 : 16} />
                </span>
              </span>
            )}
          </li>
        )
      })}
    </ol>
  )
}

const glyphs = [
  ['quote', 'left-[7%] top-[65%]', -17, 'bg-indigo-ink text-sheet'],
  ['lines', 'left-[19%] top-[41%]', -12, 'bg-sheet text-ink'],
  ['wave', 'left-[33%] top-[25%]', -10, 'bg-apricot text-ink'],
  ['page', 'left-1/2 top-[19%]', 6, 'bg-indigo-ink text-sheet'],
  ['table', 'left-[67%] top-[25%]', 9, 'bg-sheet text-ink'],
  ['flow', 'left-[81%] top-[41%]', 13, 'bg-wash text-indigo-ink'],
  ['spark', 'left-[93%] top-[65%]', 16, 'bg-ink text-sheet'],
]

function MicArtwork({ state, onClick }) {
  const listening = state === 'listening'
  return (
    <div className="relative mx-auto w-full max-w-[748px] pt-3">
      <div className="relative h-[202px] sm:h-[266px]">
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full text-indigo-ink/30"
          viewBox="0 0 748 266"
          preserveAspectRatio="none"
          fill="none"
        >
          <path d="M24 196Q374-87 724 196M11 221Q374-65 737 221M374 3v243" stroke="currentColor" strokeDasharray="3 5" />
          <path d="M15 214h19m-9-9v18m689-9h19m-10-9v18" stroke="currentColor" />
        </svg>
        {glyphs.map(([name, pos, angle, color], index) => (
          <span
            key={name}
            aria-hidden="true"
            className={`absolute -translate-1/2 motion-safe:animate-key-in ${pos}`}
            style={{ animationDelay: `${160 + Math.abs(3 - index) * 75}ms` }}
          >
            <span
              className={`block ${index % 2 === 0 ? 'motion-safe:animate-float' : 'motion-safe:animate-float-slow'}`}
              style={{ animationDelay: `${index * 0.45}s` }}
            >
              <span
                className={`grid size-9 place-items-center rounded-[9px] border border-ink/25 shadow-[0_4px_0_#29252822,0_7px_12px_#29252816] transition-transform duration-300 sm:size-[54px] sm:rounded-xl ${color}`}
                style={{ rotate: `${angle}deg` }}
              >
                <Icon name={name} size={22} />
              </span>
            </span>
          </span>
        ))}
        <div className="absolute left-1/2 top-[39%] -translate-x-1/2">
          <div className="relative motion-safe:animate-key-in" style={{ animationDelay: '230ms' }}>
            {listening ? (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[25px] border-2 border-[#803a48] motion-safe:animate-ripple"
              />
            ) : (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -inset-2 rounded-[30px] border border-indigo-ink/25 motion-safe:animate-pulse-soft"
              />
            )}
            <button
              type="button"
              disabled={state === 'processing'}
              aria-label={listening ? 'Stop dictation' : 'Start dictation'}
              aria-pressed={listening}
              onClick={onClick}
              className="relative grid size-[92px] place-items-center rounded-[22px] border border-[#8d83a3] bg-linear-to-br from-[#f0eaf7] to-[#c8bbd9] p-2 text-indigo-ink shadow-[0_7px_0_#817395,0_10px_0_#302d62,0_15px_25px_#302d6238] transition-[transform,box-shadow] duration-200 motion-safe:hover:-translate-y-1.5 motion-safe:hover:scale-[1.03] motion-safe:active:translate-y-[6px] motion-safe:active:scale-100 active:shadow-[0_3px_0_#302d62] sm:size-[122px] sm:rounded-[27px] sm:p-2.5"
            >
              <span className="flex size-full flex-col items-center justify-center gap-1 rounded-[14px] border border-white/80 bg-linear-to-br from-sheet to-[#e4daeb] shadow-[inset_0_0_0_1px_#302d621a] sm:rounded-[19px]">
                <Icon name={listening ? 'stop' : 'mic'} size={31} />
                <span className="text-xs font-bold tracking-[.13em]">
                  {listening ? 'STOP' : state === 'processing' ? 'WAIT' : 'DICTATE'}
                </span>
              </span>
            </button>
          </div>
        </div>
      </div>
      <p role="status" className="flex min-h-6 items-center justify-center gap-2 text-center text-sm font-bold text-indigo-ink">
        <span className={`size-2 shrink-0 rounded-full ${listening ? 'bg-[#803a48] motion-safe:animate-pulse' : 'bg-indigo-ink'}`} />
        {listening || state !== 'idle' ? micLabels[state] : 'Press to try dictation'}
      </p>
      {(state === 'denied' || state === 'error') && (
        <p className="mx-auto mt-2 max-w-sm text-center text-sm text-muted">
          {state === 'denied'
            ? 'Allow microphone access in desktop Chrome or your phone browser, or play the sample below.'
            : 'Live speech isn’t available in this browser right now. Play the sample below or open the editor.'}
        </p>
      )}
    </div>
  )
}

function SectionTitle({ label, children, description }) {
  return (
    <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
      <p className={`${kicker} mb-4`}>{label}</p>
      <h2 className="font-type text-[clamp(2rem,5vw,3.7rem)] leading-[1.08] tracking-[-.06em]">{children}</h2>
      {description && <p className="mx-auto mt-4 max-w-lg text-base leading-relaxed text-muted">{description}</p>}
    </div>
  )
}

const steps = [
  ['mic', 'Speak freely', 'Start with a spoken thought, not a blank sheet.'],
  ['page', 'Structured on paper', 'Your words become text, flowcharts, and tables.'],
  ['spark', 'Summarize clearly', 'Distill long drafts into crisp key takeaways.'],
  ['download', 'Export cleanly', 'Save your paper-themed page as PDF or JPEG.'],
]

const faq = [
  [
    'Do I have to use a microphone?',
    'No. You can type directly on the paper sheet, edit flowchart steps and table rows by hand, or play the sample to see how Steno works.',
  ],
  [
    'Which browsers and devices work best?',
    'Steno is online-only and built for desktop Chrome as the main target, while staying responsive on phones for reading and quick dictation.',
  ],
  [
    'What kinds of charts does Steno create?',
    'Steno creates clean process flowcharts — connected step-by-step diagrams — alongside structured text and tables on a paper-themed page.',
  ],
  [
    'How does the summary feature work?',
    'Steno uses NLP to condense long documents into a concise summary with extracted key points and terms. See the sample research memo in section 03 or click Summarize inside the editor.',
  ],
  [
    'Where are my drafts saved?',
    'In this UI prototype, drafts stay in the current browser session. Cloud sign-in and cross-device saving are planned, so export anything you want to keep.',
  ],
  [
    'How do I export my document?',
    'Choose JPEG to download a high-resolution image with your paper theme, flowchart, and table — or choose PDF and select "Save as PDF" in your browser print dialog.',
  ],
]

function SpeechDemo({ speech, dictation, loadSample, loadDictation }) {
  const [phase, setPhase] = useState('ready')
  const [count, setCount] = useState(0)
  const playing = phase === 'playing' && speech.state !== 'listening'

  useEffect(() => {
    if (!playing) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPhase('done')
      return
    }
    const words = demoText.split(' ').length
    const start = performance.now()
    let frameId = 0
    const tick = (now) => {
      const ratio = Math.min(1, (now - start) / 2100)
      setCount(Math.floor(ratio * words))
      if (ratio === 1) setPhase('done')
      else frameId = requestAnimationFrame(tick)
    }
    frameId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameId)
  }, [playing])

  const sampleVisible = phase === 'done' && speech.state !== 'listening'
  const usingLive = Boolean(dictation) && !sampleVisible && phase !== 'playing'
  const outputDoc = usingLive ? buildDocFromSpeech(dictation) : demoDoc
  const spoken = playing
    ? demoText.split(' ').slice(0, count).join(' ')
    : speech.live || (usingLive ? dictation : demoText)

  return (
    <section id="demo" className="scroll-mt-20 bg-desk py-13 text-sheet sm:py-[72px]">
      <div className={frame}>
        <Reveal>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-5 border-b border-[#5e566c] pb-5">
            <div>
              <p className={`${kicker} !text-[#dbcaef]`}>01 / The live desk</p>
              <h2 className="mt-3 font-type text-3xl tracking-[-.055em] sm:text-5xl">Exact words in. Structured page out.</h2>
            </div>
            <button
              disabled={playing || speech.state === 'listening' || speech.state === 'processing'}
              className={`${pill} border-[#8a7a9b] text-sheet hover:bg-[#3d374b] disabled:cursor-not-allowed`}
              onClick={() => {
                setCount(0)
                setPhase('playing')
              }}
            >
              <Icon name="play" size={16} />
              {phase === 'done' ? 'Replay sample' : 'Play sample'}
            </button>
          </div>
        </Reveal>
        <div className="grid gap-3 md:grid-cols-[.9fr_auto_1.1fr] md:items-stretch md:gap-4">
          <Reveal delay={80} className="flex min-w-0">
            <div className="w-full min-w-0 rounded-2xl border border-[#655b75] bg-[#34303f] p-5 transition-colors duration-300 hover:border-[#8a7a9b] sm:p-7">
              <p className="flex items-center gap-2 text-sm font-bold tracking-[.13em] text-[#e1d4ef] uppercase">
                <Icon name="wave" /> Speech input
              </p>
              <Wave active={playing || speech.state === 'listening'} className="my-3 text-[#e1c9f2]" />
              <blockquote className="min-h-[7rem] break-words text-sm leading-relaxed text-sheet sm:text-base">
                {spoken ? (
                  <>
                    “{spoken}
                    {(playing || speech.state === 'listening') && (
                      <span
                        aria-hidden="true"
                        className="ml-0.5 inline-block h-[1em] w-[2px] align-middle bg-[#e1c9f2] motion-safe:animate-cursor-blink"
                      />
                    )}
                    ”
                  </>
                ) : (
                  'Waiting for speech…'
                )}
              </blockquote>
              <div aria-hidden="true" className="mt-4 h-0.5 bg-[#615572]">
                {playing && <div className="h-full origin-left bg-[#ddbfed] motion-safe:animate-[progress_2.1s_linear_both]" />}
              </div>
              <p className="mt-3 text-xs text-[#cfc2dd]">
                {usingLive
                  ? 'Showing your live dictated words.'
                  : 'Try: “Title this Plan. Flowchart from Idea to Build. Table with columns No., Task, and Status: 01 Design is done.”'}
              </p>
            </div>
          </Reveal>
          <div className="grid place-items-center">
            <span
              className={`grid size-10 place-items-center rounded-full border border-[#8a7a9b] bg-desk text-[#e1d4ef] transition-transform duration-300 ${playing ? 'border-[#ddbfed] text-[#ddbfed] motion-safe:animate-nudge-x' : ''}`}
            >
              <span className="rotate-90 md:rotate-0">
                <Icon name="arrow" />
              </span>
            </span>
          </div>
          <Reveal delay={160} className="flex min-w-0">
            <div className="w-full min-w-0 rounded-2xl border border-rule bg-sheet p-5 text-ink shadow-[0_8px_0_#100c1e50] transition-transform duration-300 motion-safe:hover:-translate-y-0.5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className={`${kicker} flex items-center gap-2`}>
                  <Icon name="page" size={18} /> Document output
                </p>
                <span className="rounded-full bg-wash px-2.5 py-0.5 text-xs font-bold text-indigo-ink">
                  {usingLive ? 'Live match' : 'Sample match'}
                </span>
              </div>
              {playing ? (
                <p className="my-6 min-h-[10rem] border-y border-dashed border-rule py-6 text-muted motion-safe:animate-pulse">
                  Structuring your speech into text, flowchart, and table…
                </p>
              ) : (
                <div key={`${phase}-${usingLive ? dictation : 'sample'}`} className="mt-4 space-y-4 motion-safe:animate-pop-in">
                  <div>
                    <h3 className="break-words font-type text-2xl sm:text-3xl">{outputDoc.title}</h3>
                    <p className="mt-1 break-words text-sm leading-relaxed text-muted">{outputDoc.intro}</p>
                    {outputDoc.notes && usingLive && (
                      <p className="mt-2 break-words whitespace-pre-wrap text-sm leading-relaxed text-ink">
                        {outputDoc.notes}
                      </p>
                    )}
                  </div>
                  {outputDoc.flow.length > 0 && (
                    <div className="rounded-xl border border-rule bg-paper p-3">
                      <p className="mb-2 flex items-center gap-1.5 text-xs font-bold tracking-[.12em] text-indigo-ink uppercase">
                        <Icon name="flow" size={14} /> Flowchart
                      </p>
                      <Flowchart steps={outputDoc.flow} compact animate />
                    </div>
                  )}
                  {outputDoc.rows.length > 0 && (
                    <div className="overflow-x-auto rounded-xl border border-rule bg-paper">
                      <table className="w-full min-w-[260px] border-collapse text-left text-xs">
                        <thead className="bg-wash text-indigo-ink">
                          <tr>
                            {(outputDoc.columns || defaultColumns).map((col, idx) => (
                              <th key={`${col}-${idx}`} scope="col" className={idx === 0 ? 'w-12 px-2.5 py-2' : 'px-2.5 py-2'}>
                                {col}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {outputDoc.rows.map(([num, name, status]) => (
                            <tr key={`${num}-${name}`} className="border-t border-rule">
                              <td className="px-2.5 py-1.5 text-muted">{num}</td>
                              <td className="px-2.5 py-1.5 font-bold">{name}</td>
                              <td className="px-2.5 py-1.5 text-muted">{status}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  <a
                    href="#editor"
                    onClick={() => (usingLive ? loadDictation(dictation) : loadSample())}
                    className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-indigo-ink hover:underline"
                  >
                    Open this document in editor <Icon name="diagonal" size={16} />
                  </a>
                </div>
              )}
            </div>
          </Reveal>
        </div>
        <p role="status" className="mt-4 min-h-5 text-sm text-[#e1d4ef]">
          {playing
            ? 'Transcribing sample speech into matching sections…'
            : usingLive
              ? 'Matched your live dictation into the document preview.'
              : sampleVisible
                ? 'Sample complete — every section matches the speech input above.'
                : 'Play the sample or press the dictation key above to speak your own.'}
        </p>
      </div>
    </section>
  )
}

function Process() {
  const [step, setStep] = useState(0)
  const [icon, title, description] = steps[step]
  const detail = [
    'Say your idea naturally in desktop Chrome or on your phone. Mention a title or flowchart steps and Steno structures them.',
    'Every note lands on a calm paper-themed sheet with clear headings, connected flowcharts, and tidy tables.',
    'Use Summarize anytime to condense text, flowchart steps, and table statuses into quick key takeaways.',
    'Export the exact paper document — theme, flowchart, and table included — as a PDF or JPEG image.',
  ]
  return (
    <section id="how" className="scroll-mt-24 border-y border-rule bg-sheet/55 py-16 sm:py-20">
      <div className={frame}>
        <Reveal>
          <SectionTitle label="02 / The process">Four steps from speech to paper.</SectionTitle>
        </Reveal>
        <div className="mx-auto grid max-w-[860px] items-center gap-7 sm:grid-cols-2 sm:gap-14">
          <Reveal delay={80}>
            <div className="relative mx-auto aspect-square w-full max-w-[310px]">
              <div
                aria-hidden="true"
                className="absolute inset-[16%] rounded-full border border-dashed border-indigo-ink/60 motion-safe:animate-orbit-spin"
              />
              <div aria-hidden="true" className="absolute inset-[22%] rounded-full border border-rule" />
              <div className="absolute top-1/2 left-1/2 grid size-20 -translate-1/2 place-items-center rounded-[20px] border border-rule bg-wash text-indigo-ink shadow-[0_5px_0_#302d6220] transition-transform duration-300">
                <span key={step} className="motion-safe:animate-key-in">
                  <Icon name={icon} size={34} />
                </span>
              </div>
              {steps.map(([name, label], index) => (
                <button
                  key={label}
                  aria-label={`Step ${index + 1}: ${label}`}
                  aria-pressed={step === index}
                  onClick={() => setStep(index)}
                  className={`absolute grid size-14 -translate-1/2 place-items-center rounded-2xl border transition-[background-color,border-color,transform,box-shadow] duration-200 motion-safe:hover:scale-110 ${['top-[16%] left-1/2', 'top-1/2 left-[84%]', 'top-[84%] left-1/2', 'top-1/2 left-[16%]'][index]} ${index === step ? 'scale-110 border-indigo-ink bg-indigo-ink text-sheet shadow-[0_6px_14px_#302d6233]' : 'border-rule bg-sheet text-indigo-ink hover:bg-apricot'}`}
                >
                  <Icon name={name} size={23} />
                </button>
              ))}
            </div>
          </Reveal>
          <Reveal delay={160}>
            <div className="min-w-0 rounded-2xl border border-rule bg-sheet p-6 shadow-[0_4px_16px_#302d620d] transition-shadow duration-300 hover:shadow-[0_8px_24px_#302d6218] sm:min-h-[238px] sm:p-8">
              <div key={step} className="motion-safe:animate-arrive">
                <p className={kicker}>Step 0{step + 1} of 04</p>
                <h3 className="mt-3 font-type text-3xl">{title}</h3>
                <p className="mt-2 font-bold">{description}</p>
                <p className="mt-2 leading-relaxed text-muted">{detail[step]}</p>
              </div>
              <button
                onClick={() => setStep((step + 1) % steps.length)}
                className="group mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-indigo-ink hover:underline"
              >
                {step === 3 ? 'Back to step one' : 'Next step'}{' '}
                <span className="transition-transform duration-200 motion-safe:group-hover:translate-x-1">
                  <Icon name="arrow" size={16} />
                </span>
              </button>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

function SummaryShowcase({ onTryInEditor }) {
  const fullWords = countWords(summaryDoc.paragraphs.join(' '))
  const summaryWords = countWords(summaryDoc.summary)
  const reductionPct = Math.round(((fullWords - summaryWords) / fullWords) * 100)
  return (
    <section id="summary" className="scroll-mt-24 bg-wash py-12 text-ink sm:py-16">
      <div className={frame}>
        <Reveal>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className={kicker}>03 / Summary</p>
              <h2 className="mt-2 font-type text-3xl leading-tight tracking-[-.05em] sm:text-5xl">
                Long text. <span className="text-indigo-ink">Short version.</span>
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold tracking-[.06em] text-indigo-ink uppercase">
              <span className="rounded-full border border-[#b9b1ce] bg-sheet/80 px-3 py-1">
                {fullWords} → {summaryWords} words
              </span>
              <span className="rounded-full border border-[#b9b1ce] bg-sheet/80 px-3 py-1">
                {reductionPct}% shorter
              </span>
            </div>
          </div>
        </Reveal>
        <div className="grid items-stretch gap-4 md:grid-cols-2">
          <Reveal delay={60} className="flex min-w-0">
            <div className="flex w-full min-w-0 flex-col rounded-2xl border border-rule bg-sheet p-4 text-ink shadow-[0_5px_0_#302d6218,0_12px_24px_#302d6212] sm:p-5">
              <div className="flex items-center justify-between gap-2 border-b border-rule pb-2.5">
                <p className="text-xs font-bold tracking-[.14em] text-indigo-ink uppercase">
                  Original · <span className="text-ink">{summaryDoc.title}</span>
                </p>
                <span className="shrink-0 rounded-full bg-paper px-2 py-0.5 text-[11px] font-bold text-muted">
                  {fullWords} words
                </span>
              </div>
              <div className="mt-3 flex-1 space-y-2.5 rounded-xl border border-rule bg-paper p-3.5 text-sm leading-relaxed text-ink">
                {summaryDoc.paragraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
            </div>
          </Reveal>
          <Reveal delay={120} className="flex min-w-0">
            <div className="flex w-full min-w-0 flex-col rounded-2xl border border-indigo-ink/40 bg-sheet p-4 text-ink shadow-[0_5px_0_#302d6224,0_12px_24px_#302d6214] sm:p-5">
              <div className="flex items-center justify-between gap-2 border-b border-rule pb-2.5">
                <p className="flex items-center gap-1.5 text-xs font-bold tracking-[.14em] text-indigo-ink uppercase">
                  <Icon name="spark" size={14} /> Summary
                </p>
                <span className="shrink-0 rounded-full bg-wash px-2 py-0.5 text-[11px] font-bold text-indigo-ink">
                  {reductionPct}% shorter
                </span>
              </div>
              <div className="mt-3 flex-1 space-y-3">
                <p className="rounded-xl border border-[#b9b1ce] bg-wash/60 p-3 text-sm leading-relaxed text-ink">
                  {summaryDoc.summary}
                </p>
                <ul className="space-y-1.5 text-sm text-muted">
                  {summaryDoc.keyPoints.map((point, idx) => (
                    <li key={`${point}-${idx}`} className="flex items-start gap-2">
                      <span className="mt-2 size-1.5 shrink-0 rounded-full bg-indigo-ink" aria-hidden="true" />
                      <span className="break-words">{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-rule pt-2.5">
                <div className="flex flex-wrap gap-1.5">
                  {summaryDoc.keywords.map((term) => (
                    <span
                      key={term}
                      className="rounded-full border border-rule bg-paper px-2 py-0.5 text-[11px] font-bold text-ink"
                    >
                      {term}
                    </span>
                  ))}
                </div>
                <a
                  href="#editor"
                  onClick={onTryInEditor}
                  className="inline-flex min-h-9 shrink-0 items-center gap-1.5 text-xs font-bold text-indigo-ink hover:underline"
                >
                  Open in editor <Icon name="diagonal" size={14} />
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

const featureScenes = [
  {
    icon: 'page',
    label: 'Paper documents',
    title: 'From spoken words to a clean page',
    cue: '“Title this Slow Morning Issue. It’s a calm guide for our first edition.”',
    kind: 'blocks',
    blocks: [
      ['Heading', 'Slow Morning Issue'],
      ['Intro', 'A calm guide for our first edition.'],
      ['Paper themes', 'Cream · Ruled notebook · Typewriter'],
    ],
    live: true,
  },
  {
    icon: 'flow',
    label: 'Flowcharts',
    title: 'Turn steps into a flowchart',
    cue: '“Map a flowchart from Outline to Draft to Review to Publish.”',
    kind: 'flow',
    flow: ['Outline', 'Draft', 'Review', 'Publish'],
    note: 'Edit any step label, reorder, or add new nodes directly inside the paper document.',
    live: true,
  },
  {
    icon: 'table',
    label: 'Tables',
    title: 'Keep details in crisp rows',
    cue: '“Add a table with columns No., Section, and Status: 01 Opening Letter is drafted, 02 Three Picks is in progress, and 03 Weekend Prompt is planned.”',
    kind: 'table',
    columns: ['No.', 'Section', 'Status'],
    rows: [
      ['01', 'Opening Letter', 'Drafted'],
      ['02', 'Three Picks', 'In progress'],
      ['03', 'Weekend Prompt', 'Planned'],
    ],
    live: true,
  },
  {
    icon: 'spark',
    label: 'Document summary',
    title: 'Turn long text into a summary',
    cue: '“Summarize this report and highlight the key points.”',
    kind: 'blocks',
    blocks: [
      ['Original document', summaryDoc.paragraphs[0]],
      ['Summary', summaryDoc.summary],
      ['Key terms', summaryDoc.keywords.join(' · ')],
    ],
    live: true,
  },
  {
    icon: 'download',
    label: 'Export',
    title: 'Take your page with you',
    cue: 'Export your paper theme, text, flowchart diagram, and table together.',
    kind: 'blocks',
    blocks: [
      ['PDF', 'Save directly via your browser’s print dialog'],
      ['JPEG', 'Download a full paper-themed image with rendered flowchart & table'],
    ],
    live: true,
  },
  {
    icon: 'page',
    label: 'Saved documents',
    title: 'Pick up where you left off',
    cue: 'Sign in online to access your saved drafts across desktop Chrome and phone.',
    kind: 'blocks',
    blocks: [
      ['Online workspace', 'Slow Morning Issue · Last edited today'],
      ['Availability', 'Account sign-in and cloud sync are planned; this UI prototype keeps drafts in your session.'],
    ],
    live: false,
  },
]

function FeatureWalkthrough() {
  const [index, setIndex] = useState(0)
  const [replay, setReplay] = useState(0)
  const scene = featureScenes[index]
  return (
    <section id="walkthrough" className={`${frame} scroll-mt-24 py-16 sm:py-20`}>
      <Reveal>
        <SectionTitle
          label="04 / Feature walkthrough"
          description="Explore every core Steno feature. Planned cloud features are clearly labeled."
        >
          Built around how you think.
        </SectionTitle>
      </Reveal>
      <Reveal delay={100}>
        <div className="grid items-start gap-4 lg:grid-cols-[270px_minmax(0,1fr)]">
          <ol aria-label="Walkthrough scenes" className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-1">
            {featureScenes.map(({ icon, label }, step) => (
              <li key={label}>
                <button
                  type="button"
                  aria-pressed={step === index}
                  aria-controls="feature-scene"
                  onClick={() => {
                    setIndex(step)
                    setReplay((value) => value + 1)
                  }}
                  className={`flex min-h-12 w-full items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-sm font-bold transition-[background-color,border-color,transform,box-shadow] duration-200 sm:px-3 ${step === index ? 'border-indigo-ink bg-indigo-ink text-sheet shadow-[0_4px_12px_#302d6229] motion-safe:lg:translate-x-1' : 'border-rule bg-sheet hover:bg-wash motion-safe:lg:hover:translate-x-0.5'}`}
                >
                  <Icon name={icon} size={17} />
                  <span>{label}</span>
                </button>
              </li>
            ))}
          </ol>
          <article
            id="feature-scene"
            className="min-w-0 rounded-2xl border border-[#534b65] bg-desk p-4 text-sheet shadow-[0_8px_0_#302d6218] sm:p-7"
          >
            <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[#61586f] pb-3">
              <p role="status" className="text-sm font-bold tracking-[.1em] text-[#e1d4ef] uppercase">
                Scene 0{index + 1} / 0{featureScenes.length}{' '}
                <span className="ml-2 rounded-full bg-wash px-2 py-0.5 text-xs text-indigo-ink">
                  {scene.live ? 'Interactive' : 'Planned'}
                </span>
              </p>
              <button
                type="button"
                className={`${pill} border-[#8a7a9b] hover:bg-[#3d374b]`}
                onClick={() => setReplay((value) => value + 1)}
              >
                <Icon name="redo" size={16} /> Replay scene
              </button>
            </header>
            <div key={`${index}-${replay}`} className="mt-5 grid gap-4 md:grid-cols-[.85fr_1.15fr]">
              <div className="min-w-0 rounded-xl border border-[#655b75] bg-[#34303f] p-4 motion-safe:animate-arrive sm:p-5">
                <span className="inline-flex items-center gap-2 text-sm font-bold uppercase text-[#e1d4ef]">
                  <Icon name={scene.icon} size={17} /> The prompt
                </span>
                <h3 className="mt-4 font-type text-2xl">{scene.title}</h3>
                <p className="mt-3 leading-relaxed">{scene.cue}</p>
              </div>
              <div className="min-w-0 space-y-3 rounded-xl border border-rule bg-sheet p-4 text-ink sm:p-5">
                <p className={kicker}>On the paper</p>
                {scene.kind === 'flow' && (
                  <div className="space-y-3 rounded-lg border border-rule bg-paper p-3.5 motion-safe:animate-arrive">
                    <Flowchart steps={scene.flow} animate />
                    <p className="text-xs leading-relaxed text-muted">{scene.note}</p>
                  </div>
                )}
                {scene.kind === 'table' && (
                  <div className="overflow-x-auto rounded-lg border border-rule bg-paper motion-safe:animate-arrive">
                    <table className="w-full min-w-[260px] border-collapse text-left text-sm">
                      <thead className="bg-wash text-indigo-ink">
                        <tr>
                          {(scene.columns || defaultColumns).map((col, idx) => (
                            <th key={`${col}-${idx}`} scope="col" className={idx === 0 ? 'w-12 p-2.5' : 'p-2.5'}>
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {scene.rows.map(([num, name, status]) => (
                          <tr key={num} className="border-t border-rule">
                            <td className="p-2.5 text-muted">{num}</td>
                            <td className="p-2.5 font-bold">{name}</td>
                            <td className="p-2.5 text-muted">{status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {scene.kind === 'blocks' &&
                  scene.blocks.map(([label, value], step) => (
                    <div
                      key={label}
                      className="rounded-lg border border-rule bg-paper px-3 py-2.5 motion-safe:animate-arrive"
                      style={{ animationDelay: `${140 + step * 150}ms` }}
                    >
                      <p className="text-sm font-bold text-indigo-ink">{label}</p>
                      <p className="mt-1 break-words text-sm leading-relaxed text-muted">{value}</p>
                    </div>
                  ))}
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              {scene.live ? (
                <a href="#editor" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[#e1d4ef] underline">
                  Try it in the editor <Icon name="diagonal" size={15} />
                </a>
              ) : (
                <span className="text-sm text-[#e1d4ef]">Coming when user accounts are connected.</span>
              )}
              <button
                type="button"
                className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-sheet hover:underline"
                onClick={() => setIndex((value) => (value + 1) % featureScenes.length)}
              >
                {index === featureScenes.length - 1 ? 'Back to scene one' : 'Next scene'} <Icon name="arrow" size={16} />
              </button>
            </div>
          </article>
        </div>
      </Reveal>
    </section>
  )
}

function Landing({ onLoadDoc }) {
  const [dictation, setDictation] = useState('')
  const speech = useSpeech((text) => {
    setDictation(text)
    onLoadDoc(buildDocFromSpeech(text))
  })
  return (
    <>
      <Navbar />
      <main>
        <section
          aria-labelledby="hero-heading"
          className="relative isolate overflow-hidden border-b border-rule bg-[radial-gradient(ellipse_at_50%_100%,#ddd1ed_0%,transparent_60%)] text-center"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 opacity-[.27] [background-image:radial-gradient(#66547455_0.7px,transparent_0.7px)] [background-size:5px_5px] [mask-image:linear-gradient(transparent,black)]"
          />
          <div className={`${frame} relative pt-9 pb-6 sm:pt-12 sm:pb-7`}>
            <p className={`${kicker} inline-flex items-center gap-2 motion-safe:animate-arrive`}>
              <Icon name="spark" size={15} /> Paper-themed voice documents
            </p>
            <div className="relative mx-auto mt-4 w-fit max-w-full px-4 sm:px-9">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-[11%] bottom-[10%] border border-dashed border-indigo-ink/30"
              >
                <span className="absolute -top-3 -left-1 text-indigo-ink">+</span>
                <span className="absolute -right-1 -bottom-3 text-indigo-ink">+</span>
              </div>
              <h1
                id="hero-heading"
                className="relative font-mark text-[clamp(5.3rem,15.2vw,13rem)] leading-[.88] font-semibold tracking-[-.085em] text-indigo-ink motion-safe:animate-arrive"
                style={{ animationDelay: '55ms' }}
              >
                Steno<span className="text-[#8872a1]">.</span>
              </h1>
              <span
                aria-hidden="true"
                className="absolute top-[22%] -right-13 hidden -rotate-9 rounded-lg border border-rule bg-apricot p-2.5 text-ink shadow-[0_3px_0_#302d6230] motion-safe:animate-float-slow sm:block"
              >
                <Icon name="wave" size={25} />
              </span>
            </div>
            <div className="mt-5 motion-safe:animate-arrive" style={{ animationDelay: '125ms' }}>
              <p className="mx-auto w-fit border-y border-rule bg-sheet/55 px-2 py-2 font-type text-[clamp(1.42rem,4.65vw,3.7rem)] leading-[1.12] tracking-[-.065em] sm:px-6">
                Speak freely. <em className="font-normal text-indigo-ink">Read on paper.</em>
              </p>
              <p className="mx-auto mt-4 max-w-[510px] text-base leading-relaxed text-muted">
                Dictate in your browser and get a structured paper document with text, flowcharts, and tables — ready to
                summarize and export.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                <a className={primary} href="#editor">
                  Open editor <Icon name="arrow" size={17} />
                </a>
                <a className={secondary} href="#demo">
                  <Icon name="play" size={16} /> See the demo
                </a>
              </div>
            </div>
            <MicArtwork state={speech.state} onClick={speech.toggle} />
            <div
              aria-hidden="true"
              className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-indigo-ink/20 px-0.5 pt-3 text-left text-xs font-bold tracking-[.1em] text-muted"
            >
              <span>FIG. 01 / DICTATION KEY</span>
              <span>BEST ON DESKTOP CHROME · ONLINE</span>
            </div>
          </div>
        </section>
        <SpeechDemo
          key={dictation}
          speech={speech}
          dictation={dictation}
          loadSample={() => onLoadDoc(demoDoc)}
          loadDictation={(text) => onLoadDoc(buildDocFromSpeech(text))}
        />
        <Process />
        <SummaryShowcase onTryInEditor={() => onLoadDoc(summaryEditorDoc)} />
        <FeatureWalkthrough />
        <section id="faq" className="scroll-mt-24 border-t border-rule bg-sheet/50 py-16">
          <div className={frame}>
            <Reveal>
              <SectionTitle label="05 / FAQ">Good to know.</SectionTitle>
            </Reveal>
            <Reveal delay={90}>
              <div className="mx-auto max-w-2xl divide-y divide-rule border-y border-rule">
                {faq.map(([q, a]) => (
                  <details key={q} className="group">
                    <summary className="flex min-h-14 list-none items-center justify-between gap-4 px-2 py-3 font-bold transition-colors hover:text-indigo-ink">
                      {q}
                      <span
                        aria-hidden="true"
                        className="text-xl text-indigo-ink transition-transform duration-200 group-open:rotate-45"
                      >
                        +
                      </span>
                    </summary>
                    <p className="px-2 pb-5 leading-relaxed text-muted motion-safe:group-open:animate-arrive">{a}</p>
                  </details>
                ))}
              </div>
            </Reveal>
          </div>
        </section>
        <section className={`${frame} py-12 sm:py-16`}>
          <Reveal>
            <div className="rounded-3xl border border-indigo-ink bg-indigo-ink px-5 py-10 text-center text-sheet shadow-[0_12px_32px_#302d6229] transition-transform duration-300 motion-safe:hover:-translate-y-1 sm:py-14">
              <p className="text-sm font-bold tracking-[.15em] text-[#e1d4ef] uppercase">
                Text, flowcharts &amp; tables on paper
              </p>
              <h2 className="mt-4 font-type text-3xl tracking-[-.05em] sm:text-5xl">Ready to speak your draft?</h2>
              <a
                href="#editor"
                className={`${pill} group mt-5 border-sheet bg-sheet text-indigo-ink hover:bg-wash`}
              >
                Open the paper desk{' '}
                <span className="transition-transform duration-200 motion-safe:group-hover:translate-x-1">
                  <Icon name="arrow" size={17} />
                </span>
              </a>
            </div>
          </Reveal>
        </section>
      </main>
      <footer className="border-t border-rule">
        <div className={`${frame} flex flex-wrap items-center justify-between gap-3 py-5`}>
          <Wordmark />
          <p className="text-sm text-muted">Online-only · Desktop Chrome &amp; mobile ready.</p>
          <a className={secondary} href="#editor">
            Open editor <Icon name="diagonal" size={16} />
          </a>
        </div>
      </footer>
    </>
  )
}

const themes = {
  Cream: 'bg-sheet',
  'Ruled notebook':
    'bg-[#fffaf0] bg-[repeating-linear-gradient(transparent_0px,transparent_27px,#d7d5e5_27px,#d7d5e5_28px)]',
  Typewriter: 'bg-[#f2ecde] font-ui tracking-[.03em]',
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

function exportJpeg(paper, theme) {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const width = 1000
  const marginX = 80
  const contentW = width - marginX * 2

  function wrap(value, font, maxW = contentW) {
    ctx.font = font
    return (value || '').split('\n').flatMap((part) => {
      if (!part) return ['']
      const words = part.split(' ')
      const lines = []
      let line = ''
      for (const word of words) {
        const candidate = line ? `${line} ${word}` : word
        if (ctx.measureText(candidate).width > maxW && line) {
          lines.push(line)
          line = word
        } else {
          line = candidate
        }
      }
      lines.push(line)
      return lines
    })
  }

  const title = wrap(paper.title || 'Untitled draft', 'bold 52px monospace')
  const intro = wrap(paper.intro || '', '24px monospace')
  const notes = wrap(paper.notes || '', '22px monospace')

  // Layout flowchart rows (up to 4 boxes per row)
  const perRow = 4
  const flowGap = 36
  const boxW = Math.floor((contentW - flowGap * (perRow - 1)) / perRow)
  const boxH = 74
  const flowRowsCount = paper.flow.length > 0 ? Math.ceil(paper.flow.length / perRow) : 0
  const flowHeight = flowRowsCount > 0 ? 64 + flowRowsCount * boxH + (flowRowsCount - 1) * 44 : 0
  const tableHeight = paper.rows.length > 0 ? 110 + paper.rows.length * 48 : 0

  canvas.width = width
  canvas.height =
    260 + title.length * 64 + intro.length * 36 + 70 + notes.length * 34 + flowHeight + tableHeight + 110

  ctx.fillStyle = theme === 'Typewriter' ? '#f2ecde' : '#fffcf3'
  ctx.fillRect(0, 0, width, canvas.height)
  if (theme === 'Ruled notebook') {
    ctx.fillStyle = '#ded9e8'
    for (let y = 28; y < canvas.height; y += 28) ctx.fillRect(0, y, width, 1)
  }

  let top = 84
  function print(lines, font, step, color = '#22211f') {
    ctx.font = font
    ctx.fillStyle = color
    for (const line of lines) {
      ctx.fillText(line, marginX, top, contentW)
      top += step
    }
  }

  print(['STENO / PAPER DOCUMENT'], 'bold 18px monospace', 48, '#302d62')
  ctx.fillStyle = '#c9bfac'
  ctx.fillRect(marginX, top - 24, contentW, 2)
  top += 20

  print(title, 'bold 52px monospace', 64)
  if (intro.length && intro[0]) print(intro, '24px monospace', 36, '#59534b')

  top += 34
  print(['Notes'], 'bold 30px monospace', 46, '#302d62')
  print(notes, '22px monospace', 34)

  if (paper.flow.length > 0) {
    top += 34
    print(['Process flowchart'], 'bold 30px monospace', 48, '#302d62')
    for (let i = 0; i < paper.flow.length; i++) {
      const r = Math.floor(i / perRow)
      const c = i % perRow
      const x = marginX + c * (boxW + flowGap)
      const y = top + r * (boxH + 44)
      const isFirst = i === 0
      const isLast = i === paper.flow.length - 1

      ctx.fillStyle = isFirst ? '#302d62' : isLast ? '#f3d4bd' : '#e5def0'
      ctx.strokeStyle = isFirst ? '#302d62' : '#8a7fa1'
      ctx.lineWidth = 2
      drawRoundedRect(ctx, x, y, boxW, boxH, 14)
      ctx.fill()
      ctx.stroke()

      ctx.fillStyle = isFirst ? '#fffaf0' : '#23211f'
      ctx.font = 'bold 15px monospace'
      ctx.fillText(`0${i + 1}`, x + 14, y + 26)
      ctx.font = 'bold 18px monospace'
      ctx.fillText((paper.flow[i] || '').slice(0, 16), x + 14, y + 52, boxW - 28)

      // Arrow to next box on same row
      if (!isLast && c < perRow - 1) {
        const ax1 = x + boxW + 6
        const ax2 = x + boxW + flowGap - 6
        const ay = y + boxH / 2
        ctx.strokeStyle = '#302d62'
        ctx.lineWidth = 2.5
        ctx.beginPath()
        ctx.moveTo(ax1, ay)
        ctx.lineTo(ax2, ay)
        ctx.lineTo(ax2 - 8, ay - 6)
        ctx.moveTo(ax2, ay)
        ctx.lineTo(ax2 - 8, ay + 6)
        ctx.stroke()
      }
      // Vertical connector to next row
      if (!isLast && c === perRow - 1) {
        const midX = x + boxW / 2
        ctx.strokeStyle = '#302d62'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.moveTo(midX, y + boxH + 4)
        ctx.lineTo(midX, y + boxH + 22)
        ctx.lineTo(marginX + boxW / 2, y + boxH + 22)
        ctx.lineTo(marginX + boxW / 2, y + boxH + 40)
        ctx.stroke()
      }
    }
    top += flowRowsCount * boxH + (flowRowsCount - 1) * 44
  }

  if (paper.rows.length > 0) {
    top += 44
    print(['Document table'], 'bold 30px monospace', 48, '#302d62')
    ctx.fillStyle = '#e5def0'
    ctx.fillRect(marginX, top - 28, contentW, 42)
    ctx.font = 'bold 20px monospace'
    ctx.fillStyle = '#302d62'
    const cols = paper.columns || defaultColumns
    ctx.fillText(cols[0] || 'No.', marginX + 14, top)
    ctx.fillText(cols[1] || 'Section', marginX + 110, top)
    ctx.fillText(cols[2] || 'Status', marginX + 580, top)
    top += 44

    for (const [num, name, status] of paper.rows) {
      ctx.font = '20px monospace'
      ctx.fillStyle = '#59534b'
      ctx.fillText(num, marginX + 14, top)
      ctx.fillStyle = '#23211f'
      ctx.fillText((name || '').slice(0, 32), marginX + 110, top, 440)
      ctx.fillStyle = '#59534b'
      ctx.fillText((status || '').slice(0, 18), marginX + 580, top, 240)
      ctx.fillStyle = '#c9bfac'
      ctx.fillRect(marginX, top + 14, contentW, 1)
      top += 48
    }
  }

  ctx.font = '16px monospace'
  ctx.fillStyle = '#59534b'
  ctx.fillText('steno. · Generated paper document', marginX, canvas.height - 40)

  const link = document.createElement('a')
  link.download = `${(paper.title || '').trim().replace(/[^\w-]+/g, '-').toLowerCase() || 'steno-draft'}.jpg`
  link.href = canvas.toDataURL('image/jpeg', 0.92)
  link.click()
}

function Editor({ history, commit, move }) {
  const paper = history.stack[history.index]
  const [theme, setTheme] = useState('Cream')
  const [exportOpen, setExportOpen] = useState(false)
  const [newStep, setNewStep] = useState('')
  const [generatedSummary, setGeneratedSummary] = useState(() => ({
    signature: JSON.stringify(paper),
    data: summarizeDocument(paper),
  }))
  const [copied, setCopied] = useState(false)
  const [sampleNotice, setSampleNotice] = useState('')
  const exportButton = useRef(null)

  const currentSignature = JSON.stringify(paper)
  const summaryStale = generatedSummary.signature !== currentSignature

  const speech = useSpeech((text) => {
    commit((prev) => applySpeechToDoc(prev, text))
  })

  const wordCount = countWords(`${paper.title} ${paper.intro} ${paper.notes}`)
  const edit = (field, value) => commit((prev) => ({ ...prev, [field]: value }))

  function updateFlowStep(idx, value) {
    commit((prev) => {
      const flow = [...prev.flow]
      flow[idx] = value
      return { ...prev, flow }
    })
  }
  function addFlowStep() {
    const label = newStep.trim()
    if (!label) return
    commit((prev) => ({ ...prev, flow: [...prev.flow, label] }))
    setNewStep('')
  }
  function removeFlowStep(idx) {
    commit((prev) => ({ ...prev, flow: prev.flow.filter((_, i) => i !== idx) }))
  }
  function moveFlowStep(idx, delta) {
    commit((prev) => {
      const target = idx + delta
      if (target < 0 || target >= prev.flow.length) return prev
      const flow = [...prev.flow]
      const temp = flow[idx]
      flow[idx] = flow[target]
      flow[target] = temp
      return { ...prev, flow }
    })
  }

  function updateColumn(colIdx, value) {
    commit((prev) => {
      const cols = prev.columns ? [...prev.columns] : [...defaultColumns]
      cols[colIdx] = value
      return { ...prev, columns: cols }
    })
  }
  function updateRow(idx, col, value) {
    commit((prev) => {
      const rows = prev.rows.map((r, i) => (i === idx ? r.map((cell, c) => (c === col ? value : cell)) : r))
      return { ...prev, rows }
    })
  }
  function loadTemplate(doc) {
    commit(() => ({
      ...doc,
      flow: [...doc.flow],
      columns: doc.columns ? [...doc.columns] : [...defaultColumns],
      rows: doc.rows.map((r) => [...r]),
    }))
    setGeneratedSummary({ signature: JSON.stringify(doc), data: summarizeDocument(doc) })
    setCopied(false)
    setSampleNotice('')
  }

  function runSampleDictation() {
    const parsed = buildDocFromSpeech(sampleDictation)
    speech.setTranscriptText(sampleDictation)
    loadTemplate(parsed)
    setSampleNotice('Sample dictation applied to the paper sheet. Edit anything or press Undo.')
  }
  function addRow() {
    commit((prev) => ({
      ...prev,
      rows: [...prev.rows, [String(prev.rows.length + 1).padStart(2, '0'), 'New item', 'Planned']],
    }))
  }
  function removeRow(idx) {
    commit((prev) => ({
      ...prev,
      rows: prev.rows
        .filter((_, i) => i !== idx)
        .map((r, i) => [String(i + 1).padStart(2, '0'), r[1], r[2]]),
    }))
  }

  function runSummary() {
    setGeneratedSummary({ signature: currentSignature, data: summarizeDocument(paper) })
    setCopied(false)
    document.getElementById('summary-panel')?.focus()
  }

  async function copySummary() {
    const { tldr, takeaways, keywords } = generatedSummary.data
    const lines = [
      `${paper.title} — Summary`,
      '',
      tldr,
      ...(takeaways.length ? ['', ...takeaways.map((t) => `- ${t}`)] : []),
      ...(keywords?.length ? ['', `Key terms: ${keywords.join(', ')}`] : []),
    ]
    try {
      await navigator.clipboard.writeText(lines.join('\n'))
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_50%_0%,#e5def0,transparent_60%)] print:bg-none">
      <header data-no-print className="border-b border-rule bg-sheet">
        <div className={`${frame} flex flex-wrap items-center justify-between gap-x-5 gap-y-2 py-3`}>
          <Wordmark />
          <span className="hidden items-center gap-2 text-sm font-bold tracking-[.12em] text-indigo-ink sm:inline-flex">
            <Icon name="spark" size={16} /> PAPER DESK · ONLINE DRAFT
          </span>
          <a className={secondary} href="#">
            Back to home <Icon name="diagonal" size={15} />
          </a>
        </div>
      </header>
      <main className={`${frame} py-5 sm:py-8`}>
        <div
          data-no-print
          className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rule bg-sheet p-3 motion-safe:animate-arrive"
        >
          <div className="flex flex-wrap items-center gap-2">
            <button
              className={`${secondary} !px-3 disabled:cursor-not-allowed disabled:text-muted`}
              aria-label="Undo edit"
              disabled={history.index === 0}
              onClick={() => move(-1)}
            >
              <Icon name="undo" />
            </button>
            <button
              className={`${secondary} !px-3 disabled:cursor-not-allowed disabled:text-muted`}
              aria-label="Redo edit"
              disabled={history.index === history.stack.length - 1}
              onClick={() => move(1)}
            >
              <Icon name="redo" />
            </button>
            <label className="sr-only" htmlFor="paper-theme">
              Paper theme
            </label>
            <select
              className="min-h-11 rounded-full border border-rule bg-paper px-3 text-sm"
              id="paper-theme"
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
            >
              {Object.keys(themes).map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
            <label className="sr-only" htmlFor="draft-template">
              Load sample draft
            </label>
            <select
              className="min-h-11 rounded-full border border-rule bg-paper px-3 text-sm"
              id="draft-template"
              value=""
              onChange={(e) => {
                if (e.target.value === 'issue') loadTemplate(demoDoc)
                else if (e.target.value === 'memo') loadTemplate(summaryEditorDoc)
                else if (e.target.value === 'blank') loadTemplate(blankDoc)
              }}
            >
              <option value="" disabled>
                Load draft…
              </option>
              <option value="issue">Slow Morning Issue</option>
              <option value="memo">Library Hours Pilot</option>
              <option value="blank">Blank draft</option>
            </select>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-2 lg:hidden">
              <MicButton state={speech.state} onClick={speech.toggle} />
              <a
                href="#live-transcript"
                onClick={(event) => {
                  event.preventDefault()
                  document.getElementById('live-transcript')?.focus()
                }}
                className="inline-flex min-h-11 items-center text-sm font-bold text-indigo-ink underline"
              >
                Mic
              </a>
            </div>
            <button type="button" className={secondary} onClick={runSummary}>
              <Icon name="spark" size={16} /> Summarize
            </button>
            <div
              className="relative"
              onKeyDown={(event) => {
                if (event.key === 'Escape' && exportOpen) {
                  setExportOpen(false)
                  exportButton.current?.focus()
                }
              }}
            >
              <button
                ref={exportButton}
                className={primary}
                onClick={() => setExportOpen(!exportOpen)}
                aria-expanded={exportOpen}
                aria-controls="export-options"
              >
                <Icon name="download" size={17} /> Export
              </button>
              {exportOpen && (
                <div
                  id="export-options"
                  className="absolute right-0 z-10 mt-2 grid w-44 rounded-xl border border-rule bg-sheet p-1 shadow-lg motion-safe:animate-slide-down"
                >
                  <button
                    className="min-h-11 rounded-lg px-3 text-left transition-colors hover:bg-wash"
                    onClick={() => {
                      setExportOpen(false)
                      exportButton.current?.focus()
                      window.print()
                    }}
                  >
                    PDF (print)
                  </button>
                  <button
                    className="min-h-11 rounded-lg px-3 text-left transition-colors hover:bg-wash"
                    onClick={() => {
                      exportJpeg(paper, theme)
                      setExportOpen(false)
                      exportButton.current?.focus()
                    }}
                  >
                    JPEG image
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          <article
            data-manuscript
            className={`min-w-0 rounded-2xl border border-rule p-5 shadow-[0_5px_0_#302d621a,0_12px_28px_#302d6218] transition-colors duration-300 motion-safe:animate-arrive sm:p-10 lg:p-12 ${themes[theme]}`}
            style={{ animationDelay: '70ms' }}
          >
            <p className={`${kicker} border-b border-rule pb-3`}>Steno / Paper document</p>
            <label htmlFor="draft-title" className="sr-only print:hidden">
              Document title
            </label>
            <textarea
              rows={2}
              id="draft-title"
              value={paper.title}
              onChange={(e) => edit('title', e.target.value)}
              className={`mt-6 block w-full resize-y rounded-sm text-[clamp(2rem,5vw,3.4rem)] leading-tight tracking-[-.05em] [field-sizing:content] print:hidden ${theme === 'Typewriter' ? 'font-ui font-bold' : 'font-type'}`}
            />
            <h1 className="mt-6 hidden break-words font-type text-4xl print:block">{paper.title}</h1>

            <label htmlFor="draft-intro" className="sr-only print:hidden">
              Document introduction
            </label>
            <textarea
              id="draft-intro"
              value={paper.intro}
              placeholder="Short introduction…"
              onChange={(e) => edit('intro', e.target.value)}
              className="mt-2 block min-h-14 w-full resize-y leading-7 text-muted [field-sizing:content] print:hidden"
            />
            <p className="mt-2 hidden break-words whitespace-pre-wrap text-muted print:block">{paper.intro}</p>

            <h2 className="mt-7 font-type text-2xl">Notes</h2>
            <label htmlFor="draft-notes" className="sr-only print:hidden">
              Document notes
            </label>
            <textarea
              id="draft-notes"
              value={paper.notes}
              placeholder="Speak or type your notes here…"
              onChange={(e) => edit('notes', e.target.value)}
              className="mt-2 block min-h-24 w-full resize-y leading-7 [field-sizing:content] print:hidden"
            />
            <p className="mt-2 hidden break-words whitespace-pre-wrap print:block">{paper.notes}</p>

            <section className="mt-8 border-t border-dashed border-rule pt-6" aria-labelledby="flowchart-heading">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 id="flowchart-heading" className="flex items-center gap-2 font-type text-2xl">
                  <Icon name="flow" size={20} /> Process flowchart
                </h2>
                <span className="text-xs font-bold tracking-[.1em] text-muted uppercase print:hidden">
                  {paper.flow.length} {paper.flow.length === 1 ? 'step' : 'steps'}
                </span>
              </div>
              {paper.flow.length > 0 ? (
                <div className="rounded-xl border border-rule bg-paper/75 p-4">
                  <Flowchart steps={paper.flow} />
                </div>
              ) : (
                <p className="rounded-xl border border-dashed border-rule bg-paper/60 p-4 text-sm text-muted">
                  No flowchart steps yet. Dictate “flowchart from Step 1 to Step 2” or add a step below.
                </p>
              )}
              <div data-no-print className="mt-3 space-y-2 print:hidden">
                {paper.flow.length > 0 && (
                  <ul className="grid gap-1.5 sm:grid-cols-2">
                    {paper.flow.map((label, idx) => (
                      <li
                        key={idx}
                        className="flex items-center gap-1.5 rounded-lg border border-rule bg-sheet px-2 py-1"
                      >
                        <span className="w-6 shrink-0 text-xs font-bold text-indigo-ink">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <input
                          type="text"
                          aria-label={`Flowchart step ${idx + 1}`}
                          value={label}
                          onChange={(e) => updateFlowStep(idx, e.target.value)}
                          className="min-w-0 flex-1 bg-transparent py-1 text-sm"
                        />
                        <button
                          type="button"
                          aria-label={`Move step ${idx + 1} earlier`}
                          disabled={idx === 0}
                          onClick={() => moveFlowStep(idx, -1)}
                          className="grid size-7 place-items-center rounded text-muted hover:bg-wash hover:text-ink disabled:opacity-30"
                        >
                          <Icon name="chevronLeft" size={14} />
                        </button>
                        <button
                          type="button"
                          aria-label={`Move step ${idx + 1} later`}
                          disabled={idx === paper.flow.length - 1}
                          onClick={() => moveFlowStep(idx, 1)}
                          className="grid size-7 place-items-center rounded text-muted hover:bg-wash hover:text-ink disabled:opacity-30"
                        >
                          <Icon name="chevronRight" size={14} />
                        </button>
                        <button
                          type="button"
                          aria-label={`Remove step ${idx + 1}`}
                          onClick={() => removeFlowStep(idx)}
                          className="grid size-7 place-items-center rounded text-muted hover:bg-[#f5dce0] hover:text-[#803a48]"
                        >
                          <Icon name="trash" size={14} />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                <form
                  className="flex flex-wrap gap-2"
                  onSubmit={(e) => {
                    e.preventDefault()
                    addFlowStep()
                  }}
                >
                  <label htmlFor="new-flow-step" className="sr-only">
                    Add flowchart step
                  </label>
                  <input
                    id="new-flow-step"
                    type="text"
                    value={newStep}
                    onChange={(e) => setNewStep(e.target.value)}
                    placeholder="Add a flowchart step (e.g., Ship)"
                    className="min-h-10 min-w-0 flex-1 rounded-full border border-rule bg-sheet px-4 text-sm"
                  />
                  <button
                    type="submit"
                    className={`${secondary} !min-h-10 !px-4`}
                    disabled={!newStep.trim()}
                  >
                    <Icon name="plus" size={15} /> Add step
                  </button>
                </form>
              </div>
            </section>

            <section className="mt-8 border-t border-dashed border-rule pt-6" aria-labelledby="table-heading">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 id="table-heading" className="flex items-center gap-2 font-type text-2xl">
                  <Icon name="table" size={20} /> Document table
                </h2>
                <button
                  type="button"
                  data-no-print
                  onClick={addRow}
                  className={`${secondary} !min-h-9 !px-3 !py-1 text-xs print:hidden`}
                >
                  <Icon name="plus" size={14} /> Add row
                </button>
              </div>
              {paper.rows.length > 0 ? (
                <div className="overflow-x-auto rounded-xl border border-rule">
                  <table className="w-full min-w-[300px] border-collapse text-left text-sm">
                    <thead className="bg-wash text-indigo-ink">
                      <tr>
                        {(paper.columns || defaultColumns).map((col, colIdx) => (
                          <th
                            key={colIdx}
                            scope="col"
                            className={colIdx === 0 ? 'w-[14%] p-1.5' : colIdx === 1 ? 'w-[48%] p-1.5' : 'p-1.5'}
                          >
                            <input
                              type="text"
                              aria-label={`Column ${colIdx + 1} heading`}
                              value={col}
                              onChange={(e) => updateColumn(colIdx, e.target.value)}
                              className="w-full rounded px-1.5 py-1 font-bold text-indigo-ink print:hidden"
                            />
                            <span className="hidden px-1.5 py-1 print:inline">{col}</span>
                          </th>
                        ))}
                        <th scope="col" className="w-10 p-2 print:hidden">
                          <span className="sr-only">Actions</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {paper.rows.map(([num, name, status], idx) => {
                        const cols = paper.columns || defaultColumns
                        return (
                          <tr key={idx} className="border-t border-rule bg-sheet/60">
                            <td className="p-2.5 text-muted">{num}</td>
                            <td className="p-1.5">
                              <input
                                type="text"
                                aria-label={`Row ${idx + 1} ${cols[1]}`}
                                value={name}
                                onChange={(e) => updateRow(idx, 1, e.target.value)}
                                className="w-full rounded px-1.5 py-1 print:hidden"
                              />
                              <span className="hidden px-1.5 py-1 print:inline">{name}</span>
                            </td>
                            <td className="p-1.5">
                              <input
                                type="text"
                                aria-label={`Row ${idx + 1} ${cols[2]}`}
                                value={status}
                                onChange={(e) => updateRow(idx, 2, e.target.value)}
                                className="w-full rounded px-1.5 py-1 text-muted print:hidden"
                              />
                              <span className="hidden px-1.5 py-1 text-muted print:inline">{status}</span>
                            </td>
                            <td className="p-1 text-center print:hidden">
                              <button
                                type="button"
                                aria-label={`Remove row ${idx + 1}`}
                                onClick={() => removeRow(idx)}
                                className="grid size-8 place-items-center rounded text-muted hover:bg-[#f5dce0] hover:text-[#803a48]"
                              >
                                <Icon name="trash" size={14} />
                              </button>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="rounded-xl border border-dashed border-rule bg-paper/60 p-4 text-sm text-muted">
                  No table rows yet. Click “Add row” or dictate table items to include them here.
                </p>
              )}
            </section>
          </article>

          <aside
            data-no-print
            className="grid gap-4 motion-safe:animate-arrive"
            style={{ animationDelay: '130ms' }}
            aria-label="Dictation and summary tools"
          >
            <section
              id="live-transcript"
              tabIndex={-1}
              aria-label="Live dictation"
              className="rounded-2xl border border-rule bg-ink p-5 text-sheet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-ink"
            >
              <div className="flex items-center justify-between gap-2">
                <p className={`${kicker} !text-[#ccc7ff]`}>Live dictation</p>
                {speech.transcript && speech.state === 'idle' && (
                  <button
                    type="button"
                    onClick={() => {
                      speech.clear()
                      setSampleNotice('')
                    }}
                    className="text-xs font-bold text-[#ccc7ff] underline hover:text-sheet"
                  >
                    Clear
                  </button>
                )}
              </div>
              <div className="mt-4 flex items-center gap-3">
                <MicButton state={speech.state} onClick={speech.toggle} />
                <span role="status" className="text-sm font-bold">
                  {micLabels[speech.state]}
                </span>
              </div>
              <p aria-live="polite" className="my-4 break-words text-sm leading-relaxed text-[#e0d9cb]">
                {speech.live ||
                  speech.transcript ||
                  'Speak naturally to append notes straight to your paper sheet. You can also say “Title this …”, “Flowchart from A to B to C”, or “Table with columns No., Task, and Status: …”.'}
              </p>
              {['error', 'denied'].includes(speech.state) && (
                <p className="mb-4 text-sm text-[#e0d9cb]">
                  {speech.state === 'denied'
                    ? 'Allow microphone access in desktop Chrome or your phone browser.'
                    : 'Live recognition isn’t available right now.'}{' '}
                  You can still type directly or try sample dictation.
                </p>
              )}
              <button
                disabled={speech.state === 'listening' || speech.state === 'processing'}
                className={`${pill} border-[#aaa395] text-sheet hover:bg-[#47443d] disabled:cursor-not-allowed`}
                onClick={runSampleDictation}
              >
                <Icon name="play" size={15} /> Sample dictation
              </button>
              {sampleNotice && (
                <p role="status" className="mt-3 text-xs leading-relaxed text-[#ccc7ff]">
                  {sampleNotice}
                </p>
              )}
            </section>

            <section
              id="summary-panel"
              tabIndex={-1}
              aria-label="Document summary"
              className="rounded-2xl border border-rule bg-sheet p-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-ink"
            >
              <div className="flex items-center justify-between gap-2">
                <p className={`${kicker} flex items-center gap-2`}>
                  <Icon name="spark" size={17} /> Summary
                </p>
                {summaryStale ? (
                  <span className="rounded-full bg-apricot px-2 py-0.5 text-[11px] font-bold text-ink">
                    Outdated
                  </span>
                ) : (
                  generatedSummary.data.reductionPct > 0 && (
                    <span className="rounded-full bg-wash px-2 py-0.5 text-[11px] font-bold text-indigo-ink">
                      {generatedSummary.data.reductionPct}% shorter
                    </span>
                  )
                )}
              </div>
              <p className="mt-3 break-words rounded-xl border border-[#b9b1ce] bg-wash/55 p-3 text-sm leading-relaxed text-ink">
                {generatedSummary.data.tldr}
              </p>
              {generatedSummary.data.reductionPct > 0 && (
                <p className="mt-2 text-[11px] font-bold tracking-[.06em] text-muted uppercase">
                  {generatedSummary.data.fullWords} → {generatedSummary.data.summaryWords} words
                </p>
              )}
              {generatedSummary.data.takeaways.length > 0 && (
                <div className="mt-3">
                  <p className="mb-1.5 text-[11px] font-bold tracking-[.12em] text-indigo-ink uppercase">Key points</p>
                  <ul className="space-y-1.5 text-xs leading-relaxed text-muted">
                    {generatedSummary.data.takeaways.map((point, idx) => (
                      <li key={`${point}-${idx}`} className="flex items-start gap-2">
                        <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-indigo-ink" aria-hidden="true" />
                        <span className="break-words">{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {generatedSummary.data.keywords?.length > 0 && (
                <div className="mt-3">
                  <p className="mb-1.5 text-[11px] font-bold tracking-[.12em] text-indigo-ink uppercase">Key terms</p>
                  <div className="flex flex-wrap gap-1.5">
                    {generatedSummary.data.keywords.map((term) => (
                      <span
                        key={term}
                        className="rounded-full border border-rule bg-paper px-2 py-0.5 text-[11px] font-bold text-ink"
                      >
                        {term}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={runSummary}
                  className={`${summaryStale ? primary : secondary} !min-h-10 !px-4 text-xs`}
                >
                  <Icon name="spark" size={14} /> {summaryStale ? 'Refresh summary' : 'Re-summarize'}
                </button>
                <button
                  type="button"
                  onClick={copySummary}
                  className={`${secondary} !min-h-10 !px-3.5 text-xs`}
                >
                  <Icon name={copied ? 'check' : 'copy'} size={14} /> {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
              <p className="mt-4 border-t border-rule pt-3 text-xs font-bold text-ink">
                {wordCount} words · {paper.flow.length} flow steps · {paper.rows.length} rows
              </p>
              <p className="mt-1 text-xs text-muted">
                Online · Desktop Chrome &amp; mobile ready. Session only — export PDF or JPEG to keep a copy.
              </p>
            </section>
          </aside>
        </div>
      </main>
    </div>
  )
}

export default function App() {
  const [route, setRoute] = useState(window.location.hash)
  const [history, setHistory] = useState({ stack: [demoDoc], index: 0 })

  function commit(updater) {
    setHistory(({ stack, index }) => ({
      stack: [...stack.slice(0, index + 1), updater(stack[index])],
      index: index + 1,
    }))
  }

  function loadDoc(doc) {
    setHistory(({ stack, index }) => ({
      stack: [...stack.slice(0, index + 1), doc],
      index: index + 1,
    }))
  }

  useEffect(() => {
    function onHashChange() {
      setRoute(window.location.hash)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  useEffect(() => {
    if (!route || route === '#' || route === '#editor') window.scrollTo(0, 0)
    else document.getElementById(route.slice(1))?.scrollIntoView()
  }, [route])

  return route === '#editor' ? (
    <Editor
      history={history}
      commit={commit}
      move={(delta) =>
        setHistory((prev) => ({
          ...prev,
          index: Math.min(prev.stack.length - 1, Math.max(0, prev.index + delta)),
        }))
      }
    />
  ) : (
    <Landing onLoadDoc={loadDoc} />
  )
}
