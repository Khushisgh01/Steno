import { useEffect, useState } from 'react'
import { useAuth } from '@/controllers/AuthContext'
import { useDrafts } from '@/controllers/DraftContext'
import { Link } from '@/controllers/RouterContext'
import { Navbar } from '@/views/components/Navbar'
import { Avatar } from '@/views/components/Avatar'
import { Icon, fieldClass, frame, kicker, primary, secondary } from '@/views/components/ui'
import { formatShortDate } from '@/models/docUtils'
import { validateDisplayName, validateFullName } from '@/models/validation'

export function ProfilePage() {
  const { user, updateProfile, verifyEmail, resendVerification } = useAuth()
  const { drafts } = useDrafts()

  const [fullName, setFullName] = useState(user?.fullName || '')
  const [displayName, setDisplayName] = useState(user?.displayName || '')
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState(null) // { type: 'success' | 'error', message: string }
  const [saving, setSaving] = useState(false)
  const [verifyTokenInput, setVerifyTokenInput] = useState('')
  const [verifying, setVerifying] = useState(false)

  useEffect(() => {
    setFullName(user?.fullName || '')
    setDisplayName(user?.displayName || '')
  }, [user?.fullName, user?.displayName])

  const isDirty =
    fullName.trim() !== (user?.fullName || '').trim() ||
    displayName.trim() !== (user?.displayName || '').trim()

  function handleCancel() {
    setFullName(user?.fullName || '')
    setDisplayName(user?.displayName || '')
    setErrors({})
    setStatus(null)
  }

  async function handleSave(event) {
    event.preventDefault()
    setStatus(null)

    const nextErrors = {
      fullName: validateFullName(fullName),
      displayName: validateDisplayName(displayName),
    }
    setErrors(nextErrors)
    if (nextErrors.fullName || nextErrors.displayName) return

    setSaving(true)
    const result = await updateProfile({
      fullName: fullName.trim(),
      displayName: displayName.trim(),
    })
    setSaving(false)

    if (!result.ok) {
      setStatus({ type: 'error', message: result.error || 'Could not update profile.' })
      return
    }

    setStatus({ type: 'success', message: 'Profile updated.' })
  }

  async function handleResendVerification() {
    setStatus(null)
    setVerifying(true)
    const result = await resendVerification()
    setVerifying(false)
    if (!result.ok) {
      setStatus({ type: 'error', message: result.error || 'Could not generate verification token.' })
      return
    }
    if (result.verificationToken) {
      setVerifyTokenInput(result.verificationToken)
      setStatus({
        type: 'success',
        message: 'Verification token generated below. Click "Verify email" to confirm.',
      })
    } else {
      setStatus({ type: 'success', message: result.message || 'Verification instructions sent.' })
    }
  }

  async function handleVerifyEmail(event) {
    event.preventDefault()
    if (!verifyTokenInput.trim()) return
    setStatus(null)
    setVerifying(true)
    const result = await verifyEmail(verifyTokenInput.trim())
    setVerifying(false)
    if (!result.ok) {
      setStatus({ type: 'error', message: result.error || 'Invalid or expired verification token.' })
      return
    }
    setVerifyTokenInput('')
    setStatus({ type: 'success', message: 'Your email address is now verified.' })
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_50%_0%,#e5def0_0%,transparent_52%)]">
      <Navbar variant="app" />

      <main className={`${frame} max-w-3xl py-8 sm:py-10 motion-safe:animate-page-enter`}>
        <div className="border-b border-rule pb-5 motion-safe:animate-arrive">
          <p className={kicker}>User profile</p>
          <h1 className="mt-2 font-type text-3xl tracking-[-.04em] text-ink sm:text-4xl">
            My Profile
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            Manage how your name appears across your Steno workspace.
          </p>
        </div>

        <section className="mt-7 rounded-2xl border border-rule bg-sheet p-6 shadow-[0_4px_0_#302d6212] motion-safe:animate-card-in sm:p-8">
          <div className="flex flex-wrap items-center gap-4 border-b border-rule pb-6">
            <Avatar name={displayName || user?.fullName} email={user?.email} size="lg" className="transition-transform duration-300 motion-safe:hover:scale-105" />
            <div className="min-w-0">
              <h2 className="truncate font-type text-2xl text-ink">
                {user?.displayName || user?.fullName}
              </h2>
              <p className="truncate text-sm text-muted">{user?.email}</p>
            </div>
          </div>

          {status && (
            <div
              role={status.type === 'error' ? 'alert' : 'status'}
              className={`mt-5 flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-sm motion-safe:animate-pop-in ${
                status.type === 'error'
                  ? 'border-[#803a48]/40 bg-[#f5dce0]/75 text-[#6b2f3b]'
                  : 'border-indigo-ink/30 bg-wash/65 text-ink'
              }`}
            >
              <Icon name={status.type === 'error' ? 'alert' : 'check'} size={17} />
              <span>{status.message}</span>
            </div>
          )}

          <form onSubmit={handleSave} noValidate className="mt-6 space-y-5">
            <div>
              <label htmlFor="profile-display-name" className="mb-1.5 block text-xs font-bold tracking-[.08em] text-ink uppercase">
                Display name
              </label>
              <input
                id="profile-display-name"
                type="text"
                value={displayName}
                onChange={(e) => {
                  setDisplayName(e.target.value)
                  if (errors.displayName) setErrors((prev) => ({ ...prev, displayName: '' }))
                  if (status) setStatus(null)
                }}
                aria-invalid={Boolean(errors.displayName)}
                className={fieldClass}
              />
              {errors.displayName && (
                <p className="mt-1 text-xs font-bold text-[#803a48]">{errors.displayName}</p>
              )}
            </div>

            <div>
              <label htmlFor="profile-full-name" className="mb-1.5 block text-xs font-bold tracking-[.08em] text-ink uppercase">
                Full name
              </label>
              <input
                id="profile-full-name"
                type="text"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value)
                  if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: '' }))
                  if (status) setStatus(null)
                }}
                aria-invalid={Boolean(errors.fullName)}
                className={fieldClass}
              />
              {errors.fullName && (
                <p className="mt-1 text-xs font-bold text-[#803a48]">{errors.fullName}</p>
              )}
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label htmlFor="profile-email" className="block text-xs font-bold tracking-[.08em] text-ink uppercase">
                  Email address
                </label>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-[.06em] uppercase ${
                    user?.emailVerified
                      ? 'bg-wash text-indigo-ink'
                      : 'bg-[#f5dce0] text-[#6b2f3b]'
                  }`}
                >
                  {user?.emailVerified ? 'Verified' : 'Unverified'}
                </span>
              </div>
              <input
                id="profile-email"
                type="email"
                value={user?.email || ''}
                readOnly
                className={`${fieldClass} cursor-default bg-paper/70 text-muted`}
              />
              <p className="mt-1 text-xs text-muted">
                To change your email address, visit{' '}
                <Link to="/settings" className="font-bold text-indigo-ink hover:underline">
                  Account settings
                </Link>
                .
              </p>
              {!user?.emailVerified && (
                <div className="mt-3 rounded-xl border border-rule bg-paper p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-muted">
                      Verify your email address to secure account recovery.
                    </p>
                    <button
                      type="button"
                      disabled={verifying}
                      onClick={handleResendVerification}
                      className={`${secondary} !py-1.5 !text-xs`}
                    >
                      {verifying ? 'Sending…' : 'Send verification token'}
                    </button>
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={verifyTokenInput}
                      onChange={(e) => setVerifyTokenInput(e.target.value)}
                      placeholder="Paste verification token"
                      aria-label="Email verification token"
                      className={`${fieldClass} flex-1 !py-1.5 !text-xs`}
                    />
                    <button
                      type="button"
                      disabled={verifying || !verifyTokenInput.trim()}
                      onClick={handleVerifyEmail}
                      className={`${primary} !py-1.5 !text-xs`}
                    >
                      Verify email
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <button type="submit" disabled={saving || !isDirty} className={primary}>
                {saving ? 'Saving…' : 'Save changes'}
              </button>
              <button type="button" disabled={saving || !isDirty} onClick={handleCancel} className={secondary}>
                Cancel
              </button>
            </div>
          </form>
        </section>

        <section
          className="mt-5 rounded-2xl border border-rule bg-sheet p-6 motion-safe:animate-card-in"
          style={{ animationDelay: '90ms' }}
        >
          <h2 className="font-type text-xl text-ink">Account information</h2>
          <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
            <div className="rounded-xl border border-rule bg-paper p-3.5">
              <dt className="text-xs font-bold tracking-[.08em] text-muted uppercase">Sign-in method</dt>
              <dd className="mt-1 font-bold text-ink">
                {user?.authProvider === 'google' ? 'Google OAuth2' : 'Email & Password (JWT)'}
              </dd>
            </div>
            <div className="rounded-xl border border-rule bg-paper p-3.5">
              <dt className="text-xs font-bold tracking-[.08em] text-muted uppercase">Created</dt>
              <dd className="mt-1 font-bold text-ink">{formatShortDate(user?.createdAt)}</dd>
            </div>
            <div className="rounded-xl border border-rule bg-paper p-3.5">
              <dt className="text-xs font-bold tracking-[.08em] text-muted uppercase">Saved drafts</dt>
              <dd className="mt-1 font-bold text-ink">{drafts.length}</dd>
            </div>
          </dl>
        </section>
      </main>
    </div>
  )
}
