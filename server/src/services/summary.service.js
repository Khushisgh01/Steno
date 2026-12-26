const DEFAULT_COLUMNS = ['No.', 'Section', 'Status']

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

function countWords(text) {
  return (text || '').trim().split(/\s+/).filter(Boolean).length
}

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
  for (const x of sa) if (sb.has(x)) inter += 1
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
    for (let i = 0; i < rawWords.length; i += 1) {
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

export function getDocContentSignature(doc) {
  return JSON.stringify({
    title: doc?.title || '',
    intro: doc?.intro || '',
    notes: doc?.notes || '',
    flow: doc?.flow || [],
    columns: doc?.columns || DEFAULT_COLUMNS,
    rows: doc?.rows || [],
  })
}

export function summarizeDocument(doc) {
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
    const freqScore =
      toks.reduce((sum, k) => sum + (tf.get(k) || 0) / maxTf, 0) / Math.max(4, toks.length)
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
  const reductionPct =
    fullWords > 0 ? Math.max(0, Math.round(((fullWords - summaryWords) / fullWords) * 100)) : 0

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
