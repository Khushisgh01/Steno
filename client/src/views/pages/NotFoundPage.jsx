import { useAuth } from '@/controllers/AuthContext'
import { Link } from '@/controllers/RouterContext'
import { Wordmark, frame, kicker, primary, secondary } from '@/views/components/ui'

export function NotFoundPage() {
  const { isAuthenticated } = useAuth()

  return (
    <div className="flex min-h-screen flex-col bg-[radial-gradient(ellipse_at_50%_0%,#e5def0_0%,transparent_58%)]">
      <header className={`${frame} py-4`}>
        <Wordmark to="/" />
      </header>
      <main className={`${frame} flex flex-1 items-center justify-center py-12`}>
        <div className="max-w-md rounded-2xl border border-rule bg-sheet p-8 text-center shadow-[0_6px_0_#302d6214] motion-safe:animate-pop-in">
          <p className={`${kicker} motion-safe:animate-stamp`}>404 / Not found</p>
          <h1 className="mt-2 font-type text-3xl text-ink">Page not found.</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            The page you’re looking for doesn’t exist or may have moved.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            <Link to="/" className={secondary}>
              Back home
            </Link>
            {isAuthenticated && (
              <Link to="/workspace" className={primary}>
                My Workspace
              </Link>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
