import { useEffect, useState } from 'react'
import { useAuth } from '@/controllers/AuthContext'
import { Link, useRouter } from '@/controllers/RouterContext'
import { AuthLayout } from '@/views/components/AuthLayout'
import { SocialAuthButtons } from '@/views/components/SocialAuthButtons'
import { Icon, fieldClass, primary } from '@/views/components/ui'
import {
  getPasswordRequirements,
  validateConfirmPassword,
  validateEmail,
  validateFullName,
  validatePassword,
  validateTerms,
} from '@/models/validation'

export function SignupPage() {
  const { register, loginWithProvider, isAuthenticated } = useAuth()
  const { navigate } = useRouter()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [socialProvider, setSocialProvider] = useState('')

  const requirements = getPasswordRequirements(password)

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/workspace', { replace: true })
    }
  }, [isAuthenticated, navigate])

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')

    const nextErrors = {
      fullName: validateFullName(fullName),
      email: validateEmail(email),
      password: validatePassword(password),
      confirmPassword: validateConfirmPassword(password, confirmPassword),
      terms: validateTerms(acceptedTerms),
    }
    setErrors(nextErrors)
    if (Object.values(nextErrors).some(Boolean)) return

    setSubmitting(true)
    const result = await register({ fullName, email, password, remember: true })
    setSubmitting(false)

    if (!result.ok) {
      setFormError(result.error || 'Could not create account.')
      return
    }

    navigate('/workspace', { replace: true })
  }

  async function handleProviderSignup(provider) {
    setFormError('')
    setSocialProvider(provider)
    const result = await loginWithProvider(provider, { remember: true })
    setSocialProvider('')
    if (!result.ok) {
      setFormError(result.error || 'Unable to continue with provider.')
      return
    }
    navigate('/workspace', { replace: true })
  }

  const busy = submitting || Boolean(socialProvider)

  return (
    <AuthLayout
      label="Create account"
      title="Start your desk."
      description="Set up a local mock account to save, organize, and revisit your Steno drafts."
      footer={
        <p className="text-center">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-indigo-ink hover:underline">
            Sign in
          </Link>
        </p>
      }
    >
      {formError && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-xl border border-[#803a48]/40 bg-[#f5dce0]/75 px-3.5 py-2.5 text-sm text-[#6b2f3b] motion-safe:animate-pop-in"
        >
          <Icon name="alert" size={17} />
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="signup-name" className="mb-1.5 block text-xs font-bold tracking-[.08em] text-ink uppercase">
            Full name
          </label>
          <input
            id="signup-name"
            type="text"
            autoComplete="name"
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value)
              if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: '' }))
            }}
            aria-invalid={Boolean(errors.fullName)}
            placeholder="Alex Morgan"
            className={fieldClass}
          />
          {errors.fullName && <p className="mt-1 text-xs font-bold text-[#803a48]">{errors.fullName}</p>}
        </div>

        <div>
          <label htmlFor="signup-email" className="mb-1.5 block text-xs font-bold tracking-[.08em] text-ink uppercase">
            Email address
          </label>
          <input
            id="signup-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              if (errors.email) setErrors((prev) => ({ ...prev, email: '' }))
            }}
            aria-invalid={Boolean(errors.email)}
            placeholder="you@example.com"
            className={fieldClass}
          />
          {errors.email && <p className="mt-1 text-xs font-bold text-[#803a48]">{errors.email}</p>}
        </div>

        <div>
          <label htmlFor="signup-password" className="mb-1.5 block text-xs font-bold tracking-[.08em] text-ink uppercase">
            Password
          </label>
          <div className="relative">
            <input
              id="signup-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                if (errors.password) setErrors((prev) => ({ ...prev, password: '' }))
              }}
              aria-invalid={Boolean(errors.password)}
              placeholder="Create a password"
              className={`${fieldClass} pr-11`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
              className="absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-muted hover:bg-wash hover:text-ink"
            >
              <Icon name={showPassword ? 'eyeOff' : 'eye'} size={17} />
            </button>
          </div>

          <ul aria-label="Password requirements" className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1 text-xs">
            {requirements.map((req) => (
              <li
                key={req.id}
                className={`flex items-center gap-1.5 transition-colors duration-200 ${req.met ? 'font-bold text-indigo-ink' : 'text-muted'}`}
              >
                <span
                  aria-hidden="true"
                  className={`inline-block size-1.5 rounded-full transition-transform duration-200 ${req.met ? 'scale-125 bg-indigo-ink' : 'bg-rule'}`}
                />
                {req.label}
              </li>
            ))}
          </ul>
          {errors.password && <p className="mt-1 text-xs font-bold text-[#803a48]">{errors.password}</p>}
        </div>

        <div>
          <label htmlFor="signup-confirm" className="mb-1.5 block text-xs font-bold tracking-[.08em] text-ink uppercase">
            Confirm password
          </label>
          <div className="relative">
            <input
              id="signup-confirm"
              type={showConfirm ? 'text' : 'password'}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value)
                if (errors.confirmPassword) setErrors((prev) => ({ ...prev, confirmPassword: '' }))
              }}
              aria-invalid={Boolean(errors.confirmPassword)}
              placeholder="Re-enter your password"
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

        <div>
          <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-muted">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => {
                setAcceptedTerms(e.target.checked)
                if (errors.terms) setErrors((prev) => ({ ...prev, terms: '' }))
              }}
              className="mt-0.5 size-4 shrink-0 accent-[#302d62]"
            />
            <span>
              I understand this is a simulated local account and agree to the prototype terms and privacy notice.
            </span>
          </label>
          {errors.terms && <p className="mt-1 text-xs font-bold text-[#803a48]">{errors.terms}</p>}
        </div>

        <button type="submit" disabled={busy} className={`${primary} w-full`}>
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <div className="mt-5">
        <SocialAuthButtons
          mode="signup"
          activeProvider={socialProvider}
          disabled={busy}
          onSelect={handleProviderSignup}
        />
      </div>
    </AuthLayout>
  )
}
