import { useEffect, useRef, useState } from 'react'
import { MiniPaperPreview } from '@/views/components/PaperLayoutSelector'
import { Icon, kicker, primary, secondary } from '@/views/components/ui'
import {
  DEFAULT_FONT,
  DEFAULT_LAYOUT,
  DOCUMENT_FONT_LIST,
  PAPER_LAYOUT_LIST,
  getDocumentFont,
  getPaperLayout,
} from '@/models/paperLayouts'

export function NewDraftDialog({
  open,
  initialLayout = DEFAULT_LAYOUT,
  initialFont = DEFAULT_FONT,
  onCreate,
  onCancel,
}) {
  const [selectedLayout, setSelectedLayout] = useState(initialLayout)
  const [selectedFont, setSelectedFont] = useState(initialFont)
  const closeRef = useRef(null)

  useEffect(() => {
    if (!open) return
    setSelectedLayout(initialLayout || DEFAULT_LAYOUT)
    setSelectedFont(initialFont || DEFAULT_FONT)
    closeRef.current?.focus()

    function handleKeyDown(event) {
      if (event.key === 'Escape') onCancel()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, initialLayout, initialFont, onCancel])

  if (!open) return null

  const layout = getPaperLayout(selectedLayout)
  const font = getDocumentFont(selectedFont)

  function handleSubmit(event) {
    event.preventDefault()
    onCreate({ layout: selectedLayout, font: selectedFont })
  }

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-ink/45 p-4 backdrop-blur-[2px] motion-safe:animate-fade-in"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-draft-dialog-title"
        aria-describedby="new-draft-dialog-desc"
        className="my-auto w-full max-w-2xl rounded-2xl border border-rule bg-sheet p-5 shadow-2xl motion-safe:animate-pop-in sm:p-6"
      >
        <div className="flex items-start justify-between gap-3 border-b border-rule pb-4">
          <div>
            <p className={kicker}>New draft</p>
            <h2 id="new-draft-dialog-title" className="mt-1 font-type text-2xl text-ink sm:text-3xl">
              Choose paper &amp; font
            </h2>
            <p id="new-draft-dialog-desc" className="mt-1 text-xs text-muted sm:text-sm">
              Pick any paper type and any font separately — you can always switch either later.
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onCancel}
            aria-label="Close new draft dialog"
            className="grid size-9 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-wash hover:text-ink"
          >
            <Icon name="x" size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          {/* Paper type selector */}
          <fieldset>
            <legend className="mb-2.5 flex items-center justify-between text-xs font-bold tracking-[.1em] text-indigo-ink uppercase">
              <span>1. Paper type</span>
            </legend>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {PAPER_LAYOUT_LIST.map((item) => {
                const active = item.id === selectedLayout
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedLayout(item.id)}
                    className={`flex w-full items-center gap-3 rounded-xl border p-2.5 text-left transition-[background-color,border-color,box-shadow,transform] duration-150 motion-safe:active:scale-[.98] ${
                      active
                        ? 'border-indigo-ink bg-wash/75 shadow-xs'
                        : 'border-rule bg-paper/55 hover:border-indigo-ink/45 hover:bg-paper'
                    }`}
                  >
                    <MiniPaperPreview layout={item} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-bold text-ink">{item.name}</span>
                        {active && (
                          <span className="inline-grid size-5 shrink-0 place-items-center rounded-full bg-indigo-ink text-sheet motion-safe:animate-success-pop">
                            <Icon name="check" size={12} />
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-muted">
                        {item.description}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          </fieldset>

          {/* Independent font selector */}
          <fieldset>
            <legend className="mb-2.5 flex items-center justify-between text-xs font-bold tracking-[.1em] text-indigo-ink uppercase">
              <span>2. Font</span>
            </legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {DOCUMENT_FONT_LIST.map((item) => {
                const active = item.id === selectedFont
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedFont(item.id)}
                    className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-[background-color,border-color,box-shadow,transform] duration-150 motion-safe:active:scale-[.98] ${
                      active
                        ? 'border-indigo-ink bg-wash/75 shadow-xs'
                        : 'border-rule bg-paper/55 hover:border-indigo-ink/45 hover:bg-paper'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="grid size-9 shrink-0 place-items-center rounded-lg border border-rule bg-sheet text-base leading-none text-ink"
                      style={{ fontFamily: item.heading, fontWeight: item.headingWeight }}
                    >
                      Aa
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className="truncate text-sm text-ink"
                          style={{ fontFamily: item.heading, fontWeight: item.headingWeight }}
                        >
                          {item.name}
                        </span>
                        {active && (
                          <span className="inline-grid size-4 shrink-0 place-items-center rounded-full bg-indigo-ink text-sheet motion-safe:animate-success-pop">
                            <Icon name="check" size={10} />
                          </span>
                        )}
                      </div>
                      <p className="truncate text-[11px] text-muted">{item.category}</p>
                    </div>
                  </button>
                )
              })}
            </div>
          </fieldset>

          {/* Combined live preview */}
          <div
            aria-label={`Live preview: ${layout.name} paper with ${font.name} font`}
            className={`relative overflow-hidden rounded-xl border p-4 transition-[background-color,border-color] duration-200 ${layout.hasMarginLine ? 'pl-10' : ''}`}
            style={{
              backgroundColor: layout.bg,
              borderColor: layout.borderColor,
              color: layout.inkColor,
            }}
          >
            {layout.hasMarginLine && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-6 w-[1.5px]"
                style={{ backgroundColor: layout.marginLineColor }}
              />
            )}
            <div
              className={`flex items-center justify-between gap-2 pb-1.5 text-[10px] font-bold tracking-[.14em] uppercase ${
                layout.headerStyle === 'double'
                  ? 'border-b-[3px] border-double'
                  : layout.headerStyle === 'ornate'
                    ? 'border-b-2'
                    : 'border-b'
              }`}
              style={{ borderColor: layout.borderColor, color: layout.kickerColor }}
            >
              <span>Preview · {layout.name}</span>
              <span>{font.name}</span>
            </div>
            <p
              className="mt-2.5 text-lg leading-snug sm:text-xl"
              style={{
                fontFamily: font.heading,
                fontWeight: font.headingWeight,
                color: layout.inkColor,
              }}
            >
              Speak it onto paper
            </p>
            <p
              className="mt-1 text-xs leading-relaxed sm:text-sm"
              style={{
                fontFamily: font.body,
                color: layout.mutedColor,
                backgroundImage: layout.hasRuledLines
                  ? `linear-gradient(to bottom, transparent 21px, ${layout.ruleColor} 21px, ${layout.ruleColor} 22px)`
                  : undefined,
                backgroundSize: layout.hasRuledLines ? '100% 22px' : undefined,
                lineHeight: layout.hasRuledLines ? '22px' : undefined,
              }}
            >
              Your notes, flowcharts, and tables will open on {layout.name} in {font.name}.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-rule pt-4">
            <button type="button" onClick={onCancel} className={secondary}>
              Cancel
            </button>
            <button type="submit" className={primary}>
              <Icon name="plus" size={16} /> Create draft
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
