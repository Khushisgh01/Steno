import { useEffect, useRef, useState } from 'react'

export function useSpeech(onFinal, lang = 'en-US') {
  const [state, setState] = useState('idle') // idle | requesting | listening | processing | success | error | denied
  const [live, setLive] = useState('')
  const [transcript, setTranscript] = useState('')
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const active = useRef(null)
  const successTimer = useRef(null)
  const callback = useRef(onFinal)
  callback.current = onFinal

  useEffect(
    () => () => {
      if (active.current) {
        active.current.onend = active.current.onerror = active.current.onresult = null
        active.current.abort()
      }
      if (successTimer.current) clearTimeout(successTimer.current)
    },
    [],
  )

  useEffect(() => {
    if (state !== 'listening') {
      setElapsedSeconds(0)
      return
    }
    const startedAt = Date.now()
    const interval = setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - startedAt) / 1000))
    }, 500)
    return () => clearInterval(interval)
  }, [state])

  function flashSuccess() {
    setState('success')
    if (successTimer.current) clearTimeout(successTimer.current)
    successTimer.current = setTimeout(() => {
      setState('idle')
      successTimer.current = null
    }, 1500)
  }

  function toggle() {
    if (state === 'processing' || state === 'requesting') return
    if (successTimer.current) {
      clearTimeout(successTimer.current)
      successTimer.current = null
    }
    if (active.current) {
      setState('processing')
      active.current.stop()
      return
    }
    const Speech = window.SpeechRecognition ?? window.webkitSpeechRecognition
    if (!Speech) {
      setState('error')
      return
    }

    setState('requesting')
    const recognition = new Speech()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = lang || 'en-US'
    let failed = false
    let captured = ''
    recognition.onstart = () => {
      if (!failed) setState('listening')
    }
    recognition.onresult = (event) => {
      let interim = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]
        const text = result[0].transcript.trim()
        if (result.isFinal) {
          captured = `${captured} ${text}`.trim()
          setTranscript((previous) => `${previous} ${text}`.trim())
        } else interim += `${text} `
      }
      setLive(interim.trim())
    }
    recognition.onerror = ({ error }) => {
      failed = true
      setState(['not-allowed', 'service-not-allowed'].includes(error) ? 'denied' : 'error')
    }
    recognition.onend = () => {
      active.current = null
      setLive('')
      if (captured) {
        callback.current(captured)
        if (!failed) flashSuccess()
      } else if (!failed) {
        setState('idle')
      }
    }
    try {
      recognition.start()
      active.current = recognition
    } catch {
      setState('error')
    }
  }

  return {
    state,
    transcript,
    live,
    elapsedSeconds,
    toggle,
    sample: (text) => {
      setTranscript(text)
      callback.current(text)
      flashSuccess()
    },
    setTranscriptText: (text) => {
      setTranscript(text)
      setLive('')
      flashSuccess()
    },
    clear: () => {
      setTranscript('')
      setLive('')
      if (state === 'success' || state === 'error' || state === 'denied') setState('idle')
    },
  }
}

export function formatTimer(totalSeconds = 0) {
  const mins = Math.floor(totalSeconds / 60)
  const secs = totalSeconds % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}
