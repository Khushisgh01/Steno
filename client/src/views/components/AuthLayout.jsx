import { Link } from '@/controllers/RouterContext'
import { Wordmark, frame, kicker } from '@/views/components/ui'

export function AuthLayout({ label, title, description, children, footer }) {
  return (
    <div className="flex min-h-screen flex-col bg-[radial-gradient(ellipse_at_50%_0%,#e5def0_0%,transparent_58%)]">
      <header className={`${frame} flex items-center justify-between py-4`}>
        <Wordmark to="/" />
        <Link to="/" className="text-sm font-bold text-muted transition-colors hover:text-indigo-ink hover:underline">
          Back to home
        </Link>
      </header>

      <main className={`${frame} relative flex flex-1 items-center justify-center overflow-hidden py-8 sm:py-12`}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[10%] top-[16%] hidden size-12 -rotate-12 rounded-xl border border-rule bg-apricot/75 shadow-sm motion-safe:animate-drop-bounce lg:grid lg:place-items-center"
          style={{ animationDelay: '120ms' }}
        >
          <span className="font-type text-lg text-indigo-ink motion-safe:animate-float-tilt">§</span>
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[11%] bottom-[20%] hidden size-11 rotate-12 rounded-xl border border-rule bg-wash/85 shadow-sm motion-safe:animate-drop-bounce lg:grid lg:place-items-center"
          style={{ animationDelay: '220ms' }}
        >
          <span className="font-mark text-lg font-bold text-indigo-ink motion-safe:animate-float-slow">¶</span>
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[22%] bottom-[14%] hidden size-4 rounded-sm border border-indigo-ink/25 bg-sheet motion-safe:animate-paper-fall lg:block"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[20%] top-[14%] hidden size-5 rounded-md border border-indigo-ink/25 bg-apricot/70 motion-safe:animate-paper-fall lg:block"
          style={{ animationDelay: '1.6s' }}
        />
        <div className="w-full max-w-md">
          <div className="rounded-2xl border border-rule bg-sheet p-6 shadow-[0_6px_0_#302d6218,0_16px_32px_#302d6212] transition-[transform,box-shadow] duration-300 hover:shadow-[0_10px_0_#302d6218,0_22px_42px_#302d621c] sm:p-8 motion-safe:animate-fall-in">
            <p className={`${kicker} motion-safe:animate-stamp`}>{label}</p>
            <h1
              className="mt-2 font-type text-3xl leading-tight tracking-[-.04em] text-ink motion-safe:animate-pop-spring"
              style={{ animationDelay: '80ms' }}
            >
              {title}
            </h1>
            {description && (
              <p
                className="mt-2 text-sm leading-relaxed text-muted motion-safe:animate-arrive"
                style={{ animationDelay: '140ms' }}
              >
                {description}
              </p>
            )}

            <div className="mt-6 motion-safe:animate-pop-in" style={{ animationDelay: '180ms' }}>
              {children}
            </div>

            {footer && (
              <div
                className="mt-6 border-t border-rule pt-4 text-sm text-muted motion-safe:animate-arrive"
                style={{ animationDelay: '240ms' }}
              >
                {footer}
              </div>
            )}
          </div>

          <p className="mt-4 text-center text-xs leading-relaxed text-muted">
            Simulated frontend authentication stored in this browser only — not connected to a live server or database.
          </p>
        </div>
      </main>
    </div>
  )
}
