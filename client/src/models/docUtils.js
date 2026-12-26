import {
  DEFAULT_FONT,
  DEFAULT_LAYOUT,
  getDocumentFont,
  getPaperLayout,
  isValidFontId,
  paperThemes,
} from '@/models/paperLayouts'

export { DEFAULT_FONT, DEFAULT_LAYOUT, getDocumentFont, isValidFontId, paperThemes }

export const defaultColumns = ['No.', 'Section', 'Status']

export const transcriptionLanguages = [
  { code: 'en-US', label: 'English (US)' },
  { code: 'en-GB', label: 'English (UK)' },
  { code: 'en-IN', label: 'English (India)' },
  { code: 'es-ES', label: 'Spanish' },
  { code: 'fr-FR', label: 'French' },
  { code: 'de-DE', label: 'German' },
  { code: 'hi-IN', label: 'Hindi' },
]

export const demoText =
  "Title this Slow Morning Issue. It's a calm guide for our first edition. Map a flowchart from Outline to Draft to Review to Publish. Add a table with columns No., Section, and Status: 01 Opening Letter is drafted, 02 Three Picks is in progress, and 03 Weekend Prompt is planned."

export const demoDoc = {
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

export const summaryDoc = {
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

export const summaryEditorDoc = {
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

export const blankDoc = {
  title: '',
  intro: '',
  notes: '',
  flow: [],
  columns: [...defaultColumns],
  rows: [],
}

export const sampleDictation =
  'Title this Product Launch Plan. We are getting ready to ship version one by the end of the month. Finalize the landing page copy and record a short demo video before launch day. Map a flowchart from Build to Test to Launch to Gather feedback. Add a table with columns No., Task, and Status: 01 Landing page copy is done, 02 Demo video is in progress, and 03 Release email is planned.'

export const sampleTemplates = [
  {
    id: 'slow-morning-issue',
    label: 'Editorial outline',
    description: 'Calm newsletter structure with a 4-step publishing flowchart and section tracker.',
    doc: demoDoc,
    layout: 'Cream',
  },
  {
    id: 'library-hours-pilot',
    label: 'Research memo',
    description: 'Proposal memo ideal for testing extractive summarization and key takeaways.',
    doc: summaryEditorDoc,
    layout: 'Ruled notebook',
  },
  {
    id: 'product-launch-plan',
    label: 'Launch checklist',
    description: 'Structured plan generated from sample voice dictation with workflow and tasks.',
    doc: buildDocFromSpeech(sampleDictation),
    layout: 'Typewriter',
  },
]

export const micLabels = {
  idle: 'MIC READY',
  requesting: 'REQUESTING MIC…',
  listening: 'LISTENING…',
  processing: 'PROCESSING…',
  success: 'CAPTURED',
  error: 'SPEECH UNAVAILABLE',
  denied: 'MIC ACCESS DENIED',
}

export function cleanLabel(value) {
  return value.replace(/^["'“”]+|["'“”.,;!?]+$/g, '').trim()
}

export function getDisplayTitle(title) {
  const trimmed = (title || '').trim()
  return trimmed || 'Untitled Draft'
}

export function parseFlowFromSpeech(text) {
  const match = text.match(/\b(?:flow\s*chart|flow)(?:\s+(?:from|of|showing))?(?:\s*[:\-])?\s+([^.?!]+)/i)
  if (!match) return null
  const raw = match[1].trim()
  const parts = raw
    .split(/\s*(?:->|→|\bthen\b|\bto\b|,)\s*/i)
    .map((part) => cleanLabel(part.replace(/^(?:from|and|then)\s+/i, '')))
    .filter((part) => part.length > 0 && part.length <= 28)
  return parts.length >= 2 ? parts.slice(0, 6) : null
}

export function parseTableColumnsFromSpeech(text) {
  const colsMatch = text.match(/\btable\s+with\s+columns?\s+([^:]+):/i)
  if (!colsMatch) return null
  const cols = colsMatch[1]
    .split(/\s*(?:,\s*|\band\b)\s*/i)
    .map((h) => h.replace(/^["'“”]+|["'“”,;]+$/g, '').trim())
    .filter(Boolean)
  return cols.length === 3 ? cols : null
}

export function parseRowsFromSpeech(text) {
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

export function buildDocFromSpeech(text) {
  const cleaned = text.trim()
  if (!cleaned) return { ...demoDoc, flow: [...demoDoc.flow], columns: [...demoDoc.columns], rows: demoDoc.rows.map((r) => [...r]) }
  if (cleaned === demoText) return { ...demoDoc, flow: [...demoDoc.flow], columns: [...demoDoc.columns], rows: demoDoc.rows.map((r) => [...r]) }

  const titleMatch = cleaned.match(/\btitle(?:\s+this|\s+is|\s*:)\s+([^.?!]+)/i)
  const title = titleMatch ? cleanLabel(titleMatch[1]) : 'Voice Draft'

  const flow = parseFlowFromSpeech(cleaned) || []
  const columns = parseTableColumnsFromSpeech(cleaned) || [...defaultColumns]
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

export function applySpeechToDoc(prev, text) {
  const cleaned = text.trim()
  if (!cleaned) return prev
  if (cleaned === demoText) {
    return {
      ...demoDoc,
      flow: [...demoDoc.flow],
      columns: [...demoDoc.columns],
      rows: demoDoc.rows.map((r) => [...r]),
    }
  }

  const next = {
    ...prev,
    flow: [...(prev.flow || [])],
    columns: prev.columns ? [...prev.columns] : [...defaultColumns],
    rows: (prev.rows || []).map((r) => [...r]),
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

export function countWords(text) {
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
    ...(doc.rows || []).map((r) => r[1]).filter(Boolean),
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

  const titleStems = new Set(tokenizeContent(doc.title || '').map(stemWord))
  for (const [k, v] of [...uni.entries()].sort((a, b) => b[1].count - a[1].count)) {
    if (chosen.length >= 4) break
    if (usedStems.has(k) || (chosen.length >= 2 && titleStems.has(k))) continue
    chosen.push(v.label)
    usedStems.add(k)
  }

  return chosen.map((phrase) => phrase.charAt(0).toUpperCase() + phrase.slice(1))
}

export function summarizeDocument(doc) {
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

  const flow = doc.flow || []
  const rows = doc.rows || []
  const fullText = [
    doc.intro,
    doc.notes,
    flow.join(' '),
    rows.map((r) => `${r[1]} ${r[2]}`).join(' '),
  ]
    .join(' ')
    .trim()
  const fullWords = countWords(fullText)

  const sentences = splitSentences([doc.intro, doc.notes].filter(Boolean).join('\n'))
  const tf = new Map()
  const titleStems = new Set(tokenizeContent(doc.title || '').map(stemWord))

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
      : (doc.title || '').trim()
        ? `${doc.title.trim()}.`
        : 'Add text or dictate to generate a summary.'

  const statusCounts = rows.reduce((acc, row) => {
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
  if (flow.length > 0) {
    takeaways.push(
      flow.length > 4
        ? `Flow: ${flow[0]} → ${flow[1]} → … → ${flow[flow.length - 1]}`
        : `Flow: ${flow.join(' → ')}`,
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

export function getDocContentSignature(doc) {
  return JSON.stringify({
    title: doc?.title || '',
    intro: doc?.intro || '',
    notes: doc?.notes || '',
    flow: doc?.flow || [],
    columns: doc?.columns || defaultColumns,
    rows: doc?.rows || [],
  })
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

export function exportJpeg(paper, theme = DEFAULT_LAYOUT, fontId = DEFAULT_FONT) {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const layout = getPaperLayout(theme)
  const docFont = getDocumentFont(fontId)
  const exp = layout.export
  const width = 1000
  const marginX = exp.marginX
  const rightMargin = 80
  const contentW = width - marginX - rightMargin

  const sizeFrom = (spec, fallback) => {
    const m = String(spec || '').match(/(\d+px)/)
    return m ? m[1] : fallback
  }
  const titleFont = `${docFont.headingWeight} ${sizeFrom(exp.titleFont, '44px')} ${docFont.exportFamily}`
  const introFont = `${sizeFrom(exp.introFont, '21px')} ${docFont.exportFamily}`
  const bodyFont = `${sizeFrom(exp.bodyFont, '20px')} ${docFont.exportFamily}`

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

  const title = wrap(getDisplayTitle(paper.title), titleFont)
  const intro = paper.intro ? wrap(paper.intro, introFont) : []
  const notes = paper.notes ? wrap(paper.notes, bodyFont) : []
  const flow = paper.flow || []
  const rows = paper.rows || []

  const perRow = 4
  const flowGap = 32
  const boxW = Math.floor((contentW - flowGap * (perRow - 1)) / perRow)
  const boxH = 74
  const flowRowsCount = flow.length > 0 ? Math.ceil(flow.length / perRow) : 0
  const flowHeight = flowRowsCount > 0 ? 84 + flowRowsCount * boxH + (flowRowsCount - 1) * 40 : 0
  const tableHeight = rows.length > 0 ? 124 + rows.length * 48 : 0
  const introHeight = intro.length > 0 ? 16 + intro.length * exp.introStep : 0
  const notesHeight = notes.length > 0 ? exp.paragraphGap + notes.length * exp.bodyStep : 0

  canvas.width = width
  canvas.height =
    190 + title.length * exp.titleStep + introHeight + notesHeight + flowHeight + tableHeight + 110

  // Paper background
  ctx.fillStyle = exp.bg
  ctx.fillRect(0, 0, width, canvas.height)

  // Notebook left margin line (outside primary text column)
  if (exp.hasMarginLine && exp.marginLineX) {
    ctx.fillStyle = exp.marginLineColor
    ctx.fillRect(exp.marginLineX, 0, 2, canvas.height)
  }

  let top = 84

  function drawRuleBelow(baselineY, stepOffset = 10) {
    if (!exp.hasRuledLines || !exp.ruleColor) return
    ctx.fillStyle = exp.ruleColor
    ctx.fillRect(0, baselineY + stepOffset, width, 1)
    // Keep the vertical margin rule crisp on top of horizontal rules
    if (exp.hasMarginLine && exp.marginLineX) {
      ctx.fillStyle = exp.marginLineColor
      ctx.fillRect(exp.marginLineX, baselineY + stepOffset, 2, 1)
    }
  }

  function print(lines, font, step, color = exp.ink, ruleBelow = false, ruleOffset = 10) {
    ctx.font = font
    ctx.fillStyle = color
    for (const line of lines) {
      ctx.fillText(line, marginX, top, contentW)
      if (ruleBelow) {
        drawRuleBelow(top, ruleOffset)
        ctx.fillStyle = color
      }
      top += step
    }
  }

  // Header kicker
  ctx.font = 'bold 16px "Courier New", monospace'
  ctx.fillStyle = exp.accent
  ctx.fillText(`STENO / ${layout.name.toUpperCase()}`, marginX, top)
  top += 18
  ctx.fillStyle = exp.rule
  ctx.fillRect(marginX, top, contentW, layout.headerStyle === 'ornate' ? 2 : 1.5)
  if (layout.headerStyle === 'double') {
    ctx.fillRect(marginX, top + 5, contentW, 1)
  }
  top += exp.titleStep + 8

  // Title (with baseline-aligned rule if notebook)
  print(title, titleFont, exp.titleStep, exp.ink, exp.hasRuledLines, 14)

  // Intro
  if (intro.length > 0) {
    top += 8
    print(intro, introFont, exp.introStep, exp.muted, exp.hasRuledLines, 10)
  }

  // Notes body
  if (notes.length > 0) {
    top += exp.paragraphGap - 6
    print(notes, bodyFont, exp.bodyStep, exp.ink, exp.hasRuledLines, 10)
  }

  // Flowchart block (solid card background suppresses ruled lines inside block)
  if (flow.length > 0) {
    top += 34
    const blockStartY = top - 28
    const innerPad = 22
    const innerW = contentW - innerPad * 2
    const innerBoxW = Math.floor((innerW - flowGap * (perRow - 1)) / perRow)
    const blockH = 74 + flowRowsCount * boxH + (flowRowsCount - 1) * 40 + innerPad

    ctx.fillStyle = layout.blockBg
    ctx.strokeStyle = layout.blockBorder
    ctx.lineWidth = 1.5
    drawRoundedRect(ctx, marginX, blockStartY, contentW, blockH, 16)
    ctx.fill()
    ctx.stroke()

    ctx.font = 'bold 20px "Courier New", monospace'
    ctx.fillStyle = exp.accent
    ctx.fillText('Process flowchart', marginX + innerPad, top + 8)
    const flowTop = top + 34

    for (let i = 0; i < flow.length; i++) {
      const r = Math.floor(i / perRow)
      const c = i % perRow
      const x = marginX + innerPad + c * (innerBoxW + flowGap)
      const y = flowTop + r * (boxH + 40)
      const isFirst = i === 0
      const isLast = i === flow.length - 1

      ctx.fillStyle = isFirst ? '#302d62' : isLast ? '#f3d4bd' : '#e5def0'
      ctx.strokeStyle = isFirst ? '#302d62' : '#8a7fa1'
      ctx.lineWidth = 1.5
      drawRoundedRect(ctx, x, y, innerBoxW, boxH, 12)
      ctx.fill()
      ctx.stroke()

      ctx.fillStyle = isFirst ? '#fffaf0' : '#23211f'
      ctx.font = 'bold 13px "Courier New", monospace'
      ctx.fillText(`0${i + 1}`, x + 12, y + 25)
      ctx.font = 'bold 16px "Courier New", monospace'
      ctx.fillText((flow[i] || '').slice(0, 15), x + 12, y + 51, innerBoxW - 24)

      if (!isLast && c < perRow - 1) {
        const ax1 = x + innerBoxW + 5
        const ax2 = x + innerBoxW + flowGap - 5
        const ay = y + boxH / 2
        ctx.strokeStyle = '#302d62'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.moveTo(ax1, ay)
        ctx.lineTo(ax2, ay)
        ctx.lineTo(ax2 - 7, ay - 5)
        ctx.moveTo(ax2, ay)
        ctx.lineTo(ax2 - 7, ay + 5)
        ctx.stroke()
      }
      if (!isLast && c === perRow - 1) {
        const midX = x + innerBoxW / 2
        ctx.strokeStyle = '#302d62'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.moveTo(midX, y + boxH + 4)
        ctx.lineTo(midX, y + boxH + 20)
        ctx.lineTo(marginX + innerPad + innerBoxW / 2, y + boxH + 20)
        ctx.lineTo(marginX + innerPad + innerBoxW / 2, y + boxH + 36)
        ctx.stroke()
      }
    }
    top = blockStartY + blockH + 16
  }

  // Table block (solid card background suppresses ruled lines inside block)
  if (rows.length > 0) {
    top += 28
    const tableBlockStartY = top - 24
    const cols = paper.columns || defaultColumns
    const tableBlockH = 98 + rows.length * 48

    ctx.fillStyle = layout.blockBg
    ctx.strokeStyle = layout.blockBorder
    ctx.lineWidth = 1.5
    drawRoundedRect(ctx, marginX, tableBlockStartY, contentW, tableBlockH, 16)
    ctx.fill()
    ctx.stroke()

    ctx.font = 'bold 20px "Courier New", monospace'
    ctx.fillStyle = exp.accent
    ctx.fillText('Document table', marginX + 22, top + 8)
    top += 36

    ctx.fillStyle = '#e5def0'
    ctx.fillRect(marginX + 1, top - 14, contentW - 2, 40)
    ctx.font = 'bold 17px "Courier New", monospace'
    ctx.fillStyle = '#302d62'
    ctx.fillText(cols[0] || 'No.', marginX + 22, top + 12)
    ctx.fillText(cols[1] || 'Section', marginX + 114, top + 12)
    ctx.fillText(cols[2] || 'Status', marginX + contentW - 230, top + 12)
    top += 50

    for (const [num, name, status] of rows) {
      ctx.font = '17px "Courier New", monospace'
      ctx.fillStyle = exp.muted
      ctx.fillText(num, marginX + 22, top + 6)
      ctx.fillStyle = exp.ink
      ctx.fillText((name || '').slice(0, 32), marginX + 114, top + 6, contentW - 360)
      ctx.fillStyle = exp.muted
      ctx.fillText((status || '').slice(0, 18), marginX + contentW - 230, top + 6, 200)
      ctx.fillStyle = layout.blockBorder
      ctx.fillRect(marginX + 1, top + 20, contentW - 2, 1)
      top += 48
    }
  }

  // Footer
  ctx.font = '15px "Courier New", monospace'
  ctx.fillStyle = exp.muted
  ctx.fillText(`steno. · ${layout.name} · ${docFont.name}`, marginX, canvas.height - 38)

  const link = document.createElement('a')
  link.download = `${getDisplayTitle(paper.title).replace(/[^\w-]+/g, '-').toLowerCase() || 'steno-draft'}.jpg`
  link.href = canvas.toDataURL('image/jpeg', 0.92)
  link.click()
}

export function formatRelativeTime(isoString) {
  if (!isoString) return 'Just now'
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return 'Unknown date'
  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000)
  if (diffSec < 45) return 'Just now'
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`
  if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

export function formatShortDate(isoString) {
  if (!isoString) return '—'
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}
