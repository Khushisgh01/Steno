import { useEffect } from 'react'
import { AuthProvider, useAuth } from '@/controllers/AuthContext'
import { DraftProvider } from '@/controllers/DraftContext'
import { RouterProvider, matchEditorDraftId, useRouter } from '@/controllers/RouterContext'
import { ProtectedRoute } from '@/views/components/ProtectedRoute'
import { LandingPage } from '@/views/pages/LandingPage'
import { LoginPage } from '@/views/pages/LoginPage'
import { SignupPage } from '@/views/pages/SignupPage'
import { ForgotPasswordPage } from '@/views/pages/ForgotPasswordPage'
import { ResetPasswordPage } from '@/views/pages/ResetPasswordPage'
import { WorkspacePage } from '@/views/pages/WorkspacePage'
import { EditorPage } from '@/views/pages/EditorPage'
import { ProfilePage } from '@/views/pages/ProfilePage'
import { SettingsPage } from '@/views/pages/SettingsPage'
import { TemplatesPage } from '@/views/pages/TemplatesPage'
import { NotFoundPage } from '@/views/pages/NotFoundPage'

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
