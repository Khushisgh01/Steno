import { useMemo, useState } from 'react'
import { useAuth } from '@/controllers/AuthContext'
import { useDrafts } from '@/controllers/DraftContext'
import { Link, useRouter } from '@/controllers/RouterContext'
import { Navbar } from '@/views/components/Navbar'
import { DocumentCard } from '@/views/components/DocumentCard'
import { NewDraftDialog } from '@/views/components/NewDraftDialog'
import { ConfirmDialog, Icon, Toast, frame, kicker, primary, secondary } from '@/views/components/ui'
import { getDisplayTitle } from '@/models/docUtils'
import { DEFAULT_FONT, DEFAULT_LAYOUT } from '@/models/paperLayouts'

function matchesQuery(draft, query) {
  if (!query) return true
  const q = query.toLowerCase()
  const haystack = [
    draft.title || '',
    draft.intro || '',
    draft.notes || '',
    ...(draft.flow || []),
    ...(draft.rows || []).flat(),
  ]
    .join(' ')
    .toLowerCase()
  return haystack.includes(q)
}

export function WorkspacePage() {
  const { user } = useAuth()
  const { drafts, isReady, createDraft, duplicateDraft, renameDraft, deleteDraft } = useDrafts()
  const { navigate } = useRouter()

  const [query, setQuery] = useState('')
  const [sortBy, setSortBy] = useState('updated') // updated | created | name
  const [view, setView] = useState('grid') // grid | list
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [newDraftOpen, setNewDraftOpen] = useState(false)
  const [toast, setToast] = useState('')

  function notify(msg) {
    setToast(msg)
    setTimeout(() => setToast(''), 2400)
  }

  const recentDrafts = useMemo(() => {
    return [...drafts]
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      .slice(0, 3)
  }, [drafts])

  const filteredDrafts = useMemo(() => {
    const trimmed = query.trim()
    const matches = drafts.filter((d) => matchesQuery(d, trimmed))
    return matches.sort((a, b) => {
      if (sortBy === 'name') {
        return getDisplayTitle(a.title).localeCompare(getDisplayTitle(b.title))
      }
      if (sortBy === 'created') {
        return new Date(b.createdAt) - new Date(a.createdAt)
      }
      return new Date(b.updatedAt) - new Date(a.updatedAt)
    })
  }, [drafts, query, sortBy])

  function handleNewDraft() {
    setNewDraftOpen(true)
  }

  function handleCreateDraft({ layout, font }) {
    setNewDraftOpen(false)
    const created = createDraft({ layout, font })
    if (created) navigate(`/editor/${created.id}`)
  }

  function handleOpen(draftId) {
    navigate(`/editor/${draftId}`)
  }

  function handleConfirmDelete() {
    if (!deleteTarget) return
    const title = getDisplayTitle(deleteTarget.title)
    deleteDraft(deleteTarget.id)
    setDeleteTarget(null)
    notify(`Deleted “${title}”`)
  }

  function handleDuplicate(draftId) {
    const copy = duplicateDraft(draftId)
    if (copy) notify(`Duplicated “${getDisplayTitle(copy.title)}”`)
  }

  function handleRename(draftId, title) {
    renameDraft(draftId, title)
    notify('Draft renamed')
  }

  const showRecent = drafts.length > 0 && !query.trim()

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_50%_0%,#e5def0_0%,transparent_52%)]">
      <Navbar variant="app" />

      <main className={`${frame} py-8 sm:py-10 motion-safe:animate-page-enter`}>
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-6 motion-safe:animate-arrive">
          <div>
            <p className={kicker}>Personal workspace</p>
            <h1 className="mt-2 font-type text-3xl tracking-[-.04em] text-ink sm:text-4xl">
              {user?.displayName ? `${user.displayName}’s drafts` : 'Your drafts'}
            </h1>
            <p className="mt-1.5 text-sm text-muted">
              {drafts.length} {drafts.length === 1 ? 'document' : 'documents'} saved locally in this browser.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link to="/templates" className={secondary}>
              <Icon name="page" size={16} /> Templates
            </Link>
            <button type="button" onClick={handleNewDraft} className={primary}>
              <Icon name="plus" size={17} /> New Draft
            </button>
          </div>
        </div>

        {!isReady ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading your drafts">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-52 rounded-2xl border border-rule bg-sheet/80 motion-safe:animate-shimmer"
                style={{ animationDelay: `${i * 120}ms` }}
              />
            ))}
          </div>
        ) : drafts.length === 0 ? (
          <section className="mx-auto mt-10 max-w-lg rounded-2xl border border-dashed border-rule bg-sheet p-8 text-center shadow-[0_6px_0_#302d6210] motion-safe:animate-pop-in sm:p-10">
            <div className="mx-auto grid size-14 place-items-center rounded-2xl border border-rule bg-wash text-indigo-ink motion-safe:animate-float">
              <Icon name="page" size={26} />
            </div>
            <h2 className="mt-5 font-type text-2xl text-ink">Your desk is blank.</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Start a fresh document to type or dictate freely, or open a sample template to explore Steno’s structure.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2.5">
              <button type="button" onClick={handleNewDraft} className={primary}>
                <Icon name="plus" size={17} /> New Draft
              </button>
              <Link to="/templates" className={secondary}>
                Browse templates
              </Link>
            </div>
          </section>
        ) : (
          <div className="mt-7 space-y-9">
            {showRecent && (
              <section aria-labelledby="recent-heading">
                <div className="mb-3.5 flex items-center justify-between gap-2">
                  <h2 id="recent-heading" className="font-type text-xl text-ink">
                    Recently edited
                  </h2>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {recentDrafts.map((draft, idx) => (
                    <DocumentCard
                      key={`recent-${draft.id}`}
                      draft={draft}
                      index={idx}
                      view="grid"
                      onOpen={handleOpen}
                      onRename={handleRename}
                      onDuplicate={handleDuplicate}
                      onDelete={setDeleteTarget}
                    />
                  ))}
                </div>
              </section>
            )}

            <section aria-labelledby="all-drafts-heading">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 id="all-drafts-heading" className="font-type text-xl text-ink">
                  {query.trim() ? 'Search results' : 'All saved drafts'}
                </h2>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
                      <Icon name="search" size={15} />
                    </span>
                    <label htmlFor="workspace-search" className="sr-only">
                      Search drafts
                    </label>
                    <input
                      id="workspace-search"
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search drafts…"
                      className="min-h-10 w-48 rounded-full border border-rule bg-sheet pl-9 pr-3 text-sm text-ink placeholder:text-muted/80 focus:border-indigo-ink focus:outline-none sm:w-60"
                    />
                  </div>

                  <label htmlFor="workspace-sort" className="sr-only">
                    Sort drafts
                  </label>
                  <select
                    id="workspace-sort"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="min-h-10 rounded-full border border-rule bg-sheet px-3 text-sm text-ink focus:border-indigo-ink focus:outline-none"
                  >
                    <option value="updated">Last modified</option>
                    <option value="created">Created date</option>
                    <option value="name">Name (A–Z)</option>
                  </select>

                  <div
                    role="group"
                    aria-label="View mode"
                    className="inline-flex rounded-full border border-rule bg-sheet p-0.5"
                  >
                    <button
                      type="button"
                      onClick={() => setView('grid')}
                      aria-label="Grid view"
                      aria-pressed={view === 'grid'}
                      className={`grid size-9 place-items-center rounded-full transition-colors ${view === 'grid' ? 'bg-indigo-ink text-sheet' : 'text-muted hover:text-ink'}`}
                    >
                      <Icon name="grid" size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setView('list')}
                      aria-label="List view"
                      aria-pressed={view === 'list'}
                      className={`grid size-9 place-items-center rounded-full transition-colors ${view === 'list' ? 'bg-indigo-ink text-sheet' : 'text-muted hover:text-ink'}`}
                    >
                      <Icon name="list" size={16} />
                    </button>
                  </div>
                </div>
              </div>

              {filteredDrafts.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-rule bg-sheet p-8 text-center">
                  <p className="text-sm font-bold text-ink">No drafts match “{query.trim()}”.</p>
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className={`${secondary} mt-4 !min-h-9 !px-4 text-xs`}
                  >
                    Clear search
                  </button>
                </div>
              ) : view === 'grid' ? (
                <div key="grid-view" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredDrafts.map((draft, idx) => (
                    <DocumentCard
                      key={draft.id}
                      draft={draft}
                      index={idx}
                      view="grid"
                      onOpen={handleOpen}
                      onRename={handleRename}
                      onDuplicate={handleDuplicate}
                      onDelete={setDeleteTarget}
                    />
                  ))}
                </div>
              ) : (
                <div key="list-view" className="grid gap-2">
                  {filteredDrafts.map((draft, idx) => (
                    <DocumentCard
                      key={draft.id}
                      draft={draft}
                      index={idx}
                      view="list"
                      onOpen={handleOpen}
                      onRename={handleRename}
                      onDuplicate={handleDuplicate}
                      onDelete={setDeleteTarget}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        <p className="mt-12 border-t border-rule pt-4 text-xs text-muted">
          Note: Drafts are stored in your browser’s local storage under this simulated account ID. Browser-based account separation does not provide real security.
        </p>
      </main>

      <NewDraftDialog
        open={newDraftOpen}
        initialLayout={user?.preferences?.defaultLayout || DEFAULT_LAYOUT}
        initialFont={user?.preferences?.defaultFont || DEFAULT_FONT}
        onCreate={handleCreateDraft}
        onCancel={() => setNewDraftOpen(false)}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete draft?"
        description={
          deleteTarget
            ? `“${getDisplayTitle(deleteTarget.title)}” will be permanently removed from this browser.`
            : ''
        }
        confirmLabel="Delete draft"
        destructive
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <Toast message={toast} onDismiss={() => setToast('')} />
    </div>
  )
}
