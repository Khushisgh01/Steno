import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useAuth } from '@/controllers/AuthContext'
import {
  DEFAULT_FONT,
  DEFAULT_LAYOUT,
  blankDoc,
  defaultColumns,
  getDisplayTitle,
  getDocContentSignature,
  summarizeDocument,
} from '@/models/docUtils'
import { createDraftRecord, draftService } from '@/services/draftService'

const DraftContext = createContext(null)

function extractContent(draft) {
  return {
    title: draft.title || '',
    intro: draft.intro || '',
    notes: draft.notes || '',
    flow: [...(draft.flow || [])],
    columns: draft.columns ? [...draft.columns] : [...defaultColumns],
    rows: (draft.rows || []).map((r) => [...r]),
  }
}

export function DraftProvider({ children }) {
  const { user, registerBeforeLogout } = useAuth()
  const userId = user?.id || null

  const [drafts, setDrafts] = useState([])
  const [loadedForUserId, setLoadedForUserId] = useState(null)
  const [saveState, setSaveState] = useState('idle') // idle | saving | saved | error
  const [saveError, setSaveError] = useState('')
  const [lastSavedAt, setLastSavedAt] = useState(null)
  const [historyVersion, setHistoryVersion] = useState(0)

  const draftsRef = useRef([])
  const historiesRef = useRef(new Map()) // draftId -> { stack: content[], index: number }
  const saveTimerRef = useRef(null)
  const dirtyRef = useRef(false)
  const activeUserIdRef = useRef(null)

  draftsRef.current = drafts

  const persistNow = useCallback((targetUserId, nextDrafts) => {
    if (!targetUserId) return { ok: true }
    const result = draftService.saveUserDrafts(targetUserId, nextDrafts)
    if (result.ok) {
      dirtyRef.current = false
      setSaveState('saved')
      setSaveError('')
      setLastSavedAt(new Date().toISOString())
    } else {
      setSaveState('error')
      setSaveError(result.error || 'Unable to save draft changes.')
    }
    return result
  }, [])

  const flushPendingSaves = useCallback(() => {
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current)
      saveTimerRef.current = null
    }
    if (dirtyRef.current && activeUserIdRef.current) {
      return persistNow(activeUserIdRef.current, draftsRef.current)
    }
    return { ok: true }
  }, [persistNow])

  const scheduleSave = useCallback(
    (targetUserId) => {
      if (!targetUserId) return
      dirtyRef.current = true
      setSaveState('saving')
      setSaveError('')
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
      saveTimerRef.current = setTimeout(() => {
        saveTimerRef.current = null
        if (activeUserIdRef.current === targetUserId) {
          persistNow(targetUserId, draftsRef.current)
        }
      }, 420)
    },
    [persistNow],
  )

  // Flush on logout so pending edits are persisted before ending session.
  useEffect(() => {
    return registerBeforeLogout(() => {
      flushPendingSaves()
    })
  }, [registerBeforeLogout, flushPendingSaves])

  // Flush on tab close / refresh.
  useEffect(() => {
    function handleBeforeUnload() {
      flushPendingSaves()
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [flushPendingSaves])

  // Load drafts strictly scoped to the active mock user ID.
  useEffect(() => {
    if (activeUserIdRef.current && activeUserIdRef.current !== userId) {
      flushPendingSaves()
    }
    activeUserIdRef.current = userId
    historiesRef.current = new Map()
    setHistoryVersion((v) => v + 1)

    if (!userId) {
      setDrafts([])
      setLoadedForUserId(null)
      setSaveState('idle')
      setSaveError('')
      setLastSavedAt(null)
      dirtyRef.current = false
      return
    }

    const userDrafts = draftService.loadUserDrafts(userId)
    setDrafts(userDrafts)
    draftsRef.current = userDrafts
    setLoadedForUserId(userId)
    setSaveState('saved')
    setSaveError('')

    let cancelled = false
    draftService
      .fetchDrafts()
      .then((remoteDrafts) => {
        if (cancelled || activeUserIdRef.current !== userId) return
        setDrafts(remoteDrafts)
        draftsRef.current = remoteDrafts
        draftService.saveUserDrafts(userId, remoteDrafts)
      })
      .catch(() => {
        // Keep local cache if backend API is temporarily unreachable.
      })

    return () => {
      cancelled = true
    }
  }, [userId, flushPendingSaves])

  const ensureHistory = useCallback((draft) => {
    if (!draft) return { stack: [blankDoc], index: 0 }
    let entry = historiesRef.current.get(draft.id)
    if (!entry) {
      entry = {
        stack: [extractContent(draft)],
        index: 0,
      }
      historiesRef.current.set(draft.id, entry)
    }
    return entry
  }, [])

  const getDraftById = useCallback(
    (draftId) => {
      if (!userId || !draftId) return null
      return draftsRef.current.find((d) => d.id === draftId && d.ownerId === userId) || null
    },
    [userId],
  )

  const getDraftHistoryMeta = useCallback(
    (draftId) => {
      // historyVersion ensures callers re-render when undo/redo pointers move.
      void historyVersion
      const draft = getDraftById(draftId)
      if (!draft) return { canUndo: false, canRedo: false, index: 0, length: 0 }
      const entry = ensureHistory(draft)
      return {
        canUndo: entry.index > 0,
        canRedo: entry.index < entry.stack.length - 1,
        index: entry.index,
        length: entry.stack.length,
      }
    },
    [ensureHistory, getDraftById, historyVersion],
  )

  const createDraft = useCallback(
    (options = {}) => {
      if (!userId) return null
      const preferredLayout = user?.preferences?.defaultLayout || DEFAULT_LAYOUT
      const preferredFont = user?.preferences?.defaultFont || DEFAULT_FONT
      const record = createDraftRecord(userId, {
        content: options.content || blankDoc,
        layout: options.layout || preferredLayout,
        font: options.font || preferredFont,
      })
      const next = [record, ...draftsRef.current]
      draftsRef.current = next
      setDrafts(next)
      historiesRef.current.set(record.id, {
        stack: [extractContent(record)],
        index: 0,
      })
      setHistoryVersion((v) => v + 1)
      persistNow(userId, next)
      return record
    },
    [userId, user?.preferences?.defaultLayout, user?.preferences?.defaultFont, persistNow],
  )

  const duplicateDraft = useCallback(
    (draftId) => {
      if (!userId) return null
      const source = draftsRef.current.find((d) => d.id === draftId && d.ownerId === userId)
      if (!source) return null
      const content = extractContent(source)
      content.title = `${getDisplayTitle(source.title)} (Copy)`
      const copy = createDraftRecord(userId, {
        content,
        layout: source.layout,
        font: source.font,
        summary: {
          signature: getDocContentSignature(content),
          data: summarizeDocument(content),
        },
      })
      const next = [copy, ...draftsRef.current]
      draftsRef.current = next
      setDrafts(next)
      historiesRef.current.set(copy.id, {
        stack: [extractContent(copy)],
        index: 0,
      })
      setHistoryVersion((v) => v + 1)
      persistNow(userId, next)
      return copy
    },
    [userId, persistNow],
  )

  const renameDraft = useCallback(
    (draftId, newTitle) => {
      if (!userId) return null
      const now = new Date().toISOString()
      let updatedRecord = null
      const next = draftsRef.current.map((d) => {
        if (d.id !== draftId || d.ownerId !== userId) return d
        updatedRecord = {
          ...d,
          title: (newTitle || '').trim(),
          updatedAt: now,
        }
        const entry = historiesRef.current.get(draftId)
        if (entry) {
          const current = entry.stack[entry.index]
          entry.stack = [
            ...entry.stack.slice(0, entry.index + 1),
            { ...current, title: updatedRecord.title },
          ]
          entry.index = entry.stack.length - 1
        }
        return updatedRecord
      })
      if (!updatedRecord) return null
      draftsRef.current = next
      setDrafts(next)
      setHistoryVersion((v) => v + 1)
      persistNow(userId, next)
      return updatedRecord
    },
    [userId, persistNow],
  )

  const deleteDraft = useCallback(
    (draftId) => {
      if (!userId) return { ok: false }
      const next = draftsRef.current.filter((d) => !(d.id === draftId && d.ownerId === userId))
      draftsRef.current = next
      setDrafts(next)
      historiesRef.current.delete(draftId)
      setHistoryVersion((v) => v + 1)
      return persistNow(userId, next)
    },
    [userId, persistNow],
  )

  const updateDraftContent = useCallback(
    (draftId, updater) => {
      if (!userId) return
      const target = draftsRef.current.find((d) => d.id === draftId && d.ownerId === userId)
      if (!target) return

      const entry = ensureHistory(target)
      const currentContent = entry.stack[entry.index]
      const updatedContent = updater(currentContent)
      if (!updatedContent || updatedContent === currentContent) return

      const normalizedContent = {
        title: updatedContent.title ?? '',
        intro: updatedContent.intro ?? '',
        notes: updatedContent.notes ?? '',
        flow: Array.isArray(updatedContent.flow) ? [...updatedContent.flow] : [],
        columns: Array.isArray(updatedContent.columns)
          ? [...updatedContent.columns]
          : [...defaultColumns],
        rows: Array.isArray(updatedContent.rows) ? updatedContent.rows.map((r) => [...r]) : [],
      }

      const trimmedStack = [...entry.stack.slice(0, entry.index + 1), normalizedContent].slice(-60)
      entry.stack = trimmedStack
      entry.index = trimmedStack.length - 1
      historiesRef.current.set(draftId, entry)

      const now = new Date().toISOString()
      const next = draftsRef.current.map((d) =>
        d.id === draftId && d.ownerId === userId
          ? {
              ...d,
              ...normalizedContent,
              updatedAt: now,
            }
          : d,
      )
      draftsRef.current = next
      setDrafts(next)
      setHistoryVersion((v) => v + 1)
      scheduleSave(userId)
    },
    [userId, ensureHistory, scheduleSave],
  )

  const moveDraftHistory = useCallback(
    (draftId, delta) => {
      if (!userId) return
      const target = draftsRef.current.find((d) => d.id === draftId && d.ownerId === userId)
      if (!target) return
      const entry = ensureHistory(target)
      const nextIndex = Math.min(entry.stack.length - 1, Math.max(0, entry.index + delta))
      if (nextIndex === entry.index) return
      entry.index = nextIndex
      const snapshot = entry.stack[nextIndex]
      const now = new Date().toISOString()
      const next = draftsRef.current.map((d) =>
        d.id === draftId && d.ownerId === userId
          ? {
              ...d,
              ...snapshot,
              updatedAt: now,
            }
          : d,
      )
      draftsRef.current = next
      setDrafts(next)
      setHistoryVersion((v) => v + 1)
      scheduleSave(userId)
    },
    [userId, ensureHistory, scheduleSave],
  )

  const updateDraftLayout = useCallback(
    (draftId, layout) => {
      if (!userId) return
      const now = new Date().toISOString()
      const next = draftsRef.current.map((d) =>
        d.id === draftId && d.ownerId === userId ? { ...d, layout, updatedAt: now } : d,
      )
      draftsRef.current = next
      setDrafts(next)
      scheduleSave(userId)
    },
    [userId, scheduleSave],
  )

  const updateDraftFont = useCallback(
    (draftId, font) => {
      if (!userId) return
      const now = new Date().toISOString()
      const next = draftsRef.current.map((d) =>
        d.id === draftId && d.ownerId === userId ? { ...d, font, updatedAt: now } : d,
      )
      draftsRef.current = next
      setDrafts(next)
      scheduleSave(userId)
    },
    [userId, scheduleSave],
  )

  const updateDraftSummary = useCallback(
    (draftId, summary) => {
      if (!userId) return
      const now = new Date().toISOString()
      const next = draftsRef.current.map((d) =>
        d.id === draftId && d.ownerId === userId ? { ...d, summary, updatedAt: now } : d,
      )
      draftsRef.current = next
      setDrafts(next)
      scheduleSave(userId)
    },
    [userId, scheduleSave],
  )

  const retrySave = useCallback(() => {
    if (!userId) return
    persistNow(userId, draftsRef.current)
  }, [userId, persistNow])

  const value = useMemo(
    () => ({
      drafts,
      isReady: userId ? loadedForUserId === userId : true,
      saveState,
      saveError,
      lastSavedAt,
      flushPendingSaves,
      retrySave,
      getDraftById,
      getDraftHistoryMeta,
      createDraft,
      duplicateDraft,
      renameDraft,
      deleteDraft,
      updateDraftContent,
      updateDraftLayout,
      updateDraftFont,
      updateDraftSummary,
      moveDraftHistory,
    }),
    [
      drafts,
      userId,
      loadedForUserId,
      saveState,
      saveError,
      lastSavedAt,
      flushPendingSaves,
      retrySave,
      getDraftById,
      getDraftHistoryMeta,
      createDraft,
      duplicateDraft,
      renameDraft,
      deleteDraft,
      updateDraftContent,
      updateDraftLayout,
      updateDraftFont,
      updateDraftSummary,
      moveDraftHistory,
    ],
  )

  return <DraftContext.Provider value={value}>{children}</DraftContext.Provider>
}

export function useDrafts() {
  const ctx = useContext(DraftContext)
  if (!ctx) throw new Error('useDrafts must be used inside DraftProvider')
  return ctx
}
