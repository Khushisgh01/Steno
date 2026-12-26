import { useEffect, useRef, useState } from 'react'
import { Link } from '@/controllers/RouterContext'

const paths = {
  flow: (
    <>
      <rect x="3" y="4" width="6" height="5" rx="1.5" />
      <rect x="15" y="4" width="6" height="5" rx="1.5" />
      <rect x="9" y="15" width="6" height="5" rx="1.5" />
      <path d="M9 6.5h6M12 9v6" />
    </>
  ),
  lines: <path d="M4 6h16M4 12h12M4 18h8" />,
  table: <path d="M4 5h16v14H4zM4 10h16M4 14h16m-8-9v14" />,
  mic: (
    <>
      <rect x="9" y="2.5" width="6" height="13" rx="3" />
      <path d="M5 10.5v2a7 7 0 0 0 14 0v-2M12 19.5v3m-4 0h8" />
    </>
  ),
  page: <path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6" />,
  wave: <path d="M3 12h3l2-5 4 10 4-12 2 7h3" />,
  spark: <path d="M12 2c0 6-4 10-10 10 6 0 10 4 10 10 0-6 4-10 10-10-6 0-10-4-10-10Z" />,
  quote: <path d="M10 7c-3 1-4 3-4 6h4v4H5v-4m14-6c-3 1-4 3-4 6h4v4h-5v-4" />,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
  arrowLeft: <path d="M20 12H5m6 6-6-6 6-6" />,
  arrowDown: <path d="M12 4v15m-6-6 6 6 6-6" />,
  diagonal: <path d="M6 18 18 6M8 6h10v10" />,
  play: <path d="m9 5 11 7-11 7z" />,
  stop: <rect x="6" y="6" width="12" height="12" rx="2" />,
  download: <path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4" />,
  undo: <path d="m8 5-5 5 5 5m-5-5h11a5 5 0 0 1 5 5v3" />,
  redo: <path d="m16 5 5 5-5 5m5-5H10a5 5 0 0 0-5 5v3" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  check: <path d="m5 12 5 5L20 7" />,
  plus: <path d="M12 5v14M5 12h14" />,
  trash: <path d="M5 7h14M10 4h4m-7 3 1 12a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2l1-12" />,
  copy: (
    <>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </>
  ),
  chevronLeft: <path d="m15 6-6 6 6 6" />,
  chevronRight: <path d="m9 6 6 6-6 6" />,
  eye: (
    <>
      <path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  eyeOff: (
    <>
      <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" />
      <path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c6.5 0 10 7 10 7a16.8 16.8 0 0 1-3.1 4.1M6.6 6.6C4.2 8.2 2 12 2 12s3.5 7 10 7c1.6 0 3.1-.4 4.4-1" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </>
  ),
  grid: (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
    </>
  ),
  list: <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />,
  moreVertical: (
    <>
      <circle cx="12" cy="5.5" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="12" cy="18.5" r="1.2" fill="currentColor" stroke="none" />
    </>
  ),
  edit: <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z" />,
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9c0 .7.4 1.3 1.1 1.5.1.1.3.1.4.1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1Z" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M5 20a7 7 0 0 1 14 0" />
    </>
  ),
  logout: <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4m7 14 5-5-5-5m5 5H9" />,
  folder: <path d="M3 6a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6Z" />,
  x: <path d="M18 6 6 18M6 6l12 12" />,
  alert: (
    <>
      <circle cx="12" cy="12" r="9.5" />
      <path d="M12 8v5m0 3.5h.01" />
    </>
  ),
  lock: (
    <>
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
}

export function Icon({ name, size = 20 }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
    >
      {paths[name]}
    </svg>
  )
}

export const pill =
  'inline-flex min-h-11 items-center justify-center gap-2.5 rounded-full border px-5 py-2 text-sm font-bold transition-[background-color,transform,box-shadow,border-color] duration-200 motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0 motion-safe:active:scale-[.97]'
export const primary = `${pill} border-indigo-ink bg-indigo-ink text-white hover:bg-[#414394] hover:shadow-[0_6px_18px_#302d622e] disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none`
export const secondary = `${pill} border-rule bg-sheet/55 text-ink hover:bg-wash hover:shadow-[0_4px_12px_#302d6214] disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none`
export const danger = `${pill} border-[#803a48] bg-[#803a48] text-white hover:bg-[#6b2f3b] disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none`
export const fieldClass =
  'min-h-11 w-full rounded-xl border border-rule bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/80 transition-colors focus:border-indigo-ink focus:bg-sheet focus:outline-none'
export const frame = 'mx-auto w-full max-w-[1280px] px-5 sm:px-9 lg:px-12'
export const kicker = 'text-sm font-bold tracking-[.15em] uppercase text-indigo-ink'

export function Reveal({ children, className = '', delay = 0, variant = 'up' }) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)
  const variantClass =
    variant === 'scale'
      ? 'reveal-scale'
      : variant === 'left'
        ? 'reveal-left'
        : variant === 'right'
          ? 'reveal-right'
          : ''
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      setVisible(true)
      return
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return (
    <div
      ref={ref}
      className={`reveal ${variantClass} ${visible ? 'is-visible' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  )
}

export function Wordmark({ to = '/' }) {
  return (
    <Link to={to} className="group inline-flex min-h-11 items-center gap-2.5" aria-label="Steno home">
      <svg
        aria-hidden="true"
        width="34"
        height="34"
        viewBox="0 0 36 36"
        className="rounded-[10px] bg-indigo-ink text-sheet transition-transform duration-300 motion-safe:group-hover:-rotate-6 motion-safe:group-hover:scale-105"
      >
        <path
          d="M9 21h4l3-8 4 12 3-8h4M25 9v5m-2.5-2.5h5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="font-mark text-[32px] leading-none font-bold tracking-[-.08em]">
        steno<span className="text-indigo-ink">.</span>
      </span>
    </Link>
  )
}

export function Wave({ className = '', active = false }) {
  return (
    <div aria-hidden="true" className={`flex h-9 items-center gap-1 ${className}`}>
      {[7, 11, 18, 10, 24, 32, 15, 24, 12, 19, 9, 15, 6].map((height, index) => (
        <i
          key={index}
          className={`w-0.5 rounded-full bg-current ${active ? 'motion-safe:animate-signal' : ''}`}
          style={{ height, animationDelay: `${-((index * 137) % 820)}ms` }}
        />
      ))}
    </div>
  )
}

export function MicButton({ state, onClick }) {
  const listening = state === 'listening'
  const requesting = state === 'requesting'
  const processing = state === 'processing'
  const success = state === 'success'
  const failed = state === 'error' || state === 'denied'

  const toneClass = listening
    ? 'border-[#803a48] bg-[#803a48] shadow-[0_0_18px_#803a4866] motion-safe:animate-select-bounce'
    : success
      ? 'border-[#2f6f55] bg-[#2f6f55] shadow-[0_4px_14px_#2f6f5540] motion-safe:animate-success-pop'
      : failed
        ? 'border-[#803a48]/80 bg-[#6b2f3b]'
        : requesting || processing
          ? 'border-indigo-ink/80 bg-indigo-ink/85 cursor-wait'
          : 'border-indigo-ink bg-indigo-ink hover:bg-[#414394] hover:shadow-[0_4px_14px_#302d6244]'

  return (
    <button
      type="button"
      disabled={processing || requesting}
      aria-label={listening ? 'Stop dictation' : 'Start dictation'}
      aria-pressed={listening}
      onClick={onClick}
      className={`relative grid size-12 shrink-0 place-items-center rounded-full border text-white transition-[background-color,transform,box-shadow,border-color] duration-150 motion-safe:hover:scale-105 motion-safe:active:scale-95 disabled:cursor-wait ${toneClass}`}
    >
      {listening && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full border border-current motion-safe:animate-ripple"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full border border-current motion-safe:animate-ripple"
            style={{ animationDelay: '520ms' }}
          />
        </>
      )}
      {requesting || processing ? (
        <span
          aria-hidden="true"
          className="size-5 rounded-full border-2 border-white/40 border-t-white motion-safe:animate-spin"
        />
      ) : (
        <Icon name={listening ? 'stop' : success ? 'check' : failed ? 'alert' : 'mic'} size={22} />
      )}
    </button>
  )
}

export function Toast({ message, tone = 'default', onDismiss }) {
  if (!message) return null
  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-2.5 rounded-full border px-4 py-2.5 text-sm font-bold shadow-[0_10px_28px_#23211f28] motion-safe:animate-toast-in ${
        tone === 'error'
          ? 'border-[#803a48]/50 bg-[#6b2f3b] text-white'
          : 'border-indigo-ink/40 bg-ink text-sheet'
      }`}
    >
      <Icon name={tone === 'error' ? 'alert' : 'check'} size={16} />
      <span>{message}</span>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="ml-1 rounded-full p-0.5 text-white/70 transition-colors hover:text-white"
        >
          <Icon name="x" size={14} />
        </button>
      )}
    </div>
  )
}

export function Flowchart({ steps, compact = false, animate = false }) {
  if (!steps || steps.length === 0) return null
  return (
    <ol
      aria-label="Process flowchart"
      className={`flex flex-col items-stretch sm:flex-row sm:flex-wrap sm:items-center ${compact ? 'gap-1.5 sm:gap-2' : 'gap-2 sm:gap-2.5'}`}
    >
      {steps.map((label, index) => {
        const isFirst = index === 0
        const isLast = index === steps.length - 1
        const nodeTone = isFirst
          ? 'border-indigo-ink bg-indigo-ink text-sheet'
          : isLast
            ? 'border-indigo-ink/50 bg-apricot text-ink'
            : 'border-rule bg-wash/60 text-ink'
        return (
          <li
            key={`${label}-${index}`}
            className={`flex flex-col items-center sm:flex-row ${compact ? 'gap-1.5 sm:gap-2' : 'gap-2 sm:gap-2.5'} ${animate ? 'motion-safe:animate-arrive' : ''}`}
            style={animate ? { animationDelay: `${120 + index * 110}ms` } : undefined}
          >
            <div
              className={`flex w-full min-w-0 items-center justify-center gap-2 rounded-xl border text-center font-bold shadow-[0_2px_0_#302d6218] transition-transform duration-200 motion-safe:hover:-translate-y-0.5 sm:w-auto ${compact ? 'px-2.5 py-1.5 text-xs' : 'px-3.5 py-2.5 text-sm'} ${nodeTone}`}
            >
              <span
                className={`inline-grid size-5 shrink-0 place-items-center rounded-full text-[10px] font-bold ${isFirst ? 'bg-sheet/20 text-sheet' : 'bg-sheet/90 text-indigo-ink'}`}
              >
                {index + 1}
              </span>
              <span className="break-words">{label}</span>
            </div>
            {!isLast && (
              <span aria-hidden="true" className="text-indigo-ink">
                <span className="inline-flex sm:hidden">
                  <Icon name="arrowDown" size={compact ? 14 : 16} />
                </span>
                <span className="hidden sm:inline-flex">
                  <Icon name="arrow" size={compact ? 14 : 16} />
                </span>
              </span>
            )}
          </li>
        )
      })}
    </ol>
  )
}

export function SectionTitle({ label, children, description }) {
  return (
    <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
      <p className={`${kicker} mb-4`}>{label}</p>
      <h2 className="font-type text-[clamp(2rem,5vw,3.7rem)] leading-[1.08] tracking-[-.06em]">{children}</h2>
      {description && <p className="mx-auto mt-4 max-w-lg text-base leading-relaxed text-muted">{description}</p>}
    </div>
  )
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  busy = false,
  onConfirm,
  onCancel,
}) {
  const cancelRef = useRef(null)

  useEffect(() => {
    if (!open) return
    cancelRef.current?.focus()
    function handleKeyDown(event) {
      if (event.key === 'Escape' && !busy) onCancel()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, busy, onCancel])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-ink/45 p-4 backdrop-blur-[2px] motion-safe:animate-fade-in"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onCancel()
      }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-desc"
        className="w-full max-w-md rounded-2xl border border-rule bg-sheet p-6 shadow-xl motion-safe:animate-pop-in"
      >
        <h2 id="confirm-dialog-title" className="font-type text-2xl text-ink">
          {title}
        </h2>
        <p id="confirm-dialog-desc" className="mt-2 text-sm leading-relaxed text-muted">
          {description}
        </p>
        <div className="mt-6 flex flex-wrap justify-end gap-2.5">
          <button
            ref={cancelRef}
            type="button"
            disabled={busy}
            onClick={onCancel}
            className={secondary}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className={destructive ? danger : primary}
          >
            {busy ? 'Working…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
