import { useEffect, useState } from 'react'
import { useAuth } from '@/controllers/AuthContext'
import { Link, useRouter } from '@/controllers/RouterContext'
import { AuthLayout } from '@/views/components/AuthLayout'
import { SocialAuthButtons } from '@/views/components/SocialAuthButtons'
import { Icon, fieldClass, primary } from '@/views/components/ui'
import { validateEmail } from '@/models/validation'

export function LoginPage() {
  const { login, loginWithProvider, isAuthenticated, demoEmail } = useAuth()
  const { navigate, search } = useRouter()

  const params = new URLSearchParams(search)
  const nextPath = params.get('next') || '/workspace'
  const resetSuccess = params.get('reset') === '1'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [socialProvider, setSocialProvider] = useState('')

  useEffect(() => {
    if (isAuthenticated) {
      navigate(nextPath.startsWith('/') ? nextPath : '/workspace', { replace: true })
    }
  }, [isAuthenticated, nextPath, navigate])

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')

    const nextErrors = {
      email: validateEmail(email),
      password: password ? '' : 'Password is required.',
    }
    setErrors(nextErrors)
    if (nextErrors.email || nextErrors.password) return

    setSubmitting(true)
    const result = await login({ email, password, remember })
    setSubmitting(false)

    if (!result.ok) {
      setFormError(result.error || 'Unable to sign in.')
      return
    }

    navigate(nextPath.startsWith('/') ? nextPath : '/workspace', { replace: true })
  }

  async function handleProviderLogin(provider) {
    setFormError('')
    setSocialProvider(provider)
    const result = await loginWithProvider(provider, { remember })
    setSocialProvider('')
    if (!result.ok) {
      setFormError(result.error || 'Unable to sign in with provider.')
      return
    }
    navigate(nextPath.startsWith('/') ? nextPath : '/workspace', { replace: true })
  }

  const busy = submitting || Boolean(socialProvider)

  return (
    <AuthLayout
      label="Account sign in"
      title="Welcome back."
      description="Sign in to access your personal Steno workspace and saved drafts."
      footer={
        <p className="text-center">
          New to Steno?{' '}
          <Link to="/signup" className="font-bold text-indigo-ink hover:underline">
            Create an account
          </Link>
        </p>
      }
    >
      {resetSuccess && (
        <div
          role="status"
          className="mb-4 flex items-start gap-2 rounded-xl border border-indigo-ink/30 bg-wash/65 px-3.5 py-2.5 text-sm text-ink motion-safe:animate-pop-in"
        >
          <Icon name="check" size={17} />
          <span>Password updated. Sign in with your new password.</span>
        </div>
      )}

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
          <label htmlFor="login-email" className="mb-1.5 block text-xs font-bold tracking-[.08em] text-ink uppercase">
            Email address
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              if (errors.email) setErrors((prev) => ({ ...prev, email: '' }))
            }}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'login-email-error' : undefined}
            placeholder="you@example.com"
            className={fieldClass}
          />
          {errors.email && (
            <p id="login-email-error" className="mt-1 text-xs font-bold text-[#803a48]">
              {errors.email}
            </p>
          )}
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label htmlFor="login-password" className="text-xs font-bold tracking-[.08em] text-ink uppercase">
              Password
            </label>
            <Link to="/forgot-password" className="text-xs font-bold text-indigo-ink hover:underline">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                if (errors.password) setErrors((prev) => ({ ...prev, password: '' }))
              }}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? 'login-password-error' : undefined}
              placeholder="Enter your password"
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
          {errors.password && (
            <p id="login-password-error" className="mt-1 text-xs font-bold text-[#803a48]">
              {errors.password}
            </p>
          )}
        </div>

        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-muted">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="size-4 accent-[#302d62]"
          />
          <span>Remember me on this browser</span>
        </label>

        <button type="submit" disabled={busy} className={`${primary} w-full`}>
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <div className="mt-5">
        <SocialAuthButtons
          mode="signin"
          activeProvider={socialProvider}
          disabled={busy}
          onSelect={handleProviderLogin}
        />
      </div>

      <div className="mt-5 rounded-xl border border-dashed border-rule bg-paper px-3.5 py-2.5 text-xs text-muted">
        <p className="font-bold text-ink">Demo account (simulated)</p>
        <p className="mt-0.5">
          Email: <code className="font-bold text-indigo-ink">{demoEmail}</code> · Password:{' '}
          <code className="font-bold text-indigo-ink">Demo1234</code>
        </p>
      </div>
    </AuthLayout>
  )
}
