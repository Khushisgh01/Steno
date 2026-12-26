import { useEffect, useState } from 'react'
import { useAuth } from '@/controllers/AuthContext'
import { useRouter } from '@/controllers/RouterContext'
import { Navbar } from '@/views/components/Navbar'
import { ConfirmDialog, Icon, danger, fieldClass, frame, kicker, primary, secondary } from '@/views/components/ui'
import { DEFAULT_LAYOUT, paperThemes, transcriptionLanguages } from '@/models/docUtils'
import {
  getPasswordRequirements,
  validateConfirmPassword,
  validateDisplayName,
  validateEmail,
  validatePassword,
} from '@/models/validation'

function FeedbackBanner({ feedback }) {
  if (!feedback) return null
  return (
    <div
      role={feedback.type === 'error' ? 'alert' : 'status'}
      className={`mt-4 flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-sm motion-safe:animate-pop-in ${
        feedback.type === 'error'
          ? 'border-[#803a48]/40 bg-[#f5dce0]/75 text-[#6b2f3b]'
          : 'border-indigo-ink/30 bg-wash/65 text-ink'
      }`}
    >
      <Icon name={feedback.type === 'error' ? 'alert' : 'check'} size={17} />
      <span>{feedback.message}</span>
    </div>
  )
}

export function SettingsPage() {
  const {
    user,
    updateProfile,
    updatePreferences,
    changeEmail,
    changePassword,
    logout,
    deleteAccount,
  } = useAuth()
  const { navigate } = useRouter()

  const [displayName, setDisplayName] = useState(user?.displayName || '')
  const [nameFeedback, setNameFeedback] = useState(null)
  const [savingName, setSavingName] = useState(false)

  const [newEmail, setNewEmail] = useState(user?.email || '')
  const [emailFeedback, setEmailFeedback] = useState(null)
  const [savingEmail, setSavingEmail] = useState(false)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordFeedback, setPasswordFeedback] = useState(null)
  const [savingPassword, setSavingPassword] = useState(false)

  const [defaultLayout, setDefaultLayout] = useState(
    user?.preferences?.defaultLayout || DEFAULT_LAYOUT,
  )
  const [transcriptionLanguage, setTranscriptionLanguage] = useState(
    user?.preferences?.transcriptionLanguage || 'en-US',
  )
  const [prefsFeedback, setPrefsFeedback] = useState(null)

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    setDisplayName(user?.displayName || '')
    setNewEmail(user?.email || '')
    setDefaultLayout(user?.preferences?.defaultLayout || DEFAULT_LAYOUT)
    setTranscriptionLanguage(user?.preferences?.transcriptionLanguage || 'en-US')
  }, [user])

  const requirements = getPasswordRequirements(newPassword)

  async function handleSaveDisplayName(event) {
    event.preventDefault()
    setNameFeedback(null)
    const err = validateDisplayName(displayName)
    if (err) {
      setNameFeedback({ type: 'error', message: err })
      return
    }
    setSavingName(true)
    const result = await updateProfile({ displayName: displayName.trim() })
    setSavingName(false)
    setNameFeedback(
      result.ok
        ? { type: 'success', message: 'Display name updated.' }
        : { type: 'error', message: result.error || 'Unable to update display name.' },
    )
  }

  async function handleChangeEmail(event) {
    event.preventDefault()
    setEmailFeedback(null)
    const err = validateEmail(newEmail)
    if (err) {
      setEmailFeedback({ type: 'error', message: err })
      return
    }
    setSavingEmail(true)
    const result = await changeEmail(newEmail)
    setSavingEmail(false)
    setEmailFeedback(
      result.ok
        ? { type: 'success', message: 'Email updated in simulated local account.' }
        : { type: 'error', message: result.error || 'Unable to update email.' },
    )
  }

  async function handleChangePassword(event) {
    event.preventDefault()
    setPasswordFeedback(null)
    if (!currentPassword) {
      setPasswordFeedback({ type: 'error', message: 'Enter your current password.' })
      return
    }
    const newErr = validatePassword(newPassword)
    if (newErr) {
      setPasswordFeedback({ type: 'error', message: newErr })
      return
    }
    const confirmErr = validateConfirmPassword(newPassword, confirmPassword)
    if (confirmErr) {
      setPasswordFeedback({ type: 'error', message: confirmErr })
      return
    }
    setSavingPassword(true)
    const result = await changePassword(currentPassword, newPassword)
    setSavingPassword(false)
    if (!result.ok) {
      setPasswordFeedback({ type: 'error', message: result.error || 'Unable to change password.' })
      return
    }
    setCurrentPassword('')
    setNewPassword('')
    setConfirmPassword('')
    setPasswordFeedback({ type: 'success', message: 'Password updated for this simulated account.' })
  }

  async function handleSavePreferences(nextPrefs) {
    setPrefsFeedback(null)
    const result = await updatePreferences(nextPrefs)
    if (result.ok) {
      setPrefsFeedback({ type: 'success', message: 'Document preferences saved.' })
    } else {
      setPrefsFeedback({ type: 'error', message: result.error || 'Could not save preferences.' })
    }
  }

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  async function handleConfirmDeleteAccount() {
    setDeleting(true)
    const result = await deleteAccount()
    setDeleting(false)
    if (result.ok) {
      navigate('/', { replace: true })
    }
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_50%_0%,#e5def0_0%,transparent_52%)]">
      <Navbar variant="app" />

      <main className={`${frame} max-w-3xl py-8 sm:py-10 motion-safe:animate-page-enter`}>
        <div className="border-b border-rule pb-5 motion-safe:animate-arrive">
          <p className={kicker}>Settings</p>
          <h1 className="mt-2 font-type text-3xl tracking-[-.04em] text-ink sm:text-4xl">
            Account &amp; preferences
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            Account changes are simulated locally in this browser and are not connected to a live backend yet.
          </p>
        </div>

        <div className="mt-7 space-y-6">
          {/* Document preferences */}
          <section className="rounded-2xl border border-rule bg-sheet p-6 shadow-[0_4px_0_#302d6212] motion-safe:animate-card-in">
            <h2 className="font-type text-2xl text-ink">Document preferences</h2>
            <p className="mt-1 text-sm text-muted">
              Defaults apply only to new drafts. Existing documents keep their own saved layouts.
            </p>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="pref-layout" className="mb-1.5 block text-xs font-bold tracking-[.08em] text-ink uppercase">
                  Default paper layout
                </label>
                <select
                  id="pref-layout"
                  value={defaultLayout}
                  onChange={(e) => {
                    const nextLayout = e.target.value
                    setDefaultLayout(nextLayout)
                    handleSavePreferences({ defaultLayout: nextLayout })
                  }}
                  className={fieldClass}
                >
                  {Object.keys(paperThemes).map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
                <p className="mt-1.5 text-xs text-muted">
                  Manual selection only. Voice-based layout selection is planned separately.
                </p>
              </div>

              <div>
                <label htmlFor="pref-language" className="mb-1.5 block text-xs font-bold tracking-[.08em] text-ink uppercase">
                  Transcription language
                </label>
                <select
                  id="pref-language"
                  value={transcriptionLanguage}
                  onChange={(e) => {
                    const nextLang = e.target.value
                    setTranscriptionLanguage(nextLang)
                    handleSavePreferences({ transcriptionLanguage: nextLang })
                  }}
                  className={fieldClass}
                >
                  {transcriptionLanguages.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.label}
                    </option>
                  ))}
                </select>
                <p className="mt-1.5 text-xs text-muted">
                  Used by browser speech recognition when dictating inside the editor.
                </p>
              </div>
            </div>

            <FeedbackBanner feedback={prefsFeedback} />
          </section>

          {/* Display name */}
          <section
            className="rounded-2xl border border-rule bg-sheet p-6 motion-safe:animate-card-in"
            style={{ animationDelay: '80ms' }}
          >
            <h2 className="font-type text-2xl text-ink">Account settings</h2>

            <form onSubmit={handleSaveDisplayName} noValidate className="mt-5 border-b border-rule pb-6">
              <label htmlFor="settings-display-name" className="mb-1.5 block text-xs font-bold tracking-[.08em] text-ink uppercase">
                Display name
              </label>
              <div className="flex flex-wrap gap-2.5">
                <input
                  id="settings-display-name"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className={`${fieldClass} min-w-[200px] flex-1`}
                />
                <button type="submit" disabled={savingName} className={primary}>
                  {savingName ? 'Saving…' : 'Update name'}
                </button>
              </div>
              <FeedbackBanner feedback={nameFeedback} />
            </form>

            {/* Email management */}
            <form onSubmit={handleChangeEmail} noValidate className="mt-6 border-b border-rule pb-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="settings-email" className="text-xs font-bold tracking-[.08em] text-ink uppercase">
                  Email address
                </label>
                <span className="rounded-full bg-wash px-2 py-0.5 text-[10px] font-bold tracking-[.06em] text-indigo-ink uppercase">
                  Simulated
                </span>
              </div>
              <p className="mt-1 text-xs text-muted">
                Real email verification and backend updates are not yet available.
              </p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                <input
                  id="settings-email"
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className={`${fieldClass} min-w-[200px] flex-1`}
                />
                <button type="submit" disabled={savingEmail} className={secondary}>
                  {savingEmail ? 'Updating…' : 'Update email'}
                </button>
              </div>
              <FeedbackBanner feedback={emailFeedback} />
            </form>

            {/* Change password */}
            {user?.provider && user.provider !== 'email' ? (
              <div className="mt-6 rounded-xl border border-dashed border-rule bg-paper p-4 text-xs leading-relaxed text-muted">
                <p className="font-bold text-ink">
                  Signed in via{' '}
                  {user.provider === 'google'
                    ? 'Google'
                    : user.provider === 'github'
                      ? 'GitHub'
                      : 'LinkedIn'}{' '}
                  (simulated)
                </p>
                <p className="mt-1">
                  Password management is handled by your external provider when real OAuth is connected.
                </p>
              </div>
            ) : (
              <form onSubmit={handleChangePassword} noValidate className="mt-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-bold tracking-[.08em] text-ink uppercase">Change password</h3>
                  <span className="rounded-full bg-wash px-2 py-0.5 text-[10px] font-bold tracking-[.06em] text-indigo-ink uppercase">
                    Simulated
                  </span>
                </div>
                <div>
                  <label htmlFor="current-password" className="mb-1 block text-xs text-muted">
                    Current password
                  </label>
                  <input
                    id="current-password"
                    type="password"
                    autoComplete="current-password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className={fieldClass}
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="new-password" className="mb-1 block text-xs text-muted">
                      New password
                    </label>
                    <input
                      id="new-password"
                      type="password"
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className={fieldClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="confirm-new-password" className="mb-1 block text-xs text-muted">
                      Confirm new password
                    </label>
                    <input
                      id="confirm-new-password"
                      type="password"
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className={fieldClass}
                    />
                  </div>
                </div>
                {newPassword && (
                  <ul className="grid grid-cols-2 gap-x-2 gap-y-1 text-xs">
                    {requirements.map((req) => (
                      <li
                        key={req.id}
                        className={`flex items-center gap-1.5 ${req.met ? 'font-bold text-indigo-ink' : 'text-muted'}`}
                      >
                        <span
                          aria-hidden="true"
                          className={`inline-block size-1.5 rounded-full ${req.met ? 'bg-indigo-ink' : 'bg-rule'}`}
                        />
                        {req.label}
                      </li>
                    ))}
                  </ul>
                )}
                <button type="submit" disabled={savingPassword} className={secondary}>
                  {savingPassword ? 'Updating…' : 'Change password'}
                </button>
                <FeedbackBanner feedback={passwordFeedback} />
              </form>
            )}
          </section>

          {/* Session & Danger zone */}
          <section
            className="rounded-2xl border border-rule bg-sheet p-6 motion-safe:animate-card-in"
            style={{ animationDelay: '150ms' }}
          >
            <h2 className="font-type text-xl text-ink">Session</h2>
            <p className="mt-1 text-sm text-muted">
              Logging out saves any pending edits and keeps your drafts stored in this browser for your next sign-in.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" onClick={handleLogout} className={secondary}>
                <Icon name="logout" size={16} /> Logout
              </button>
              <button type="button" onClick={() => setDeleteDialogOpen(true)} className={danger}>
                <Icon name="trash" size={16} /> Delete account
              </button>
            </div>
          </section>
        </div>
      </main>

      <ConfirmDialog
        open={deleteDialogOpen}
        title="Delete mock account?"
        description="This removes your simulated local account and deletes all drafts saved under it in this browser. This action cannot be undone."
        confirmLabel="Delete account"
        destructive
        busy={deleting}
        onConfirm={handleConfirmDeleteAccount}
        onCancel={() => setDeleteDialogOpen(false)}
      />
    </div>
  )
}
