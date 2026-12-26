import { useEffect, useRef, useState } from 'react'
import { useAuth } from '@/controllers/AuthContext'
import { useDrafts } from '@/controllers/DraftContext'
import { Link, useRouter } from '@/controllers/RouterContext'
import { formatTimer, useSpeech } from '@/controllers/hooks/useSpeech'
import { FontSelector } from '@/views/components/FontSelector'
import { PaperLayoutSelector } from '@/views/components/PaperLayoutSelector'
import { Flowchart, Icon, MicButton, Toast, Wave, Wordmark, frame, kicker, pill, primary, secondary } from '@/views/components/ui'
import {
  DEFAULT_FONT,
  getDocumentFont,
  getPaperLayout,
  getRuledBandStyle,
  getRuledHeadingStyle,
  isValidFontId,
} from '@/models/paperLayouts'
import {
  DEFAULT_LAYOUT,
  applySpeechToDoc,
  buildDocFromSpeech,
  countWords,
  defaultColumns,
  exportJpeg,
  getDisplayTitle,
  getDocContentSignature,
  micLabels,
  paperThemes,
  sampleDictation,
  summarizeDocument,
} from '@/models/docUtils'

function SaveStatusBadge({ saveState, saveError, onRetry }) {
  if (saveState === 'saving') {
    return (
      <span role="status" className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-ink">
        <span className="size-2 rounded-full bg-indigo-ink motion-safe:animate-pulse" aria-hidden="true" />
        Saving…
      </span>
    )
  }
  if (saveState === 'error') {
    return (
      <span role="alert" className="inline-flex items-center gap-2 text-xs font-bold text-[#803a48]">
        <span>{saveError || 'Save failed'}</span>
        <button type="button" onClick={onRetry} className="underline hover:text-ink">
          Retry
        </button>
      </span>
    )
  }
  return (
    <span role="status" className="inline-flex items-center gap-1.5 text-xs font-bold text-muted motion-safe:animate-pop-in">
      <span className="size-2 rounded-full bg-indigo-ink/70" aria-hidden="true" />
      Saved
    </span>
  )
}

export function EditorPage({ draftId }) {
  const { user } = useAuth()
  const {
    isReady,
    saveState,
    saveError,
    retrySave,
    flushPendingSaves,
    getDraftById,
    getDraftHistoryMeta,
    updateDraftContent,
    updateDraftLayout,
    updateDraftFont,
    updateDraftSummary,
    moveDraftHistory,
  } = useDrafts()
  const { navigate } = useRouter()

  const draft = getDraftById(draftId)
  const historyMeta = getDraftHistoryMeta(draftId)

  const [exportOpen, setExportOpen] = useState(false)
  const [summaryOpen, setSummaryOpen] = useState(false)
  const [newStep, setNewStep] = useState('')
  const [copied, setCopied] = useState(false)
  const [sampleNotice, setSampleNotice] = useState('')
  const [toast, setToast] = useState(null)
  const exportButton = useRef(null)
  const exportMenuRef = useRef(null)
  const summarizeButtonRef = useRef(null)
  const summaryPanelRef = useRef(null)
  const shouldFocusSummaryRef = useRef(false)
  const toastTimerRef = useRef(null)

  function showToast(message, tone = 'default') {
    setToast({ message, tone })
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    toastTimerRef.current = setTimeout(() => setToast(null), 2600)
  }

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (!exportOpen) return
    function handleOutside(event) {
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target)) {
        setExportOpen(false)
      }
    }
    function handleEscape(event) {
      if (event.key === 'Escape') {
        setExportOpen(false)
        exportButton.current?.focus()
      }
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [exportOpen])

  const preferredLang = user?.preferences?.transcriptionLanguage || 'en-US'

  const speech = useSpeech((text) => {
    updateDraftContent(draftId, (prev) => applySpeechToDoc(prev, text))
  }, preferredLang)

  useEffect(() => {
    setExportOpen(false)
    setSummaryOpen(false)
    shouldFocusSummaryRef.current = false
    setNewStep('')
    setCopied(false)
    setSampleNotice('')
  }, [draftId])

  useEffect(() => {
    if (summaryOpen && shouldFocusSummaryRef.current) {
      shouldFocusSummaryRef.current = false
      summaryPanelRef.current?.focus()
    }
  }, [summaryOpen])

  useEffect(() => {
    return () => {
      flushPendingSaves()
    }
  }, [flushPendingSaves])

  if (!isReady) {
    return (
      <div className="min-h-screen bg-[radial-gradient(ellipse_at_50%_0%,#e5def0,transparent_60%)] px-4 py-8">
        <div className={`${frame} space-y-5`} role="status" aria-label="Opening document">
          <div className="h-14 w-full rounded-2xl border border-rule bg-sheet/80 motion-safe:animate-shimmer" />
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className="h-[460px] rounded-2xl border border-rule bg-sheet/80 motion-safe:animate-shimmer" />
            <div className="space-y-4">
              <div className="h-52 rounded-2xl border border-rule bg-ink/80 motion-safe:animate-shimmer" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!draft) {
    return (
      <div className="min-h-screen bg-[radial-gradient(ellipse_at_50%_0%,#e5def0,transparent_60%)]">
        <header className="border-b border-rule bg-sheet">
          <div className={`${frame} flex items-center justify-between gap-4 py-3`}>
            <Wordmark to="/workspace" />
            <Link to="/workspace" className={secondary}>
              <Icon name="arrowLeft" size={15} /> Return to Workspace
            </Link>
          </div>
        </header>
        <main className={`${frame} py-16`}>
          <div className="mx-auto max-w-md rounded-2xl border border-rule bg-sheet p-8 text-center shadow-[0_6px_0_#302d6214]">
            <div className="mx-auto grid size-12 place-items-center rounded-full bg-[#f5dce0] text-[#803a48]">
              <Icon name="alert" size={24} />
            </div>
            <h1 className="mt-4 font-type text-2xl text-ink">Document not found</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              This draft may have been deleted or belongs to a different mock account in this browser.
            </p>
            <Link to="/workspace" className={`${primary} mt-6`}>
              <Icon name="arrowLeft" size={16} /> Return to Workspace
            </Link>
          </div>
        </main>
      </div>
    )
  }

  const theme = draft.layout && paperThemes[draft.layout] ? draft.layout : DEFAULT_LAYOUT
  const layout = getPaperLayout(theme)
  const fontId = isValidFontId(draft.font) ? draft.font : DEFAULT_FONT
  const docFont = getDocumentFont(fontId)
  const ruledHeadingStyle = getRuledHeadingStyle(layout)
  const ruledBandStyle = getRuledBandStyle(layout)
  const paper = {
    title: draft.title || '',
    intro: draft.intro || '',
    notes: draft.notes || '',
    flow: draft.flow || [],
    columns: draft.columns || defaultColumns,
    rows: draft.rows || [],
  }

  const currentSignature = getDocContentSignature(paper)
  const storedSummary = draft.summary?.data ? draft.summary : { signature: currentSignature, data: summarizeDocument(paper) }
  const summaryStale = storedSummary.signature !== currentSignature
  const wordCount = countWords(`${paper.title} ${paper.intro} ${paper.notes}`)

  const edit = (field, value) => updateDraftContent(draftId, (prev) => ({ ...prev, [field]: value }))

  function handleBackToWorkspace() {
    flushPendingSaves()
    navigate('/workspace')
  }

  function updateFlowStep(idx, value) {
    updateDraftContent(draftId, (prev) => {
      const flow = [...(prev.flow || [])]
      flow[idx] = value
      return { ...prev, flow }
    })
  }

  function addFlowStep() {
    const label = newStep.trim()
    if (!label) return
    updateDraftContent(draftId, (prev) => ({ ...prev, flow: [...(prev.flow || []), label] }))
    setNewStep('')
  }

  function removeFlowStep(idx) {
    updateDraftContent(draftId, (prev) => ({ ...prev, flow: (prev.flow || []).filter((_, i) => i !== idx) }))
  }

  function moveFlowStep(idx, delta) {
    updateDraftContent(draftId, (prev) => {
      const list = [...(prev.flow || [])]
      const target = idx + delta
      if (target < 0 || target >= list.length) return prev
      const temp = list[idx]
      list[idx] = list[target]
      list[target] = temp
      return { ...prev, flow: list }
    })
  }

  function updateColumn(colIdx, value) {
    updateDraftContent(draftId, (prev) => {
      const cols = prev.columns ? [...prev.columns] : [...defaultColumns]
      cols[colIdx] = value
      return { ...prev, columns: cols }
    })
  }

  function updateRow(idx, col, value) {
    updateDraftContent(draftId, (prev) => {
      const rows = (prev.rows || []).map((r, i) => (i === idx ? r.map((cell, c) => (c === col ? value : cell)) : r))
      return { ...prev, rows }
    })
  }

  function addRow() {
    updateDraftContent(draftId, (prev) => {
      const existing = prev.rows || []
      return {
        ...prev,
        rows: [...existing, [String(existing.length + 1).padStart(2, '0'), 'New item', 'Planned']],
      }
    })
  }

  function removeRow(idx) {
    updateDraftContent(draftId, (prev) => ({
      ...prev,
      rows: (prev.rows || [])
        .filter((_, i) => i !== idx)
        .map((r, i) => [String(i + 1).padStart(2, '0'), r[1], r[2]]),
    }))
  }

  function runSampleDictation() {
    const parsed = buildDocFromSpeech(sampleDictation)
    speech.setTranscriptText(sampleDictation)
    updateDraftContent(draftId, () => ({
      ...parsed,
      flow: [...parsed.flow],
      columns: parsed.columns ? [...parsed.columns] : [...defaultColumns],
      rows: parsed.rows.map((r) => [...r]),
    }))
    updateDraftSummary(draftId, {
      signature: getDocContentSignature(parsed),
      data: summarizeDocument(parsed),
    })
    setCopied(false)
    setSampleNotice('Sample dictation applied to this draft. Edit anything or press Undo.')
  }

  function runSummary() {
    updateDraftSummary(draftId, {
      signature: currentSignature,
      data: summarizeDocument(paper),
    })
    setCopied(false)
    if (summaryOpen) {
      summaryPanelRef.current?.focus()
    } else {
      shouldFocusSummaryRef.current = true
      setSummaryOpen(true)
    }
  }

  function closeSummary() {
    shouldFocusSummaryRef.current = false
    setSummaryOpen(false)
    summarizeButtonRef.current?.focus()
  }

  async function copySummary() {
    const { tldr, takeaways, keywords } = storedSummary.data
    const lines = [
      `${getDisplayTitle(paper.title)} — Summary`,
      '',
      tldr,
      ...(takeaways.length ? ['', ...takeaways.map((t) => `- ${t}`)] : []),
      ...(keywords?.length ? ['', `Key terms: ${keywords.join(', ')}`] : []),
    ]
    try {
      await navigator.clipboard.writeText(lines.join('\n'))
      setCopied(true)
      showToast('Summary copied to clipboard')
      setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
      showToast('Could not copy summary', 'error')
    }
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_50%_0%,#e5def0,transparent_60%)] print:bg-none">
      <header data-no-print className="sticky top-0 z-20 border-b border-rule bg-sheet/95 backdrop-blur-md">
        <div className={`${frame} flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3`}>
          <div className="flex items-center gap-3">
            <Wordmark to="/workspace" />
            <span className="hidden h-5 w-px bg-rule sm:inline-block" aria-hidden="true" />
            <div className="hidden sm:block">
              <SaveStatusBadge saveState={saveState} saveError={saveError} onRetry={retrySave} />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button type="button" onClick={handleBackToWorkspace} className={secondary}>
              <Icon name="arrowLeft" size={15} />
              <span>Workspace</span>
            </button>
          </div>
        </div>
      </header>

      <main key={draftId} className={`${frame} py-5 sm:py-8 motion-safe:animate-page-enter`}>
        <div className="mb-3 sm:hidden" data-no-print>
          <SaveStatusBadge saveState={saveState} saveError={saveError} onRetry={retrySave} />
        </div>

        <div
          data-no-print
          className="relative z-30 mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rule bg-sheet p-3 shadow-[0_3px_14px_#302d620d]"
        >
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className={`${secondary} !px-3 disabled:cursor-not-allowed disabled:text-muted`}
              aria-label="Undo edit"
              disabled={!historyMeta.canUndo}
              onClick={() => moveDraftHistory(draftId, -1)}
            >
              <Icon name="undo" />
            </button>
            <button
              type="button"
              className={`${secondary} !px-3 disabled:cursor-not-allowed disabled:text-muted`}
              aria-label="Redo edit"
              disabled={!historyMeta.canRedo}
              onClick={() => moveDraftHistory(draftId, 1)}
            >
              <Icon name="redo" />
            </button>
            <PaperLayoutSelector
              value={theme}
              onChange={(nextLayout) => {
                updateDraftLayout(draftId, nextLayout)
                showToast(`Switched to ${nextLayout}`)
              }}
            />
            <FontSelector
              value={fontId}
              onChange={(nextFont) => {
                updateDraftFont(draftId, nextFont)
                showToast(`Font: ${getDocumentFont(nextFont).name}`)
              }}
            />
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
                {speech.state === 'listening' ? formatTimer(speech.elapsedSeconds) : 'Mic'}
              </a>
            </div>
            <button
              ref={summarizeButtonRef}
              type="button"
              className={secondary}
              onClick={runSummary}
              aria-expanded={summaryOpen}
              aria-controls={summaryOpen ? 'summary-panel' : undefined}
            >
              <Icon name="spark" size={16} /> Summarize
            </button>
            <div ref={exportMenuRef} className={`relative ${exportOpen ? 'z-50' : 'z-10'}`}>
              <button
                ref={exportButton}
                type="button"
                className={primary}
                onClick={() => setExportOpen(!exportOpen)}
                aria-expanded={exportOpen}
                aria-haspopup="menu"
                aria-controls="export-options"
              >
                <Icon name="download" size={17} /> Export
              </button>
              {exportOpen && (
                <div
                  id="export-options"
                  role="menu"
                  aria-label="Export options"
                  className="absolute right-0 top-full z-50 mt-2 grid w-52 rounded-xl border border-rule bg-sheet p-1.5 shadow-[0_14px_36px_#23211f26] motion-safe:animate-slide-down"
                >
                  <button
                    type="button"
                    role="menuitem"
                    className="flex min-h-11 items-center justify-between rounded-lg px-3 text-left text-sm transition-colors hover:bg-wash"
                    onClick={() => {
                      setExportOpen(false)
                      exportButton.current?.focus()
                      window.print()
                    }}
                  >
                    <span className="font-bold text-ink">PDF (print)</span>
                    <span className="text-[10px] font-bold uppercase text-muted">Sheet</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="flex min-h-11 items-center justify-between rounded-lg px-3 text-left text-sm transition-colors hover:bg-wash"
                    onClick={() => {
                      try {
                        exportJpeg(paper, theme, fontId)
                        showToast(`Exported ${theme} as JPEG`)
                      } catch {
                        showToast('JPEG export failed', 'error')
                      }
                      setExportOpen(false)
                      exportButton.current?.focus()
                    }}
                  >
                    <span className="font-bold text-ink">JPEG image</span>
                    <span className="text-[10px] font-bold uppercase text-muted">{layout.shortLabel}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="relative z-10 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          <article
            data-manuscript
            className={`relative min-w-0 overflow-hidden rounded-2xl border shadow-[0_5px_0_#302d621a,0_12px_28px_#302d6218] transition-[background-color,border-color,padding] duration-300 ${layout.paddingClass}`}
            style={{
              backgroundColor: layout.bg,
              borderColor: layout.borderColor,
              color: layout.inkColor,
              fontFamily: docFont.body,
            }}
          >
            {layout.hasMarginLine && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-9 w-[1.5px] sm:left-14 lg:left-16"
                style={{ backgroundColor: layout.marginLineColor }}
              />
            )}

            <div className="relative mx-auto w-full" style={{ maxWidth: layout.contentMaxWidth }}>
              <div
                className={`flex flex-wrap items-center justify-between gap-2 pb-2.5 ${
                  layout.headerStyle === 'double'
                    ? 'border-b-[3px] border-double'
                    : layout.headerStyle === 'ornate'
                      ? 'border-b-2'
                      : 'border-b'
                }`}
                style={{ borderColor: layout.borderColor }}
              >
                <p
                  className="text-xs font-bold tracking-[.15em] uppercase sm:text-sm"
                  style={{ color: layout.kickerColor }}
                >
                  Steno / {layout.name}
                </p>
                <span className="text-[11px] font-bold tracking-[.08em] uppercase" style={{ color: layout.mutedColor }}>
                  {wordCount} {wordCount === 1 ? 'word' : 'words'}
                </span>
              </div>

              <label htmlFor="draft-title" className="sr-only print:hidden">
                Document title
              </label>
              <textarea
                rows={1}
                id="draft-title"
                value={paper.title}
                placeholder="Untitled Draft"
                onChange={(e) => edit('title', e.target.value)}
                className="mt-6 block w-full resize-none rounded-sm bg-transparent placeholder:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-ink [field-sizing:content] print:hidden"
                style={{
                  fontFamily: docFont.heading,
                  fontSize: layout.fontSize.title,
                  lineHeight: layout.lineHeight.title,
                  letterSpacing: layout.letterSpacing.title,
                  fontWeight: docFont.headingWeight,
                  color: layout.inkColor,
                  ...ruledHeadingStyle,
                }}
              />
              <h1
                className="mt-6 hidden break-words print:block"
                style={{
                  fontFamily: docFont.heading,
                  fontSize: layout.fontSize.title,
                  lineHeight: layout.lineHeight.title,
                  letterSpacing: layout.letterSpacing.title,
                  fontWeight: docFont.headingWeight,
                  color: layout.inkColor,
                  ...ruledHeadingStyle,
                }}
              >
                {getDisplayTitle(paper.title)}
              </h1>

              <label htmlFor="draft-intro" className="sr-only print:hidden">
                Document subtitle or introduction
              </label>
              <textarea
                id="draft-intro"
                rows={1}
                value={paper.intro}
                placeholder="Optional subtitle or summary line…"
                onChange={(e) => edit('intro', e.target.value)}
                className="mt-3 block min-h-8 w-full resize-none bg-transparent placeholder:opacity-55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-ink [field-sizing:content] print:hidden"
                style={{
                  fontFamily: docFont.body,
                  fontSize: layout.fontSize.intro,
                  lineHeight: layout.lineHeight.intro,
                  letterSpacing: layout.letterSpacing.body,
                  color: layout.mutedColor,
                  ...ruledBandStyle,
                }}
              />
              {paper.intro && (
                <p
                  className="mt-3 hidden break-words whitespace-pre-wrap print:block"
                  style={{
                    fontFamily: docFont.body,
                    fontSize: layout.fontSize.intro,
                    lineHeight: layout.lineHeight.intro,
                    letterSpacing: layout.letterSpacing.body,
                    color: layout.mutedColor,
                    ...ruledBandStyle,
                  }}
                >
                  {paper.intro}
                </p>
              )}

              <label htmlFor="draft-notes" className="sr-only print:hidden">
                Document content
              </label>
              <textarea
                id="draft-notes"
                rows={5}
                value={paper.notes}
                placeholder="Start typing or press Dictate to speak onto paper…"
                onChange={(e) => edit('notes', e.target.value)}
                className="block min-h-40 w-full resize-y bg-transparent placeholder:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-ink [field-sizing:content] print:hidden"
                style={{
                  marginTop: layout.paragraphGap,
                  fontFamily: docFont.body,
                  fontSize: layout.fontSize.body,
                  lineHeight: layout.lineHeight.body,
                  letterSpacing: layout.letterSpacing.body,
                  color: layout.inkColor,
                  ...ruledBandStyle,
                }}
              />
              {paper.notes && (
                <p
                  className="hidden break-words whitespace-pre-wrap print:block"
                  style={{
                    marginTop: layout.paragraphGap,
                    fontFamily: docFont.body,
                    fontSize: layout.fontSize.body,
                    lineHeight: layout.lineHeight.body,
                    letterSpacing: layout.letterSpacing.body,
                    color: layout.inkColor,
                    ...ruledBandStyle,
                  }}
                >
                  {paper.notes}
                </p>
              )}

              <section
                className={`mt-8 border-t border-dashed pt-6 ${paper.flow.length === 0 ? 'print:hidden' : ''}`}
                style={{ borderColor: layout.borderColor }}
                aria-labelledby="flowchart-heading"
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h2
                    id="flowchart-heading"
                    className="flex items-center gap-2 text-lg font-bold sm:text-xl"
                    style={{ fontFamily: docFont.heading, color: layout.inkColor }}
                  >
                    <Icon name="flow" size={18} /> Process flowchart
                  </h2>
                  {paper.flow.length > 0 && (
                    <span className="text-xs font-bold tracking-[.1em] uppercase print:hidden" style={{ color: layout.mutedColor }}>
                      {paper.flow.length} {paper.flow.length === 1 ? 'step' : 'steps'}
                    </span>
                  )}
                </div>
                {paper.flow.length > 0 && (
                  <div
                    className="rounded-xl border p-4"
                    style={{ backgroundColor: layout.blockBg, borderColor: layout.blockBorder }}
                  >
                    <Flowchart steps={paper.flow} />
                  </div>
                )}
              <div data-no-print className="mt-3 space-y-2 print:hidden">
                {paper.flow.length > 0 && (
                  <ul className="grid gap-1.5 sm:grid-cols-2">
                    {paper.flow.map((label, idx) => (
                      <li
                        key={idx}
                        className="flex items-center gap-1.5 rounded-lg border border-rule bg-sheet px-2 py-1 transition-shadow duration-200 hover:shadow-sm motion-safe:animate-arrive"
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
                    placeholder="Optional: add a flowchart step…"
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

            <section
              className={`mt-8 border-t border-dashed pt-6 ${paper.rows.length === 0 ? 'print:hidden' : ''}`}
              style={{ borderColor: layout.borderColor }}
              aria-labelledby="table-heading"
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2
                  id="table-heading"
                  className="flex items-center gap-2 text-lg font-bold sm:text-xl"
                  style={{ fontFamily: docFont.heading, color: layout.inkColor }}
                >
                  <Icon name="table" size={18} /> Document table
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
              {paper.rows.length > 0 && (
                <div
                  className="overflow-x-auto rounded-xl border"
                  style={{ backgroundColor: layout.blockBg, borderColor: layout.blockBorder }}
                >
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
                              className="w-full rounded bg-transparent px-1.5 py-1 font-bold text-indigo-ink print:hidden"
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
                          <tr key={idx} className="border-t border-rule bg-sheet/60 transition-colors hover:bg-wash/30 motion-safe:animate-arrive">
                            <td className="p-2.5 text-muted">{num}</td>
                            <td className="p-1.5">
                              <input
                                type="text"
                                aria-label={`Row ${idx + 1} ${cols[1]}`}
                                value={name}
                                onChange={(e) => updateRow(idx, 1, e.target.value)}
                                className="w-full rounded bg-transparent px-1.5 py-1 print:hidden"
                              />
                              <span className="hidden px-1.5 py-1 print:inline">{name}</span>
                            </td>
                            <td className="p-1.5">
                              <input
                                type="text"
                                aria-label={`Row ${idx + 1} ${cols[2]}`}
                                value={status}
                                onChange={(e) => updateRow(idx, 2, e.target.value)}
                                className="w-full rounded bg-transparent px-1.5 py-1 text-muted print:hidden"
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
              )}
            </section>
            </div>
          </article>

          <aside
            data-no-print
            className="grid gap-4 lg:sticky lg:top-20"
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
                {speech.state === 'listening' ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#803a48]/80 px-2.5 py-0.5 text-[11px] font-bold text-white">
                    <span className="size-1.5 rounded-full bg-white motion-safe:animate-pulse" aria-hidden="true" />
                    {formatTimer(speech.elapsedSeconds)}
                  </span>
                ) : (
                  speech.transcript &&
                  speech.state === 'idle' && (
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
                  )
                )}
              </div>
              <div className="mt-4 flex items-center gap-3">
                <MicButton state={speech.state} onClick={speech.toggle} />
                <div className="min-w-0 flex-1">
                  <span role="status" className="block text-sm font-bold">
                    {micLabels[speech.state] || 'MIC READY'}
                  </span>
                  <span className="text-[11px] text-[#ccc7ff]">{preferredLang}</span>
                </div>
              </div>
              {speech.state === 'listening' && (
                <div className="mt-3 rounded-xl bg-white/5 px-3 py-1.5 text-[#e1c9f2]">
                  <Wave active className="justify-center" />
                  <p className="mt-1 text-center text-[10px] tracking-[.08em] text-[#ccc7ff] uppercase">
                    Visual recording indicator
                  </p>
                </div>
              )}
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
                type="button"
                disabled={speech.state === 'listening' || speech.state === 'processing' || speech.state === 'requesting'}
                className={`${pill} border-[#aaa395] text-sheet hover:bg-[#47443d] disabled:cursor-not-allowed disabled:opacity-60`}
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

            {summaryOpen && (
            <section
              id="summary-panel"
              ref={summaryPanelRef}
              tabIndex={-1}
              aria-label="Document summary"
              className="rounded-2xl border border-rule bg-sheet p-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-ink motion-safe:animate-slide-down"
            >
              <div className="flex items-center justify-between gap-2">
                <p className={`${kicker} flex items-center gap-2`}>
                  <Icon name="spark" size={17} /> Summary
                </p>
                <div className="flex items-center gap-1.5">
                  {summaryStale ? (
                    <span className="rounded-full bg-apricot px-2 py-0.5 text-[11px] font-bold text-ink">
                      Outdated
                    </span>
                  ) : (
                    storedSummary.data.reductionPct > 0 && (
                      <span className="rounded-full bg-wash px-2 py-0.5 text-[11px] font-bold text-indigo-ink">
                        {storedSummary.data.reductionPct}% shorter
                      </span>
                    )
                  )}
                  <button
                    type="button"
                    onClick={closeSummary}
                    aria-label="Close summary"
                    className="grid size-7 place-items-center rounded-full text-muted transition-colors hover:bg-wash hover:text-ink"
                  >
                    <Icon name="x" size={15} />
                  </button>
                </div>
              </div>
              <p
                key={storedSummary.signature}
                className="mt-3 break-words rounded-xl border border-[#b9b1ce] bg-wash/55 p-3 text-sm leading-relaxed text-ink motion-safe:animate-pop-in"
              >
                {storedSummary.data.tldr}
              </p>
              {storedSummary.data.reductionPct > 0 && (
                <p className="mt-2 text-[11px] font-bold tracking-[.06em] text-muted uppercase">
                  {storedSummary.data.fullWords} → {storedSummary.data.summaryWords} words
                </p>
              )}
              {storedSummary.data.takeaways.length > 0 && (
                <div className="mt-3">
                  <p className="mb-1.5 text-[11px] font-bold tracking-[.12em] text-indigo-ink uppercase">Key points</p>
                  <ul className="space-y-1.5 text-xs leading-relaxed text-muted">
                    {storedSummary.data.takeaways.map((point, idx) => (
                      <li key={`${point}-${idx}`} className="flex items-start gap-2">
                        <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-indigo-ink" aria-hidden="true" />
                        <span className="break-words">{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {storedSummary.data.keywords?.length > 0 && (
                <div className="mt-3">
                  <p className="mb-1.5 text-[11px] font-bold tracking-[.12em] text-indigo-ink uppercase">Key terms</p>
                  <div className="flex flex-wrap gap-1.5">
                    {storedSummary.data.keywords.map((term) => (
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
                Saved locally to this browser under your simulated account.
              </p>
            </section>
            )}
          </aside>
        </div>
      </main>

      <Toast message={toast?.message} tone={toast?.tone} onDismiss={() => setToast(null)} />
    </div>
  )
}
