import { useAuth } from '@/context/AuthContext'
import { useDrafts } from '@/context/DraftContext'
import { Link, useRouter } from '@/context/RouterContext'
import { Navbar } from '@/components/Navbar'
import { Flowchart, Icon, frame, kicker, primary, secondary } from '@/components/ui'
import { paperThemes, sampleTemplates } from '@/lib/docUtils'

export function TemplatesPage() {
  const { isAuthenticated } = useAuth()
  const { createDraft } = useDrafts()
  const { navigate } = useRouter()

  function handleUseTemplate(template) {
    if (!isAuthenticated) {
      navigate('/login?next=%2Ftemplates')
      return
    }
    const created = createDraft({
      content: {
        ...template.doc,
        flow: [...(template.doc.flow || [])],
        columns: [...(template.doc.columns || ['No.', 'Section', 'Status'])],
        rows: (template.doc.rows || []).map((r) => [...r]),
      },
      layout: template.layout,
    })
    if (created) {
      navigate(`/editor/${created.id}`)
    }
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_50%_0%,#e5def0_0%,transparent_52%)]">
      <Navbar variant={isAuthenticated ? 'app' : 'landing'} />

      <main className={`${frame} py-8 sm:py-10 motion-safe:animate-page-enter`}>
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-6 motion-safe:animate-arrive">
          <div>
            <p className={kicker}>Sample documents</p>
            <h1 className="mt-2 font-type text-3xl tracking-[-.04em] text-ink sm:text-4xl">
              Templates
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-muted">
              Opening a template always creates a new, independent draft — it never overwrites your existing saved documents.
            </p>
          </div>
          {isAuthenticated && (
            <Link to="/workspace" className={secondary}>
              <Icon name="arrowLeft" size={16} /> Back to workspace
            </Link>
          )}
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          {sampleTemplates.map((template, idx) => (
            <article
              key={template.id}
              style={{ animationDelay: `${idx * 80}ms` }}
              className="group flex flex-col rounded-2xl border border-rule bg-sheet shadow-[0_4px_0_#302d6214] transition-[transform,box-shadow,border-color] duration-250 motion-safe:animate-card-in motion-safe:hover:-translate-y-1.5 hover:border-indigo-ink/55 hover:shadow-[0_12px_26px_#302d621c]"
            >
              <div
                className={`flex-1 rounded-t-2xl border-b border-rule p-5 ${paperThemes[template.layout] || paperThemes['Plain paper']}`}
              >
                <p className="text-[11px] font-bold tracking-[.12em] text-indigo-ink uppercase">
                  {template.label} · {template.layout}
                </p>
                <h2 className="mt-2 font-type text-2xl leading-snug text-ink">
                  {template.doc.title}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-muted">{template.description}</p>

                {template.doc.flow?.length > 0 && (
                  <div className="mt-4 rounded-xl border border-rule bg-paper/75 p-2.5">
                    <Flowchart steps={template.doc.flow.slice(0, 3)} compact />
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 p-4">
                <span className="text-xs text-muted">
                  {template.doc.flow?.length || 0} flow · {template.doc.rows?.length || 0} rows
                </span>
                <button
                  type="button"
                  onClick={() => handleUseTemplate(template)}
                  className={`${primary} !min-h-10 !px-4 text-xs`}
                >
                  {isAuthenticated ? 'Use template' : 'Sign in to use'}
                </button>
              </div>
            </article>
          ))}
        </div>
      </main>
    </div>
  )
}
