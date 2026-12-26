import { useState } from 'react'
import { useAuth } from '@/controllers/AuthContext'
import { Link } from '@/controllers/RouterContext'
import { ConfirmDialog, Wordmark, frame } from '@/views/components/ui'

export function Footer() {
  const { isAuthenticated } = useAuth()
  const [infoModal, setInfoModal] = useState(null)

  return (
    <>
      <footer className="border-t border-rule bg-sheet/60">
        <div className={`${frame} py-10 sm:py-12`}>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2 lg:col-span-1">
              <Wordmark to="/" />
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">
                Speak freely, read on paper. Structured notes with text, flowcharts, and tables.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-bold tracking-[.14em] text-indigo-ink uppercase">Product</h3>
              <ul className="mt-3 space-y-2 text-sm text-muted">
                <li>
                  <a href="/#demo" className="transition-colors hover:text-indigo-ink hover:underline underline-offset-4">
                    Live demo
                  </a>
                </li>
                <li>
                  <a href="/#how" className="transition-colors hover:text-indigo-ink hover:underline underline-offset-4">
                    How it works
                  </a>
                </li>
                <li>
                  <a href="/#summary" className="transition-colors hover:text-indigo-ink hover:underline underline-offset-4">
                    Summary
                  </a>
                </li>
                <li>
                  <a href="/#faq" className="transition-colors hover:text-indigo-ink hover:underline underline-offset-4">
                    FAQs
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold tracking-[.14em] text-indigo-ink uppercase">Workspace</h3>
              <ul className="mt-3 space-y-2 text-sm text-muted">
                <li>
                  <Link
                    to={isAuthenticated ? '/workspace' : '/login'}
                    className="transition-colors hover:text-indigo-ink hover:underline underline-offset-4"
                  >
                    {isAuthenticated ? 'My Workspace' : 'Sign in'}
                  </Link>
                </li>
                <li>
                  <Link to="/templates" className="transition-colors hover:text-indigo-ink hover:underline underline-offset-4">
                    Templates
                  </Link>
                </li>
                {!isAuthenticated && (
                  <li>
                    <Link to="/signup" className="transition-colors hover:text-indigo-ink hover:underline underline-offset-4">
                      Create account
                    </Link>
                  </li>
                )}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold tracking-[.14em] text-indigo-ink uppercase">Contact &amp; Info</h3>
              <ul className="mt-3 space-y-2 text-sm text-muted">
                <li>
                  <a href="/#creators" className="transition-colors hover:text-indigo-ink hover:underline underline-offset-4">
                    Creators (Khushi &amp; Anshika)
                  </a>
                </li>
                <li>
                  <span className="inline-flex flex-col text-xs leading-snug">
                    <span className="font-bold text-ink">Email</span>
                    <span className="break-all select-all text-indigo-ink">steno3541@steno0104@gmail.com</span>
                  </span>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() =>
                      setInfoModal({
                        title: 'Privacy policy',
                        description:
                          'Steno currently runs as a local browser prototype. Drafts, layouts, and simulated account profiles are stored only in your browser’s localStorage — nothing is sent to a Steno server. Speech recognition uses your browser’s built-in SpeechRecognition API when supported.',
                      })
                    }
                    className="transition-colors hover:text-indigo-ink hover:underline underline-offset-4"
                  >
                    Privacy policy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() =>
                      setInfoModal({
                        title: 'Terms of use',
                        description:
                          'Steno is provided as a frontend prototype for drafting and structuring spoken notes. Because drafts live locally in your browser, please export important documents as PDF or JPEG regularly.',
                      })
                    }
                    className="transition-colors hover:text-indigo-ink hover:underline underline-offset-4"
                  >
                    Terms of use
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-rule pt-5 text-xs text-muted">
            <p>steno. · Best on desktop Chrome &amp; responsive on mobile.</p>
            <p>
              Created by{' '}
              <a href="/#creators" className="font-bold text-indigo-ink hover:underline">
                Khushi &amp; Anshika
              </a>{' '}
              · 3rd Year, IGDTUW
            </p>
          </div>
        </div>
      </footer>

      <ConfirmDialog
        open={Boolean(infoModal)}
        title={infoModal?.title || ''}
        description={infoModal?.description || ''}
        confirmLabel="Got it"
        cancelLabel="Close"
        onConfirm={() => setInfoModal(null)}
        onCancel={() => setInfoModal(null)}
      />
    </>
  )
}
