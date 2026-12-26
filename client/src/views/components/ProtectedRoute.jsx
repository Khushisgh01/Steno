import { useEffect } from 'react'
import { useAuth } from '@/controllers/AuthContext'
import { useRouter } from '@/controllers/RouterContext'

export function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth()
  const { pathname, search, navigate } = useRouter()

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      const target = `${pathname}${search || ''}`
      const redirect = encodeURIComponent(target)
      navigate(`/login?next=${redirect}`, { replace: true })
    }
  }, [isLoading, isAuthenticated, pathname, search, navigate])

  if (isLoading) {
    return (
      <div className="grid min-h-screen place-items-center bg-paper px-4 text-ink">
        <p role="status" className="text-sm font-bold tracking-[.12em] text-indigo-ink uppercase">
          Loading workspace…
        </p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  return children
}
