import { useEffect, useRef, useState } from 'react'
import { Icon } from '@/views/components/ui'
import { PAPER_LAYOUT_LIST, getPaperLayout } from '@/models/paperLayouts'

export function MiniPaperPreview({ layout }) {
  return (
    <div
      aria-hidden="true"
      className="relative h-14 w-16 shrink-0 overflow-hidden rounded-lg border shadow-xs"
      style={{
        backgroundColor: layout.bg,
        borderColor: layout.borderColor,
      }}
    >
      {layout.hasMarginLine && (
        <span
          className="absolute inset-y-0 left-3 w-px"
          style={{ backgroundColor: layout.marginLineColor }}
        />
      )}
      {layout.headerStyle === 'double' && (
        <span
          className="absolute left-2 right-2 top-2 border-t border-b h-[3px]"
          style={{ borderColor: layout.borderColor }}
        />
      )}
      <div
        className={`relative flex h-full flex-col justify-center gap-1.5 ${layout.hasMarginLine ? 'pl-4 pr-2' : 'px-2.5'}`}
      >
        <span
          className="block h-1.5 w-3/4 rounded-full"
          style={{ backgroundColor: layout.inkColor, opacity: 0.78 }}
        />
        <div className="space-y-1">
          {[100, 86, 64].map((w, i) => (
            <div key={i} className="relative">
              <span
                className="block h-[3px] rounded-full"
                style={{ width: `${w}%`, backgroundColor: layout.mutedColor, opacity: 0.45 }}
              />
              {layout.hasRuledLines && (
                <span
                  className="block mt-[2px] h-px w-full"
                  style={{ backgroundColor: layout.ruleColor }}
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function PaperLayoutSelector({ value, onChange }) {
  const [open, setOpen] = useState(false)
  const [justSelected, setJustSelected] = useState(null)
  const containerRef = useRef(null)
  const buttonRef = useRef(null)
  const current = getPaperLayout(value)

  useEffect(() => {
    if (!open) return
    function handleOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false)
      }
    }
    function handleEscape(event) {
      if (event.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [open])

  function handleSelect(layoutId) {
    onChange(layoutId)
    setJustSelected(layoutId)
    setOpen(false)
    buttonRef.current?.focus()
    setTimeout(() => setJustSelected(null), 350)
  }

  return (
    <div ref={containerRef} className={`relative ${open ? 'z-50' : 'z-10'}`}>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Paper layout: ${current.name}. Click to change.`}
        className={`inline-flex min-h-11 items-center gap-2 rounded-full border border-rule bg-paper px-3.5 text-sm font-bold text-ink transition-[background-color,border-color,transform,box-shadow] duration-150 hover:border-indigo-ink/60 hover:bg-sheet motion-safe:active:scale-[.97] ${justSelected ? 'motion-safe:animate-select-bounce' : ''}`}
      >
        <span
          aria-hidden="true"
          className="relative size-4 shrink-0 overflow-hidden rounded-sm border"
          style={{ backgroundColor: current.bg, borderColor: current.borderColor }}
        >
          {current.hasMarginLine && (
            <span
              className="absolute inset-y-0 left-1 w-px"
              style={{ backgroundColor: current.marginLineColor }}
            />
          )}
          {current.hasRuledLines && (
            <span
              className="absolute inset-x-0 top-1/2 h-px"
              style={{ backgroundColor: current.ruleColor }}
            />
          )}
        </span>
        <span className="max-w-[115px] truncate sm:max-w-none">{current.name}</span>
        <span
          aria-hidden="true"
          className={`text-muted transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </span>
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Choose paper layout"
          className="absolute left-0 top-full z-50 mt-2 w-[min(320px,calc(100vw-2rem))] rounded-2xl border border-rule bg-sheet p-2 shadow-[0_14px_36px_#23211f24] motion-safe:animate-slide-down"
        >
          <p className="px-2.5 pb-1.5 pt-1 text-[11px] font-bold tracking-[.12em] text-indigo-ink uppercase">
            Paper layout
          </p>
          <div className="grid gap-1">
            {PAPER_LAYOUT_LIST.map((layout) => {
              const selected = layout.id === current.id
              return (
                <button
                  key={layout.id}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => handleSelect(layout.id)}
                  className={`flex w-full items-center gap-3 rounded-xl border p-2 text-left transition-[background-color,border-color,transform] duration-150 motion-safe:active:scale-[.98] ${
                    selected
                      ? 'border-indigo-ink bg-wash/75 shadow-xs'
                      : 'border-transparent hover:border-rule hover:bg-paper'
                  }`}
                >
                  <MiniPaperPreview layout={layout} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-bold text-ink">{layout.name}</span>
                      {selected && (
                        <span className="inline-grid size-5 shrink-0 place-items-center rounded-full bg-indigo-ink text-sheet motion-safe:animate-success-pop">
                          <Icon name="check" size={12} />
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[11px] leading-snug text-muted line-clamp-2">
                      {layout.description}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
          <p className="mt-2 border-t border-rule px-2.5 pt-2 text-[11px] text-muted">
            Changing layout keeps your font, text, flowcharts, and tables intact.
          </p>
        </div>
      )}
    </div>
  )
}
