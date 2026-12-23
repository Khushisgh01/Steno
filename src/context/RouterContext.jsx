import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const RouterContext = createContext(null)

function getCurrentLocation() {
  return {
    pathname: window.location.pathname || '/',
    search: window.location.search || '',
    hash: window.location.hash || '',
    state: window.history.state?.appState || null,
  }
}

export function RouterProvider({ children }) {
  const [location, setLocation] = useState(getCurrentLocation)

  useEffect(() => {
    function handlePopState() {
      setLocation(getCurrentLocation())
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const navigate = useCallback((to, options = {}) => {
    const { replace = false, state = null } = options
    const url = new URL(to, window.location.origin)
    const nextPath = url.pathname || '/'
    const nextSearch = url.search || ''
    const nextHash = url.hash || ''
    const full = `${nextPath}${nextSearch}${nextHash}`

    if (replace) {
      window.history.replaceState({ appState: state }, '', full)
    } else {
      window.history.pushState({ appState: state }, '', full)
    }

    setLocation({
      pathname: nextPath,
      search: nextSearch,
      hash: nextHash,
      state,
    })

    if (nextHash) {
      requestAnimationFrame(() => {
        const target = document.getElementById(nextHash.slice(1))
        if (target) target.scrollIntoView()
      })
    } else {
      window.scrollTo(0, 0)
    }
  }, [])

  const value = useMemo(
    () => ({
      ...location,
      navigate,
    }),
    [location, navigate],
  )

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>
}

export function useRouter() {
  const ctx = useContext(RouterContext)
  if (!ctx) throw new Error('useRouter must be used inside RouterProvider')
  return ctx
}

export function Link({ to, replace = false, state = null, onClick, children, ...rest }) {
  const { navigate } = useRouter()

  function handleClick(event) {
    if (onClick) onClick(event)
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.altKey ||
      event.ctrlKey ||
      event.shiftKey ||
      rest.target === '_blank'
    ) {
      return
    }
    event.preventDefault()
    navigate(to, { replace, state })
  }

  return (
    <a href={to} onClick={handleClick} {...rest}>
      {children}
    </a>
  )
}

export function matchEditorDraftId(pathname) {
  const match = (pathname || '').match(/^\/editor\/([^/]+)\/?$/)
  return match ? decodeURIComponent(match[1]) : null
}
