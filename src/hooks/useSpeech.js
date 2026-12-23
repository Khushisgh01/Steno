import { useEffect, useRef, useState } from 'react'

export function useSpeech(onFinal, lang = 'en-US') {
  const [state, setState] = useState('idle')
  const [live, setLive] = useState('')
  const [transcript, setTranscript] = useState('')
  const active = useRef(null)
  const callback = useRef(onFinal)
  callback.current = onFinal

  useEffect(
    () => () => {
      if (active.current) {
        active.current.onend = active.current.onerror = active.current.onresult = null
        active.current.abort()
      }
    },
    [],
  )

  function toggle() {
    if (state === 'processing') return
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
    const recognition = new Speech()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = lang || 'en-US'
    let failed = false
    let captured = ''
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
      if (captured) callback.current(captured)
      if (!failed) setState('idle')
    }
    try {
      recognition.start()
      active.current = recognition
      setState('listening')
    } catch {
      setState('error')
    }
  }

  return {
    state,
    transcript,
    live,
    toggle,
    sample: (text) => {
      setTranscript(text)
      setState('idle')
      callback.current(text)
    },
    setTranscriptText: (text) => {
      setTranscript(text)
      setLive('')
      setState('idle')
    },
    clear: () => {
      setTranscript('')
      setLive('')
    },
  }
}
