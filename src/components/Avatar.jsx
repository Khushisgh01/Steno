export function getInitials(name, email) {
  const source = (name || '').trim()
  if (source) {
    const parts = source.split(/\s+/).filter(Boolean)
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
    }
    return source.slice(0, 2).toUpperCase()
  }
  const emailBase = (email || '').split('@')[0] || 'U'
  return emailBase.slice(0, 2).toUpperCase()
}

export function Avatar({ name, email, size = 'md', className = '' }) {
  const sizeClass =
    size === 'lg'
      ? 'size-16 text-xl'
      : size === 'sm'
        ? 'size-9 text-xs'
        : 'size-10 text-sm'

  return (
    <span
      aria-hidden="true"
      className={`inline-grid shrink-0 place-items-center rounded-full border border-indigo-ink/25 bg-indigo-ink font-bold tracking-[.03em] text-sheet ${sizeClass} ${className}`}
    >
      {getInitials(name, email)}
    </span>
  )
}
