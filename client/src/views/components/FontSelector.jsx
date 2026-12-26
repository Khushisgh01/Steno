import { useEffect, useRef, useState } from 'react'
import { Icon } from '@/views/components/ui'
import { DOCUMENT_FONT_LIST, getDocumentFont } from '@/models/paperLayouts'

export function FontSelector({ value, onChange }) {
  const [open, setOpen] = useState(false)
  const [justSelected, setJustSelected] = useState(null)
  const containerRef = useRef(null)
  const buttonRef = useRef(null)
  const current = getDocumentFont(value)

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

  function handleSelect(fontId) {
    onChange(fontId)
    setJustSelected(fontId)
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
        aria-label={`Font: ${current.name}. Click to change.`}
        className={`inline-flex min-h-11 items-center gap-2 rounded-full border border-rule bg-paper px-3.5 text-sm font-bold text-ink transition-[background-color,border-color,transform,box-shadow] duration-150 hover:border-indigo-ink/60 hover:bg-sheet motion-safe:active:scale-[.97] ${justSelected ? 'motion-safe:animate-select-bounce' : ''}`}
      >
        <span
          aria-hidden="true"
          className="inline-grid size-5 shrink-0 place-items-center rounded border border-rule bg-sheet text-[11px] leading-none text-indigo-ink"
          style={{ fontFamily: current.heading, fontWeight: current.headingWeight }}
        >
          Aa
        </span>
        <span className="max-w-[120px] truncate sm:max-w-none">{current.name}</span>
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
          aria-label="Choose document font"
          className="absolute left-0 top-full z-50 mt-2 w-[min(320px,calc(100vw-2rem))] rounded-2xl border border-rule bg-sheet p-2 shadow-[0_14px_36px_#23211f24] motion-safe:animate-slide-down"
        >
          <p className="px-2.5 pb-1.5 pt-1 text-[11px] font-bold tracking-[.12em] text-indigo-ink uppercase">
            Document font
          </p>
          <div className="grid gap-1">
            {DOCUMENT_FONT_LIST.map((font) => {
              const selected = font.id === current.id
              return (
                <button
                  key={font.id}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => handleSelect(font.id)}
                  className={`flex w-full items-center gap-3 rounded-xl border p-2 text-left transition-[background-color,border-color,transform] duration-150 motion-safe:active:scale-[.98] ${
                    selected
                      ? 'border-indigo-ink bg-wash/75 shadow-xs'
                      : 'border-transparent hover:border-rule hover:bg-paper'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="grid size-10 shrink-0 place-items-center rounded-lg border border-rule bg-paper text-lg leading-none text-ink"
                    style={{ fontFamily: font.heading, fontWeight: font.headingWeight }}
                  >
                    Aa
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="truncate text-sm text-ink"
                        style={{ fontFamily: font.heading, fontWeight: font.headingWeight }}
                      >
                        {font.name}
                      </span>
                      {selected && (
                        <span className="inline-grid size-5 shrink-0 place-items-center rounded-full bg-indigo-ink text-sheet motion-safe:animate-success-pop">
                          <Icon name="check" size={12} />
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-muted">
                      {font.category} · {font.description}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
          <p className="mt-2 border-t border-rule px-2.5 pt-2 text-[11px] text-muted">
            Font is independent of paper type and keeps your layout intact.
          </p>
        </div>
      )}
    </div>
  )
}
