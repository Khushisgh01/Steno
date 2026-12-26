import { useEffect, useRef, useState } from 'react'
import { countWords, formatRelativeTime, getDisplayTitle } from '@/models/docUtils'
import { getDocumentFont, getPaperLayout } from '@/models/paperLayouts'
import { Icon } from '@/views/components/ui'

function getPreviewText(draft) {
  const intro = (draft.intro || '').trim()
  if (intro) return intro
  const notes = (draft.notes || '').trim().replace(/\s+/g, ' ')
  if (notes) return notes
  if (draft.flow?.length > 0) return `Flowchart: ${draft.flow.join(' → ')}`
  if (draft.rows?.length > 0) return `Table with ${draft.rows.length} ${draft.rows.length === 1 ? 'row' : 'rows'}`
  return 'Blank document — click to start writing or dictating.'
}

export function DocumentCard({
  draft,
  view = 'grid',
  index = 0,
  onOpen,
  onRename,
  onDuplicate,
  onDelete,
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [renaming, setRenaming] = useState(false)
  const [titleInput, setTitleInput] = useState(draft.title || '')
  const menuRef = useRef(null)
  const menuBtnRef = useRef(null)
  const renameInputRef = useRef(null)

  const displayTitle = getDisplayTitle(draft.title)
  const preview = getPreviewText(draft)
  const words = countWords(`${draft.title} ${draft.intro} ${draft.notes}`)
  const hasFlow = (draft.flow || []).length > 0
  const hasTable = (draft.rows || []).length > 0
  const layout = getPaperLayout(draft.layout)
  const font = getDocumentFont(draft.font)

  useEffect(() => {
    setTitleInput(draft.title || '')
  }, [draft.title])

  useEffect(() => {
    if (renaming) {
      renameInputRef.current?.focus()
      renameInputRef.current?.select()
    }
  }, [renaming])

  useEffect(() => {
    if (!menuOpen) return
    function handleOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false)
      }
    }
    function handleEscape(event) {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        menuBtnRef.current?.focus()
      }
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [menuOpen])

  function submitRename(event) {
    event?.preventDefault()
    onRename(draft.id, titleInput)
    setRenaming(false)
  }

  function renderContextMenu() {
    return (
      <div className={`relative ${menuOpen ? 'z-30' : 'z-10'}`} ref={menuRef}>
        <button
          ref={menuBtnRef}
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            setMenuOpen((open) => !open)
          }}
          aria-label={`Actions for ${displayTitle}`}
          aria-expanded={menuOpen}
          aria-haspopup="menu"
          className="grid size-9 place-items-center rounded-full text-muted transition-colors hover:bg-wash hover:text-ink"
        >
          <Icon name="moreVertical" size={18} />
        </button>

        {menuOpen && (
          <div
            role="menu"
            className="absolute right-0 top-full z-40 mt-1 w-44 rounded-xl border border-rule bg-sheet p-1.5 shadow-[0_10px_28px_#23211f24] motion-safe:animate-slide-down"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false)
                onOpen(draft.id)
              }}
              className="flex min-h-9 w-full items-center gap-2 rounded-lg px-2.5 text-left text-sm text-ink hover:bg-wash"
            >
              <Icon name="diagonal" size={15} /> Open
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false)
                setRenaming(true)
              }}
              className="flex min-h-9 w-full items-center gap-2 rounded-lg px-2.5 text-left text-sm text-ink hover:bg-wash"
            >
              <Icon name="edit" size={15} /> Rename
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false)
                onDuplicate(draft.id)
              }}
              className="flex min-h-9 w-full items-center gap-2 rounded-lg px-2.5 text-left text-sm text-ink hover:bg-wash"
            >
              <Icon name="copy" size={15} /> Duplicate
            </button>
            <div className="my-1 border-t border-rule" />
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false)
                onDelete(draft)
              }}
              className="flex min-h-9 w-full items-center gap-2 rounded-lg px-2.5 text-left text-sm font-bold text-[#803a48] hover:bg-[#f5dce0]/70"
            >
              <Icon name="trash" size={15} /> Delete
            </button>
          </div>
        )}
      </div>
    )
  }

  if (view === 'list') {
    return (
      <article
        style={{ animationDelay: `${Math.min(index, 10) * 45}ms` }}
        className={`relative flex items-center justify-between gap-3 rounded-xl border border-rule bg-sheet px-4 py-3 transition-[border-color,transform,box-shadow] duration-200 motion-safe:animate-card-in motion-safe:hover:translate-x-1 hover:border-indigo-ink/50 hover:shadow-[0_4px_14px_#302d6212] ${menuOpen ? 'z-20' : ''}`}
      >
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <button
            type="button"
            onClick={() => onOpen(draft.id)}
            aria-label={`Open ${displayTitle}`}
            className="hidden size-10 shrink-0 rounded-lg border sm:grid sm:place-items-center"
            style={{ backgroundColor: layout.bg, borderColor: layout.borderColor }}
          >
            <Icon name="page" size={16} />
          </button>
          <div className="min-w-0 flex-1">
            {renaming ? (
              <form onSubmit={submitRename} className="flex items-center gap-2">
                <input
                  ref={renameInputRef}
                  type="text"
                  value={titleInput}
                  onChange={(e) => setTitleInput(e.target.value)}
                  onBlur={submitRename}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      setTitleInput(draft.title || '')
                      setRenaming(false)
                    }
                  }}
                  placeholder="Untitled Draft"
                  className="min-h-8 w-full max-w-xs rounded-lg border border-indigo-ink bg-sheet px-2 text-sm font-bold text-ink"
                />
              </form>
            ) : (
              <button
                type="button"
                onClick={() => onOpen(draft.id)}
                className="block max-w-full truncate text-left text-sm font-bold text-ink hover:text-indigo-ink"
              >
                {displayTitle}
              </button>
            )}
            <p className="truncate text-xs text-muted">{preview}</p>
          </div>
        </div>

        <div className="hidden items-center gap-4 text-xs text-muted md:flex">
          <span>{draft.layout || 'Plain paper'}</span>
          <span className="w-20 text-right">{words} words</span>
          <span className="w-24 text-right">{formatRelativeTime(draft.updatedAt)}</span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <span className="text-xs text-muted md:hidden">{formatRelativeTime(draft.updatedAt)}</span>
          {renderContextMenu()}
        </div>
      </article>
    )
  }

  return (
    <article
      style={{ animationDelay: `${Math.min(index, 10) * 55}ms` }}
      className={`group relative flex flex-col rounded-2xl border border-rule bg-sheet shadow-[0_3px_0_#302d6210] transition-[border-color,transform,box-shadow] duration-250 motion-safe:animate-card-in motion-safe:hover:-translate-y-1.5 hover:border-indigo-ink/60 hover:shadow-[0_10px_24px_#302d621c] ${menuOpen ? 'z-20' : ''}`}
    >
      <button
        type="button"
        onClick={() => onOpen(draft.id)}
        className={`relative block h-36 w-full overflow-hidden rounded-t-2xl border-b p-4 text-left transition-opacity ${layout.hasMarginLine ? 'pl-8' : ''}`}
        style={{ backgroundColor: layout.bg, borderColor: layout.borderColor, color: layout.inkColor }}
      >
        {layout.hasMarginLine && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-5 w-px"
            style={{ backgroundColor: layout.marginLineColor }}
          />
        )}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-3 rounded-full border border-rule bg-sheet/90 px-2 py-0.5 text-[10px] font-bold text-indigo-ink opacity-0 transition-[opacity,transform] duration-150 motion-safe:translate-y-1 group-hover:opacity-100 group-hover:translate-y-0"
        >
          Open →
        </span>
        <p
          className="text-base leading-snug line-clamp-2"
          style={{
            fontFamily: font.heading,
            fontWeight: font.headingWeight,
            color: layout.inkColor,
          }}
        >
          {displayTitle}
        </p>
        <p
          className="mt-1.5 text-xs leading-relaxed line-clamp-3"
          style={{ fontFamily: font.body, color: layout.mutedColor }}
        >
          {preview}
        </p>
        {(hasFlow || hasTable) && (
          <div className="mt-2.5 flex flex-wrap gap-1.5 text-[10px] font-bold tracking-[.06em] text-indigo-ink uppercase">
            {hasFlow && (
              <span className="inline-flex items-center gap-1 rounded bg-wash/85 px-1.5 py-0.5">
                <Icon name="flow" size={11} /> Flow ({draft.flow.length})
              </span>
            )}
            {hasTable && (
              <span className="inline-flex items-center gap-1 rounded bg-wash/85 px-1.5 py-0.5">
                <Icon name="table" size={11} /> Table ({draft.rows.length})
              </span>
            )}
          </div>
        )}
      </button>

      <div className="flex items-start justify-between gap-2 p-3.5">
        <div className="min-w-0 flex-1">
          {renaming ? (
            <form onSubmit={submitRename}>
              <input
                ref={renameInputRef}
                type="text"
                value={titleInput}
                onChange={(e) => setTitleInput(e.target.value)}
                onBlur={submitRename}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setTitleInput(draft.title || '')
                    setRenaming(false)
                  }
                }}
                placeholder="Untitled Draft"
                className="min-h-8 w-full rounded-lg border border-indigo-ink bg-sheet px-2 text-sm font-bold text-ink"
              />
            </form>
          ) : (
            <button
              type="button"
              onClick={() => onOpen(draft.id)}
              className="block max-w-full truncate text-left text-sm font-bold text-ink hover:text-indigo-ink"
            >
              {displayTitle}
            </button>
          )}
          <p className="mt-0.5 text-xs text-muted">
            {formatRelativeTime(draft.updatedAt)} · {draft.layout || 'Plain paper'} · {font.name}
          </p>
        </div>
        {renderContextMenu()}
      </div>
    </article>
  )
}
