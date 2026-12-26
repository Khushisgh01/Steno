import { useState } from 'react'
import { useAuth } from '@/controllers/AuthContext'
import { Link } from '@/controllers/RouterContext'
import { AuthLayout } from '@/views/components/AuthLayout'
import { Icon, fieldClass, primary, secondary } from '@/views/components/ui'
import { validateEmail } from '@/models/validation'

export function ForgotPasswordPage() {
  const { requestPasswordReset } = useAuth()

  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [simulatedToken, setSimulatedToken] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    const emailErr = validateEmail(email)
    setError(emailErr)
    if (emailErr) return

    setSubmitting(true)
    const result = await requestPasswordReset(email)
    setSubmitting(false)

    setSimulatedToken(result.simulatedToken || '')
    setSubmitted(true)
  }

  return (
    <AuthLayout
      label="Password recovery"
      title={submitted ? 'Check your inbox.' : 'Forgot password?'}
      description={
        submitted
          ? `If a mock account matches ${email.trim()}, a simulated reset link is ready below.`
          : 'Enter the email address for your Steno account to start simulated password recovery.'
      }
      footer={
        <p className="text-center">
          Remembered your password?{' '}
          <Link to="/login" className="font-bold text-indigo-ink hover:underline">
            Back to sign in
          </Link>
        </p>
      }
    >
      {submitted ? (
        <div className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-xl border border-indigo-ink/30 bg-wash/60 p-4 text-sm text-ink">
            <Icon name="mail" size={18} />
            <p className="leading-relaxed">
              No real email was sent because backend mail delivery is not connected yet.
            </p>
          </div>

          {simulatedToken ? (
            <Link
              to={`/reset-password?token=${encodeURIComponent(simulatedToken)}`}
              className={`${primary} w-full`}
            >
              Open simulated reset page
            </Link>
          ) : (
            <p className="rounded-xl border border-dashed border-rule bg-paper p-3 text-xs leading-relaxed text-muted">
              No local mock account matched that email address. Double-check the email or create a new account.
            </p>
          )}

          <button
            type="button"
            onClick={() => {
              setSubmitted(false)
              setSimulatedToken('')
            }}
            className={`${secondary} w-full`}
          >
            Try another email
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="forgot-email" className="mb-1.5 block text-xs font-bold tracking-[.08em] text-ink uppercase">
              Email address
            </label>
            <input
              id="forgot-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (error) setError('')
              }}
              aria-invalid={Boolean(error)}
              placeholder="you@example.com"
              className={fieldClass}
            />
            {error && <p className="mt-1 text-xs font-bold text-[#803a48]">{error}</p>}
          </div>

          <button type="submit" disabled={submitting} className={`${primary} w-full`}>
            {submitting ? 'Preparing reset…' : 'Send reset link'}
          </button>
        </form>
      )}
    </AuthLayout>
  )
}
