import { useEffect } from 'react'
import { AuthProvider, useAuth } from '@/context/AuthContext'
import { DraftProvider } from '@/context/DraftContext'
import { RouterProvider, matchEditorDraftId, useRouter } from '@/context/RouterContext'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { LandingPage } from '@/pages/LandingPage'
import { LoginPage } from '@/pages/LoginPage'
import { SignupPage } from '@/pages/SignupPage'
import { ForgotPasswordPage } from '@/pages/ForgotPasswordPage'
import { ResetPasswordPage } from '@/pages/ResetPasswordPage'
import { WorkspacePage } from '@/pages/WorkspacePage'
import { EditorPage } from '@/pages/EditorPage'
import { ProfilePage } from '@/pages/ProfilePage'
import { SettingsPage } from '@/pages/SettingsPage'
import { TemplatesPage } from '@/pages/TemplatesPage'
import { NotFoundPage } from '@/pages/NotFoundPage'

function AppRoutes() {
  const { pathname, hash, navigate } = useRouter()
  const { isAuthenticated, isLoading } = useAuth()

  // Handle legacy #editor hash gracefully.
  useEffect(() => {
    if (!isLoading && pathname === '/' && hash === '#editor') {
      navigate(isAuthenticated ? '/workspace' : '/login', { replace: true })
    }
  }, [isLoading, isAuthenticated, pathname, hash, navigate])

  const normalizedPath = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
  const editorDraftId = matchEditorDraftId(normalizedPath)

  if (normalizedPath === '/') {
    return <LandingPage />
  }

  if (normalizedPath === '/login') {
    return <LoginPage />
  }

  if (normalizedPath === '/signup') {
    return <SignupPage />
  }

  if (normalizedPath === '/forgot-password') {
    return <ForgotPasswordPage />
  }

  if (normalizedPath === '/reset-password') {
    return <ResetPasswordPage />
  }

  if (normalizedPath === '/templates') {
    return <TemplatesPage />
  }

  if (normalizedPath === '/workspace') {
    return (
      <ProtectedRoute>
        <WorkspacePage />
      </ProtectedRoute>
    )
  }

  if (editorDraftId) {
    return (
      <ProtectedRoute>
        <EditorPage draftId={editorDraftId} />
      </ProtectedRoute>
    )
  }

  if (normalizedPath === '/profile') {
    return (
      <ProtectedRoute>
        <ProfilePage />
      </ProtectedRoute>
    )
  }

  if (normalizedPath === '/settings') {
    return (
      <ProtectedRoute>
        <SettingsPage />
      </ProtectedRoute>
    )
  }

  return <NotFoundPage />
}

export default function App() {
  return (
    <RouterProvider>
      <AuthProvider>
        <DraftProvider>
          <AppRoutes />
        </DraftProvider>
      </AuthProvider>
    </RouterProvider>
  )
}
