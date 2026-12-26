import { useState } from 'react'
import { useAuth } from '@/controllers/AuthContext'
import { Link, useRouter } from '@/controllers/RouterContext'
import { AuthLayout } from '@/views/components/AuthLayout'
import { Icon, fieldClass, primary } from '@/views/components/ui'
import {
  getPasswordRequirements,
  validateConfirmPassword,
  validateEmail,
  validatePassword,
} from '@/models/validation'

export function ResetPasswordPage() {
  const { resetPassword } = useAuth()
  const { search } = useRouter()

  const params = new URLSearchParams(search)
  const token = params.get('token') || ''

  const [email, setEmail] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  const requirements = getPasswordRequirements(newPassword)

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')

    const nextErrors = {
      email: token ? '' : validateEmail(email),
      newPassword: validatePassword(newPassword),
      confirmPassword: validateConfirmPassword(newPassword, confirmPassword),
    }
    setErrors(nextErrors)
    if (Object.values(nextErrors).some(Boolean)) return

    setSubmitting(true)
    const result = await resetPassword({ token: token || null, email, newPassword })
    setSubmitting(false)

    if (!result.ok) {
      setFormError(result.error || 'Could not reset password.')
      return
    }

    setDone(true)
  }

  return (
    <AuthLayout
      label="Reset password"
      title={done ? 'Password updated.' : 'Choose a new password.'}
      description={
        done
          ? 'Your simulated mock account password has been updated.'
          : 'Enter a new password that meets all requirements below.'
      }
      footer={
        <p className="text-center">
          <Link to="/login" className="font-bold text-indigo-ink hover:underline">
            Return to sign in
          </Link>
        </p>
      }
    >
      {done ? (
        <div className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-xl border border-indigo-ink/30 bg-wash/60 p-4 text-sm text-ink">
            <Icon name="check" size={18} />
            <span>You can now sign in with your updated password.</span>
          </div>
          <Link to="/login?reset=1" className={`${primary} w-full`}>
            Continue to sign in
          </Link>
        </div>
      ) : (
        <>
          {formError && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2 rounded-xl border border-[#803a48]/40 bg-[#f5dce0]/75 px-3.5 py-2.5 text-sm text-[#6b2f3b]"
            >
              <Icon name="alert" size={17} />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {!token && (
              <div>
                <label htmlFor="reset-email" className="mb-1.5 block text-xs font-bold tracking-[.08em] text-ink uppercase">
                  Account email
                </label>
                <input
                  id="reset-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (errors.email) setErrors((prev) => ({ ...prev, email: '' }))
                  }}
                  placeholder="you@example.com"
                  className={fieldClass}
                />
                {errors.email && <p className="mt-1 text-xs font-bold text-[#803a48]">{errors.email}</p>}
              </div>
            )}

            <div>
              <label htmlFor="reset-password" className="mb-1.5 block text-xs font-bold tracking-[.08em] text-ink uppercase">
                New password
              </label>
              <div className="relative">
                <input
                  id="reset-password"
                  type={showNew ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value)
                    if (errors.newPassword) setErrors((prev) => ({ ...prev, newPassword: '' }))
                  }}
                  placeholder="Create a new password"
                  className={`${fieldClass} pr-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowNew((prev) => !prev)}
                  aria-label={showNew ? 'Hide password' : 'Show password'}
                  aria-pressed={showNew}
                  className="absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-muted hover:bg-wash hover:text-ink"
                >
                  <Icon name={showNew ? 'eyeOff' : 'eye'} size={17} />
                </button>
              </div>
              <ul aria-label="Password requirements" className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1 text-xs">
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
              {errors.newPassword && (
                <p className="mt-1 text-xs font-bold text-[#803a48]">{errors.newPassword}</p>
              )}
            </div>

            <div>
              <label htmlFor="reset-confirm" className="mb-1.5 block text-xs font-bold tracking-[.08em] text-ink uppercase">
                Confirm new password
              </label>
              <div className="relative">
                <input
                  id="reset-confirm"
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value)
                    if (errors.confirmPassword) setErrors((prev) => ({ ...prev, confirmPassword: '' }))
                  }}
                  placeholder="Re-enter new password"
                  className={`${fieldClass} pr-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((prev) => !prev)}
                  aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                  aria-pressed={showConfirm}
                  className="absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-muted hover:bg-wash hover:text-ink"
                >
                  <Icon name={showConfirm ? 'eyeOff' : 'eye'} size={17} />
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="mt-1 text-xs font-bold text-[#803a48]">{errors.confirmPassword}</p>
              )}
            </div>

            <button type="submit" disabled={submitting} className={`${primary} w-full`}>
              {submitting ? 'Updating password…' : 'Update password'}
            </button>
          </form>
        </>
      )}
    </AuthLayout>
  )
}
