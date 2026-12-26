import { secondary } from '@/views/components/ui'

function GoogleIcon() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" className="shrink-0">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53Z"
      />
    </svg>
  )
}

function GitHubIcon() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" className="shrink-0">
      <path d="M12 2C6.48 2 2 6.58 2 12.26c0 4.54 2.87 8.39 6.84 9.75.5.09.68-.22.68-.49 0-.24-.01-1.05-.01-1.9-2.78.62-3.37-1.21-3.37-1.21-.45-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.36-2.22-.26-4.56-1.14-4.56-5.08 0-1.12.39-2.04 1.03-2.76-.1-.26-.45-1.31.1-2.72 0 0 .84-.28 2.75 1.05A9.3 9.3 0 0 1 12 6.97c.85 0 1.71.12 2.51.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.46.1 2.72.64.72 1.03 1.64 1.03 2.76 0 3.95-2.34 4.82-4.57 5.07.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.59.69.49A10.27 10.27 0 0 0 22 12.26C22 6.58 17.52 2 12 2Z" />
    </svg>
  )
}

function LinkedInIcon() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" className="shrink-0">
      <rect x="2" y="2" width="20" height="20" rx="4" fill="#0A66C2" />
      <path
        fill="#FFFFFF"
        d="M7.5 10h2.2v7.2H7.5V10Zm1.1-3.5a1.28 1.28 0 1 1 0 2.56 1.28 1.28 0 0 1 0-2.56Zm3.4 3.5h2.1v1h.03c.29-.55 1.01-1.14 2.08-1.14 2.22 0 2.63 1.46 2.63 3.36v3.98h-2.2v-3.53c0-.84-.02-1.92-1.17-1.92-1.18 0-1.36.92-1.36 1.86v3.59H12V10Z"
      />
    </svg>
  )
}

const PROVIDERS = [
  { id: 'google', label: 'Google', Icon: GoogleIcon },
  { id: 'github', label: 'GitHub', Icon: GitHubIcon },
  { id: 'linkedin', label: 'LinkedIn', Icon: LinkedInIcon },
]

export function SocialAuthButtons({
  mode = 'signin',
  activeProvider = '',
  disabled = false,
  onSelect,
}) {
  const actionPrefix = mode === 'signup' ? 'Continue with' : 'Sign in with'

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 text-xs font-bold tracking-[.1em] text-muted uppercase">
        <span className="h-px flex-1 bg-rule" aria-hidden="true" />
        <span>Or continue with</span>
        <span className="h-px flex-1 bg-rule" aria-hidden="true" />
      </div>

      <div className="grid gap-2">
        {PROVIDERS.map(({ id, label, Icon }, idx) => {
          const isBusy = activeProvider === id
          return (
            <button
              key={id}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(id)}
              style={{ animationDelay: `${160 + idx * 70}ms` }}
              className={`${secondary} group w-full justify-between !rounded-xl !bg-paper/80 !px-4 transition-[transform,background-color,box-shadow,border-color] duration-200 hover:!bg-wash hover:border-indigo-ink/40 motion-safe:animate-pop-spring motion-safe:hover:-translate-y-0.5 motion-safe:active:scale-[.98]`}
            >
              <span className="inline-flex items-center gap-2.5">
                <span className="transition-transform duration-200 motion-safe:group-hover:scale-110">
                  <Icon />
                </span>
                <span>{isBusy ? `Connecting ${label}…` : `${actionPrefix} ${label}`}</span>
              </span>
              <span className="rounded-full bg-wash px-2 py-0.5 text-[10px] font-bold tracking-[.06em] text-indigo-ink uppercase transition-transform duration-200 motion-safe:group-hover:scale-105">
                Simulated
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
