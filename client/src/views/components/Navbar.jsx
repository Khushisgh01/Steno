import { useEffect, useRef, useState } from 'react'
import { useAuth } from '@/controllers/AuthContext'
import { useDrafts } from '@/controllers/DraftContext'
import { Link, useRouter } from '@/controllers/RouterContext'
import { Avatar } from '@/views/components/Avatar'
import { NewDraftDialog } from '@/views/components/NewDraftDialog'
import { Icon, Wordmark, frame, primary, secondary } from '@/views/components/ui'
import { DEFAULT_FONT, DEFAULT_LAYOUT } from '@/models/paperLayouts'

export function Navbar({ variant = 'landing' }) {
  const { user, isAuthenticated, logout } = useAuth()
  const { createDraft, flushPendingSaves } = useDrafts()
  const { navigate, pathname } = useRouter()

  const [mobileOpen, setMobileOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [newDraftOpen, setNewDraftOpen] = useState(false)
  const dropdownRef = useRef(null)
  const avatarBtnRef = useRef(null)

  const landingLinks = [
    ['/#how', 'How it works'],
    ['/#summary', 'Summary'],
    ['/#walkthrough', 'Features'],
    ['/#faq', 'FAQ'],
    ['/#creators', 'Creators'],
  ]

  useEffect(() => {
    function handleOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false)
      }
    }
    function handleEscape(event) {
      if (event.key === 'Escape') {
        if (dropdownOpen) {
          setDropdownOpen(false)
          avatarBtnRef.current?.focus()
        }
        setMobileOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [dropdownOpen])

  function handleNewDocument() {
    setMobileOpen(false)
    setDropdownOpen(false)
    setNewDraftOpen(true)
  }

  function handleCreateDraft({ layout, font }) {
    setNewDraftOpen(false)
    flushPendingSaves()
    const created = createDraft({ layout, font })
    if (created) {
      navigate(`/editor/${created.id}`)
    }
  }

  async function handleLogout() {
    setDropdownOpen(false)
    setMobileOpen(false)
    await logout()
    navigate('/login', { replace: true })
  }

  const displayName = user?.displayName || user?.fullName || 'Account'

  return (
    <>
    <header className={`${frame} sticky top-0 z-30 pt-2 sm:pt-4 motion-safe:animate-arrive`}>
      <nav
        aria-label="Main navigation"
        className="flex min-h-[62px] items-center justify-between gap-3 rounded-full border border-rule bg-sheet/95 px-3 shadow-[0_3px_16px_#322d180e] backdrop-blur-md transition-shadow duration-300 hover:shadow-[0_6px_24px_#322d181a] sm:px-5"
      >
        <Wordmark to={isAuthenticated && variant === 'app' ? '/workspace' : '/'} />

        {variant === 'landing' && (
          <div className="hidden items-center gap-5 md:flex lg:gap-8">
            {landingLinks.map(([href, label]) => (
              <Link
                key={href}
                to={href}
                className="inline-flex min-h-11 items-center text-sm transition-colors hover:text-indigo-ink hover:underline underline-offset-4"
              >
                {label}
              </Link>
            ))}
          </div>
        )}

        {variant === 'app' && isAuthenticated && (
          <div className="hidden items-center gap-5 md:flex">
            <Link
              to="/workspace"
              className={`inline-flex min-h-11 items-center gap-2 text-sm font-bold transition-colors hover:text-indigo-ink ${pathname === '/workspace' ? 'text-indigo-ink underline underline-offset-4' : 'text-muted'}`}
            >
              <Icon name="folder" size={16} /> My Workspace
            </Link>
            <Link
              to="/templates"
              className={`inline-flex min-h-11 items-center gap-2 text-sm font-bold transition-colors hover:text-indigo-ink ${pathname === '/templates' ? 'text-indigo-ink underline underline-offset-4' : 'text-muted'}`}
            >
              <Icon name="page" size={16} /> Templates
            </Link>
          </div>
        )}

        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {!isAuthenticated ? (
            <>
              <Link to="/login" className={`${secondary} hidden !px-4 sm:inline-flex`}>
                Sign in
              </Link>
              <Link to="/signup" className={`${primary} group !px-3.5 sm:!px-5`}>
                Get started
                <span className="transition-transform duration-200 motion-safe:group-hover:translate-x-0.5">
                  <Icon name="arrow" size={15} />
                </span>
              </Link>
            </>
          ) : (
            <>
              {variant === 'landing' && (
                <Link to="/workspace" className={`${secondary} hidden !px-4 md:inline-flex`}>
                  My Workspace
                </Link>
              )}
              <button
                type="button"
                onClick={handleNewDocument}
                className={`${primary} group hidden !px-4 sm:inline-flex`}
              >
                <span className="transition-transform duration-200 motion-safe:group-hover:rotate-90">
                  <Icon name="plus" size={16} />
                </span>
                <span>New Document</span>
              </button>

              <div className="relative" ref={dropdownRef}>
                <button
                  ref={avatarBtnRef}
                  type="button"
                  onClick={() => setDropdownOpen((open) => !open)}
                  aria-label={`Open account menu for ${displayName}`}
                  aria-expanded={dropdownOpen}
                  aria-haspopup="menu"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-transparent p-0.5 pr-1 transition-[border-color,background-color,transform] duration-200 hover:border-rule hover:bg-wash/60 motion-safe:hover:scale-105 motion-safe:active:scale-95"
                >
                  <Avatar name={displayName} email={user?.email} size="sm" />
                </button>

                {dropdownOpen && (
                  <div
                    role="menu"
                    aria-label="Account menu"
                    className="absolute right-0 z-50 mt-2 w-64 rounded-2xl border border-rule bg-sheet p-2 shadow-[0_12px_32px_#23211f24] motion-safe:animate-slide-down"
                  >
                    <div className="border-b border-rule px-3 py-2.5">
                      <p className="truncate text-sm font-bold text-ink">{displayName}</p>
                      <p className="truncate text-xs text-muted">{user?.email}</p>
                    </div>
                    <div className="mt-1.5 grid gap-0.5">
                      <Link
                        role="menuitem"
                        to="/workspace"
                        onClick={() => setDropdownOpen(false)}
                        className="flex min-h-10 items-center gap-2.5 rounded-xl px-3 text-sm text-ink transition-colors hover:bg-wash"
                      >
                        <Icon name="folder" size={16} /> My Workspace
                      </Link>
                      <Link
                        role="menuitem"
                        to="/profile"
                        onClick={() => setDropdownOpen(false)}
                        className="flex min-h-10 items-center gap-2.5 rounded-xl px-3 text-sm text-ink transition-colors hover:bg-wash"
                      >
                        <Icon name="user" size={16} /> My Profile
                      </Link>
                      <Link
                        role="menuitem"
                        to="/settings"
                        onClick={() => setDropdownOpen(false)}
                        className="flex min-h-10 items-center gap-2.5 rounded-xl px-3 text-sm text-ink transition-colors hover:bg-wash"
                      >
                        <Icon name="settings" size={16} /> Settings
                      </Link>
                    </div>
                    <div className="mt-1.5 border-t border-rule pt-1.5">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleLogout}
                        className="flex min-h-10 w-full items-center gap-2.5 rounded-xl px-3 text-left text-sm font-bold text-[#803a48] transition-colors hover:bg-[#f5dce0]/70"
                      >
                        <Icon name="logout" size={16} /> Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          <button
            type="button"
            className="grid size-11 place-items-center rounded-full border border-rule transition-colors hover:bg-wash md:hidden"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label="Navigation menu"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
          >
            <Icon name={mobileOpen ? 'x' : 'menu'} size={18} />
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div
          id="mobile-nav"
          className="absolute right-5 top-full z-40 mt-2 grid min-w-56 rounded-2xl border border-rule bg-sheet p-2 shadow-xl motion-safe:animate-slide-down md:hidden"
        >
          {variant === 'landing' &&
            landingLinks.map(([href, label]) => (
              <Link
                key={href}
                to={href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-11 items-center rounded-xl px-3 text-sm transition-colors hover:bg-wash"
              >
                {label}
              </Link>
            ))}

          {!isAuthenticated ? (
            <div className="mt-1 grid gap-1 border-t border-rule pt-1">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-11 items-center rounded-xl px-3 text-sm font-bold text-indigo-ink hover:bg-wash"
              >
                Sign in
              </Link>
              <Link
                to="/signup"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-11 items-center rounded-xl px-3 text-sm font-bold text-indigo-ink hover:bg-wash"
              >
                Create account
              </Link>
            </div>
          ) : (
            <div className={`${variant === 'landing' ? 'mt-1 border-t border-rule pt-1' : ''} grid gap-1`}>
              <Link
                to="/workspace"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-bold hover:bg-wash"
              >
                <Icon name="folder" size={16} /> My Workspace
              </Link>
              <button
                type="button"
                onClick={handleNewDocument}
                className="flex min-h-11 items-center gap-2 rounded-xl px-3 text-left text-sm font-bold text-indigo-ink hover:bg-wash"
              >
                <Icon name="plus" size={16} /> New Document
              </button>
              <Link
                to="/templates"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm hover:bg-wash"
              >
                <Icon name="page" size={16} /> Templates
              </Link>
              <Link
                to="/profile"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm hover:bg-wash"
              >
                <Icon name="user" size={16} /> My Profile
              </Link>
              <Link
                to="/settings"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm hover:bg-wash"
              >
                <Icon name="settings" size={16} /> Settings
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex min-h-11 items-center gap-2 rounded-xl px-3 text-left text-sm font-bold text-[#803a48] hover:bg-[#f5dce0]/70"
              >
                <Icon name="logout" size={16} /> Logout
              </button>
            </div>
          )}
        </div>
      )}
    </header>
    <NewDraftDialog
      open={newDraftOpen}
      initialLayout={user?.preferences?.defaultLayout || DEFAULT_LAYOUT}
      initialFont={user?.preferences?.defaultFont || DEFAULT_FONT}
      onCreate={handleCreateDraft}
      onCancel={() => setNewDraftOpen(false)}
    />
    </>
  )
}
