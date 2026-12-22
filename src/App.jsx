import { useEffect, useRef, useState } from 'react'

const paths = {
  chart: <path d="M4 4v16h16M8 16v-4m4 4V8m4 8v-6"/>,
  lines: <path d="M4 6h16M4 12h12M4 18h8"/>,
  table: <path d="M4 5h16v14H4zM4 10h16M4 14h16m-8-9v14"/>,
  mic: <><rect x="9" y="2.5" width="6" height="13" rx="3"/><path d="M5 10.5v2a7 7 0 0 0 14 0v-2M12 19.5v3m-4 0h8"/></>,
  page: <><path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6"/></>,
  wave: <path d="M3 12h3l2-5 4 10 4-12 2 7h3"/>,
  spark: <path d="M12 2c0 6-4 10-10 10 6 0 10 4 10 10 0-6 4-10 10-10-6 0-10-4-10-10Z"/>,
  quote: <path d="M10 7c-3 1-4 3-4 6h4v4H5v-4m14-6c-3 1-4 3-4 6h4v4h-5v-4"/>,
  edit: <path d="M4 20l4-.7L20 7l-3-3L5 16zM14.5 6.5l3 3"/>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  diagonal: <path d="M6 18 18 6M8 6h10v10"/>,
  play: <path d="m9 5 11 7-11 7z"/>,
  stop: <rect x="6" y="6" width="12" height="12" rx="2"/>,
  download: <path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>,
  undo: <path d="m8 5-5 5 5 5m-5-5h11a5 5 0 0 1 5 5v3"/>,
  redo: <path d="m16 5 5 5-5 5m5-5H10a5 5 0 0 0-5 5v3"/>,
  menu: <path d="M4 7h16M4 12h16M4 17h16"/>,
  check: <path d="m5 12 5 5L20 7"/>,
}
function Icon({ name, size = 20 }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">{paths[name]}</svg>
}

const pill = 'inline-flex min-h-11 items-center justify-center gap-2.5 rounded-full border px-5 py-2 text-sm font-bold transition-[background-color,transform,box-shadow,border-color] duration-200 motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0 motion-safe:active:scale-[.97]'
const primary = `${pill} border-indigo-ink bg-indigo-ink text-white hover:bg-[#414394] hover:shadow-[0_6px_18px_#302d622e]`
const secondary = `${pill} border-rule bg-sheet/55 text-ink hover:bg-wash hover:shadow-[0_4px_12px_#302d6214]`
const frame = 'mx-auto w-full max-w-[1280px] px-5 sm:px-9 lg:px-12'
const kicker = 'text-sm font-bold tracking-[.15em] uppercase text-indigo-ink'
const demoText = "Let's make the first edition about slow mornings. Include a short letter, three recommendations, and one small thing to try this weekend."
const model = { title: 'The Sunday Edit', intro: 'A slower start to the week. A small collection of ideas worth making time for.', notes: 'Open with a short letter.\nShare three recommendations.\nEnd with one small thing to try this weekend.' }
const micLabels = { idle: 'MIC READY', listening: 'LISTENING…', processing: 'PROCESSING…', error: 'SPEECH UNAVAILABLE', denied: 'MIC ACCESS DENIED' }

function useSpeech(onFinal) {
  const [state, setState] = useState('idle')
  const [live, setLive] = useState('')
  const [transcript, setTranscript] = useState('')
  const active = useRef(null)
  const callback = useRef(onFinal)
  callback.current = onFinal
  useEffect(() => () => { if (active.current) { active.current.onend = active.current.onerror = active.current.onresult = null; active.current.abort() } }, [])
  function toggle() {
    if (state === 'processing') return
    if (active.current) { setState('processing'); active.current.stop(); return }
    const Speech = window.SpeechRecognition ?? window.webkitSpeechRecognition
    if (!Speech) { setState('error'); return }
    const recognition = new Speech()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = 'en-US'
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
    try { recognition.start(); active.current = recognition; setState('listening') } catch { setState('error') }
  }
  return { state, transcript, live, toggle, sample: (text) => { setTranscript(text); setState('idle'); callback.current(text) } }
}

function Reveal({ children, className = '', delay = 0 }) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)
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
      { threshold: 0.14, rootMargin: '0px 0px -32px 0px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return (
    <div
      ref={ref}
      className={`reveal ${visible ? 'is-visible' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  )
}

function Wordmark() {
  return <a href="#" className="group inline-flex min-h-11 items-center gap-2.5" aria-label="Steno home">
    <svg aria-hidden="true" width="34" height="34" viewBox="0 0 36 36" className="rounded-[10px] bg-indigo-ink text-sheet transition-transform duration-300 motion-safe:group-hover:-rotate-6 motion-safe:group-hover:scale-105"><path d="M9 21h4l3-8 4 12 3-8h4M25 9v5m-2.5-2.5h5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
    <span className="font-mark text-[32px] leading-none font-bold tracking-[-.08em]">steno<span className="text-indigo-ink">.</span></span>
  </a>
}

function Navbar() {
  const [menu, setMenu] = useState(false)
  const links = [['#how', 'How it works'], ['#playground', 'Playground'], ['#walkthrough', 'Feature demo'], ['#faq', 'FAQ']]
  return <header className={`${frame} sticky top-0 z-20 pt-2 sm:pt-4 motion-safe:animate-arrive`}>
    <nav aria-label="Main navigation" className="flex min-h-[62px] items-center justify-between gap-3 rounded-full border border-rule bg-sheet/95 px-3 shadow-[0_3px_16px_#322d180e] backdrop-blur-md transition-shadow duration-300 hover:shadow-[0_6px_24px_#322d181a] sm:px-5">
      <Wordmark />
      <div className="hidden items-center gap-5 md:flex lg:gap-8">{links.map(([href, label]) => <a key={href} href={href} className="inline-flex min-h-11 items-center text-sm transition-colors hover:text-indigo-ink hover:underline underline-offset-4">{label}</a>)}</div>
      <div className="flex items-center gap-1.5 sm:gap-3"><a className={`${primary} group !px-3 sm:!px-5`} href="#editor">Open editor <span className="transition-transform duration-200 motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"><Icon name="diagonal" size={16} /></span></a><button className="grid size-11 place-items-center rounded-full border border-rule transition-colors hover:bg-wash md:hidden" onClick={() => setMenu(!menu)} aria-label="Navigation menu" aria-expanded={menu} aria-controls="mobile-nav"><Icon name="menu" /></button></div>
    </nav>
    {menu && <div id="mobile-nav" className="absolute right-5 top-full mt-2 grid min-w-48 rounded-2xl border border-rule bg-sheet p-2 shadow-lg motion-safe:animate-slide-down md:hidden">{links.map(([href, label]) => <a key={href} href={href} onClick={() => setMenu(false)} className="flex min-h-11 items-center rounded-xl px-3 transition-colors hover:bg-wash">{label}</a>)}</div>}
  </header>
}

function Wave({ className = '', active = false }) {
  return <div aria-hidden="true" className={`flex h-9 items-center gap-1 ${className}`}>{[7, 11, 18, 10, 24, 32, 15, 24, 12, 19, 9, 15, 6].map((height, index) => <i key={index} className={`w-0.5 rounded-full bg-current ${active ? 'motion-safe:animate-signal' : ''}`} style={{ height, animationDelay: `${-((index * 137) % 820)}ms` }} />)}</div>
}

function MicButton({ state, onClick }) {
  const listening = state === 'listening'
  return <button type="button" disabled={state === 'processing'} aria-label={listening ? 'Stop dictation' : 'Start dictation'} aria-pressed={listening} onClick={onClick} className={`relative grid size-12 shrink-0 place-items-center rounded-full border text-white transition-colors ${listening ? 'border-[#803a48] bg-[#803a48]' : 'border-indigo-ink bg-indigo-ink hover:bg-[#414394]'}`}>
    {listening && <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-full border border-current motion-safe:animate-ripple"/>}
    <Icon name={listening ? 'stop' : 'mic'} size={23} />
  </button>
}

const glyphs = [
  ['quote', 'left-[7%] top-[65%]', -17, 'bg-indigo-ink text-sheet'],
  ['lines', 'left-[19%] top-[41%]', -12, 'bg-sheet text-ink'],
  ['wave', 'left-[33%] top-[25%]', -10, 'bg-apricot text-ink'],
  ['page', 'left-1/2 top-[19%]', 6, 'bg-indigo-ink text-sheet'],
  ['table', 'left-[67%] top-[25%]', 9, 'bg-sheet text-ink'],
  ['chart', 'left-[81%] top-[41%]', 13, 'bg-wash text-indigo-ink'],
  ['spark', 'left-[93%] top-[65%]', 16, 'bg-ink text-sheet'],
]

function MicArtwork({ state, onClick }) {
  const listening = state === 'listening'
  return <div className="relative mx-auto w-full max-w-[748px] pt-3">
    <div className="relative h-[202px] sm:h-[266px]">
      <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full text-indigo-ink/30" viewBox="0 0 748 266" preserveAspectRatio="none" fill="none">
        <path d="M24 196Q374-87 724 196M11 221Q374-65 737 221M374 3v243" stroke="currentColor" strokeDasharray="3 5"/>
        <path d="M15 214h19m-9-9v18m689-9h19m-10-9v18" stroke="currentColor"/>
      </svg>
      {glyphs.map(([name, pos, angle, color], index) => <span key={name} aria-hidden="true" className={`absolute -translate-1/2 motion-safe:animate-key-in ${pos}`} style={{ animationDelay: `${160 + Math.abs(3 - index) * 75}ms` }}><span className={`block ${index % 2 === 0 ? 'motion-safe:animate-float' : 'motion-safe:animate-float-slow'}`} style={{ animationDelay: `${index * 0.45}s` }}><span className={`grid size-9 place-items-center rounded-[9px] border border-ink/25 shadow-[0_4px_0_#29252822,0_7px_12px_#29252816] transition-transform duration-300 sm:size-[54px] sm:rounded-xl ${color}`} style={{ rotate: `${angle}deg` }}><Icon name={name} size={22}/></span></span></span>)}
      <div className="absolute left-1/2 top-[39%] -translate-x-1/2">
        <div className="relative motion-safe:animate-key-in" style={{ animationDelay: '230ms' }}>
          {listening ? <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[25px] border-2 border-[#803a48] motion-safe:animate-ripple"/> : <span aria-hidden="true" className="pointer-events-none absolute -inset-2 rounded-[30px] border border-indigo-ink/25 motion-safe:animate-pulse-soft"/>}
          <button type="button" disabled={state === 'processing'} aria-label={listening ? 'Stop dictation' : 'Start dictation'} aria-pressed={listening} onClick={onClick} className="relative grid size-[92px] place-items-center rounded-[22px] border border-[#8d83a3] bg-linear-to-br from-[#f0eaf7] to-[#c8bbd9] p-2 text-indigo-ink shadow-[0_7px_0_#817395,0_10px_0_#302d62,0_15px_25px_#302d6238] transition-[transform,box-shadow] duration-200 motion-safe:hover:-translate-y-1.5 motion-safe:hover:scale-[1.03] motion-safe:active:translate-y-[6px] motion-safe:active:scale-100 active:shadow-[0_3px_0_#302d62] sm:size-[122px] sm:rounded-[27px] sm:p-2.5">
            <span className="flex size-full flex-col items-center justify-center gap-1 rounded-[14px] border border-white/80 bg-linear-to-br from-sheet to-[#e4daeb] shadow-[inset_0_0_0_1px_#302d621a] sm:rounded-[19px]"><Icon name={listening ? 'stop' : 'mic'} size={31}/><span className="text-xs font-bold tracking-[.13em]">{listening ? 'STOP' : state === 'processing' ? 'WAIT' : 'DICTATE'}</span></span>
          </button>
        </div>
      </div>
    </div>
    <p role="status" className="flex min-h-6 items-center justify-center gap-2 text-center text-sm font-bold text-indigo-ink"><span className={`size-2 shrink-0 rounded-full ${listening ? 'bg-[#803a48] motion-safe:animate-pulse' : 'bg-indigo-ink'}`}/>{listening || state !== 'idle' ? micLabels[state] : 'Press to try dictation'}</p>
    {(state === 'denied' || state === 'error') && <p className="mx-auto mt-2 max-w-sm text-center text-sm text-muted">{state === 'denied' ? 'Allow microphone access in your browser, or try the sample.' : 'Live speech isn’t available right now. Try the sample below.'}</p>}
  </div>
}

function SectionTitle({ label, children, description }) {
  return <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-12"><p className={`${kicker} mb-4`}>{label}</p><h2 className="font-type text-[clamp(2rem,5vw,3.7rem)] leading-[1.08] tracking-[-.06em]">{children}</h2>{description && <p className="mx-auto mt-4 max-w-lg text-base leading-relaxed text-muted">{description}</p>}</div>
}

const steps = [['mic', 'Speak freely', 'Start with a thought, not a blank page.'], ['wave', 'See it typed', 'Watch your words appear as you speak.'], ['edit', 'Make it yours', 'Revise with your voice or your keyboard.'], ['download', 'Take it with you', 'Export a clean document when it’s ready.']]
const faq = [['Do I have to use a microphone?', 'No. You can type directly in the editor or use the sample to see how Steno works.'], ['Where do my drafts go?', 'This prototype keeps your draft in the current page session. Export anything you want to keep before reloading.'], ['Does live dictation work in every browser?', 'No. It uses your browser’s speech recognition, which may require permission and send audio to the browser provider. If it isn’t available, use the sample or keyboard.'], ['How do I export my document?', 'Choose JPEG to download an image, or choose PDF and select “Save as PDF” in your browser’s print dialog.']]

function CommandCard({ command, accept, reject }) {
  return <div className="rounded-2xl border border-[#b9b1ce] bg-wash p-4 text-ink shadow-[0_4px_14px_#302d6216] motion-safe:animate-pop-in"><p className={`${kicker} mb-2`}>Proposed edit</p><p className="break-words">{command}</p><div className="mt-3 flex flex-wrap gap-2"><button onClick={accept} className={primary}><Icon name="check" size={17}/> Accept</button><button onClick={reject} className={secondary}>Reject</button></div></div>
}

function Playground() {
  const original = 'Please be advised that our next gathering will take place this coming Friday afternoon.'
  const [copy, setCopy] = useState(original)
  const [pending, setPending] = useState('')
  const [notice, setNotice] = useState('')
  const playSpeech = useSpeech((text) => {
    if (/short|concise/i.test(text)) { setPending('Shorten the sentence'); setNotice('') }
    else setNotice('Try saying “Make it shorter.”')
  })
  return <section id="playground" className="scroll-mt-24 bg-wash py-16 text-ink sm:py-24">
    <div className={`${frame} grid gap-9 md:grid-cols-2 md:items-center lg:gap-24`}><Reveal><div><p className={kicker}>03 / Voice-edit playground</p><h2 className="mt-5 font-type text-4xl leading-tight tracking-[-.06em] sm:text-6xl">Change your mind.<br/><span className="text-indigo-ink">Out loud.</span></h2><p className="my-5 max-w-md leading-relaxed text-muted">Say “Make it shorter” or try the sample command. You decide whether the edit stays.</p><div className="flex flex-wrap items-center gap-3"><MicButton state={playSpeech.state} onClick={playSpeech.toggle}/><button onClick={() => { setPending('Shorten the sentence'); setNotice('') }} className={secondary}>“Make it shorter”</button></div><p key={notice || playSpeech.state} role="status" className="mt-3 text-sm text-indigo-ink motion-safe:animate-arrive">{playSpeech.state === 'denied' || playSpeech.state === 'error' ? 'Use the sample command if the microphone is unavailable.' : notice || micLabels[playSpeech.state]}</p></div></Reveal>
    <Reveal delay={120}><div className="rounded-3xl border border-rule bg-sheet p-5 text-ink shadow-[0_6px_0_#302d6220,0_15px_30px_#302d6218] transition-transform duration-300 motion-safe:hover:-translate-y-1 sm:p-8"><p className={kicker}>Your draft</p><p key={copy} className="my-5 font-type text-2xl leading-relaxed motion-safe:animate-pop-in">{copy}</p>{pending ? <CommandCard command={pending} accept={() => { setCopy('See you Friday afternoon.'); setPending(''); setNotice('Edit accepted.') }} reject={() => { setPending(''); setNotice('Edit rejected.') }}/> : <button onClick={() => { setCopy(original); setNotice('Draft reset.') }} className={secondary}>Reset draft</button>}</div></Reveal></div>
  </section>
}

function SpeechDemo({ speech, dictation, load }) {
  const [phase, setPhase] = useState('ready')
  const [count, setCount] = useState(0)
  const playing = phase === 'playing' && speech.state !== 'listening'
  useEffect(() => {
    if (!playing) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setPhase('done'); return }
    const words = demoText.split(' ').length
    const start = performance.now()
    let frameId = 0
    const tick = (now) => {
      const ratio = Math.min(1, (now - start) / 1650)
      setCount(Math.floor(ratio * words))
      if (ratio === 1) setPhase('done')
      else frameId = requestAnimationFrame(tick)
    }
    frameId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameId)
  }, [playing])
  const sampleVisible = phase === 'done' && speech.state !== 'listening'
  const output = dictation && !sampleVisible ? { title: 'Voice notes', intro: dictation } : model
  const spoken = playing ? demoText.split(' ').slice(0, count).join(' ') : speech.live || (sampleVisible ? demoText : dictation || demoText)
  return <section id="demo" className="scroll-mt-20 bg-desk py-13 text-sheet sm:py-[72px]">
    <div className={frame}>
      <Reveal><div className="mb-8 flex flex-wrap items-end justify-between gap-5 border-b border-[#5e566c] pb-5"><div><p className={`${kicker} !text-[#dbcaef]`}>01 / The live desk</p><h2 className="mt-3 font-type text-3xl tracking-[-.055em] sm:text-5xl">From spoken to written.</h2></div><button disabled={playing || speech.state === 'listening' || speech.state === 'processing'} className={`${pill} border-[#8a7a9b] text-sheet hover:bg-[#3d374b] disabled:cursor-not-allowed`} onClick={() => { setCount(0); setPhase('playing') }}><Icon name="play" size={16}/>{phase === 'done' ? 'Replay sample' : 'Play sample'}</button></div></Reveal>
      <div className="grid gap-3 md:grid-cols-[1fr_auto_1fr] md:items-stretch md:gap-4">
        <Reveal delay={80} className="flex min-w-0"><div className="w-full min-w-0 rounded-2xl border border-[#655b75] bg-[#34303f] p-5 transition-colors duration-300 hover:border-[#8a7a9b] sm:p-7"><p className="flex items-center gap-2 text-sm font-bold tracking-[.13em] text-[#e1d4ef] uppercase"><Icon name="wave"/> Speech input</p><Wave active={playing || speech.state === 'listening'} className="my-3 text-[#e1c9f2]"/><blockquote className="min-h-[5rem] break-words leading-relaxed text-sheet">{spoken ? <>“{spoken}{(playing || speech.state === 'listening') && <span aria-hidden="true" className="ml-0.5 inline-block h-[1em] w-[2px] align-middle bg-[#e1c9f2] motion-safe:animate-cursor-blink"/>}”</> : 'Waiting for sample…'}</blockquote><div aria-hidden="true" className="mt-4 h-0.5 bg-[#615572]">{playing && <div className="h-full origin-left bg-[#ddbfed] motion-safe:animate-progress"/>}</div></div></Reveal>
        <div className="grid place-items-center"><span className={`grid size-10 place-items-center rounded-full border border-[#8a7a9b] bg-desk text-[#e1d4ef] transition-transform duration-300 ${playing ? 'border-[#ddbfed] text-[#ddbfed] motion-safe:animate-nudge-x' : ''}`}><span className="rotate-90 md:rotate-0"><Icon name="arrow"/></span></span></div>
        <Reveal delay={160} className="flex min-w-0"><div className="w-full min-w-0 rounded-2xl border border-rule bg-sheet p-5 text-ink shadow-[0_8px_0_#100c1e50] transition-transform duration-300 motion-safe:hover:-translate-y-0.5 sm:p-7"><p className={`${kicker} flex items-center gap-2`}><Icon name="page"/> Document output</p>{playing ? <p className="my-6 min-h-[6rem] border-y border-dashed border-rule py-4 text-muted motion-safe:animate-pulse">Turning the sample into a draft…</p> : <div key={`${phase}-${output.title}`} className="motion-safe:animate-pop-in"><h3 className="mt-5 break-words font-type text-3xl">{output.title}</h3><p className="mt-2 break-words text-muted">{output.intro}</p><a href="#editor" onClick={output === model ? load : undefined} className="mt-4 inline-flex min-h-11 items-center gap-2 font-bold text-indigo-ink hover:underline">{output === model ? 'Edit this sample' : 'Open in editor'} <Icon name="diagonal" size={16}/></a></div>}</div></Reveal>
      </div>
      <p role="status" className="mt-4 min-h-5 text-sm text-[#e1d4ef]">{playing ? 'Playing sample dictation.' : sampleVisible ? 'Sample ready to open in the editor.' : 'Try the sample, or use the dictation key above.'}</p>
    </div>
  </section>
}

function Process() {
  const [step, setStep] = useState(0)
  const [icon, title, description] = steps[step]
  const detail = ['Say your idea in your own words. There’s no script to memorize.', 'Follow the transcript as it comes in. Stop dictating to add the text to your draft.', 'Try a voice command, inspect the proposed change, then accept or reject it.', 'Save the page as a PDF through the print dialog or download a JPEG.']
  return <section id="how" className="scroll-mt-24 border-y border-rule bg-sheet/55 py-16 sm:py-20"><div className={frame}>
    <Reveal><SectionTitle label="02 / The process">Four steps to a first draft.</SectionTitle></Reveal>
    <div className="mx-auto grid max-w-[860px] items-center gap-7 sm:grid-cols-2 sm:gap-14">
      <Reveal delay={80}><div className="relative mx-auto aspect-square w-full max-w-[310px]">
        <div aria-hidden="true" className="absolute inset-[16%] rounded-full border border-dashed border-indigo-ink/60 motion-safe:animate-orbit-spin"/><div aria-hidden="true" className="absolute inset-[22%] rounded-full border border-rule"/>
        <div className="absolute top-1/2 left-1/2 grid size-20 -translate-1/2 place-items-center rounded-[20px] border border-rule bg-wash text-indigo-ink shadow-[0_5px_0_#302d6220] transition-transform duration-300"><span key={step} className="motion-safe:animate-key-in"><Icon name={icon} size={34}/></span></div>
        {steps.map(([name, label], index) => <button key={label} aria-label={`Step ${index + 1}: ${label}`} aria-pressed={step === index} onClick={() => setStep(index)} className={`absolute grid size-14 -translate-1/2 place-items-center rounded-2xl border transition-[background-color,border-color,transform,box-shadow] duration-200 motion-safe:hover:scale-110 ${['top-[16%] left-1/2', 'top-1/2 left-[84%]', 'top-[84%] left-1/2', 'top-1/2 left-[16%]'][index]} ${index === step ? 'scale-110 border-indigo-ink bg-indigo-ink text-sheet shadow-[0_6px_14px_#302d6233]' : 'border-rule bg-sheet text-indigo-ink hover:bg-apricot'}`}><Icon name={name} size={23}/></button>)}
      </div></Reveal>
      <Reveal delay={160}><div className="min-w-0 rounded-2xl border border-rule bg-sheet p-6 shadow-[0_4px_16px_#302d620d] transition-shadow duration-300 hover:shadow-[0_8px_24px_#302d6218] sm:min-h-[238px] sm:p-8"><div key={step} className="motion-safe:animate-arrive"><p className={kicker}>Step 0{step + 1} of 04</p><h3 className="mt-3 font-type text-3xl">{title}</h3><p className="mt-2 font-bold">{description}</p><p className="mt-2 leading-relaxed text-muted">{detail[step]}</p></div><button onClick={() => setStep((step + 1) % steps.length)} className="group mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-indigo-ink hover:underline">{step === 3 ? 'Back to step one' : 'Next step'} <span className="transition-transform duration-200 motion-safe:group-hover:translate-x-1"><Icon name="arrow" size={16}/></span></button></div></Reveal>
    </div>
  </div></section>
}

const featureScenes = [
  { icon: 'page', label: 'Structured documents', title: 'From a thought to a page', cue: '“Title this Studio Notes. List the next two tasks and add a deadline table.”', blocks: [['Heading', 'Studio Notes'], ['Checklist', 'Send proofs · Confirm print date'], ['Table', 'Print deadline  |  Friday']] },
  { icon: 'chart', label: 'Charts and tables', title: 'Turn numbers into a chart', cue: '“Make a bar chart: January 18, February 26, March 34.”', blocks: [['Chart preview', [['Jan', 18], ['Feb', 26], ['Mar', 34]]], ['Confirmation', 'Review the preview before inserting it.']] },
  { icon: 'edit', label: 'Whole-document edits', title: 'Move a block with your voice', cue: '“Move the summary to the top.”', blocks: [['Proposed move', 'Move Summary above Notes'], ['New order', 'Summary → Notes → Action items'], ['History', 'One step back with Undo']] },
  { icon: 'mic', label: 'Meeting mode', title: 'Leave with clear next steps', cue: 'Start only after everyone has agreed to be recorded.', blocks: [['Consent', 'Everyone confirmed before recording'], ['Decision', 'Ship the smaller first edition'], ['Action item', 'Maya sends print proofs by Friday']] },
  { icon: 'spark', label: 'Document summary', title: 'Find the important bits', cue: 'Summarize the full draft, including long documents section by section.', blocks: [['Source', 'Outline · Discussion · Next steps'], ['Summary', 'The team chose a smaller first edition and set a Friday deadline for proofs.']] },
  { icon: 'download', label: 'Export', title: 'Take your page with you', cue: 'Keep the paper theme and chart with the exported document.', blocks: [['PDF', 'Save from the browser’s print dialog'], ['JPEG', 'Download a copy as an image']], live: true },
  { icon: 'table', label: 'Saved documents', title: 'Pick up where you left off', cue: 'Sign in and search your drafts from another device.', blocks: [['Search', 'Studio'], ['Result', 'Studio Notes · Last edited Friday'], ['Availability', 'Accounts and cross-device saving are not connected in this prototype.']] },
]

function FeatureWalkthrough() {
  const [index, setIndex] = useState(0)
  const [replay, setReplay] = useState(0)
  const scene = featureScenes[index]
  return <section id="walkthrough" className={`${frame} scroll-mt-24 py-16 sm:py-20`}>
    <Reveal><SectionTitle label="04 / Feature walkthrough" description="Choose a scene and replay the sequence. Planned features are shown with sample data.">See an idea take shape.</SectionTitle></Reveal>
    <Reveal delay={100}><div className="grid items-start gap-4 lg:grid-cols-[270px_minmax(0,1fr)]">
      <ol aria-label="Walkthrough scenes" className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-1">
        {featureScenes.map(({ icon, label }, step) => <li key={label}><button type="button" aria-pressed={step === index} aria-controls="feature-scene" onClick={() => { setIndex(step); setReplay((value) => value + 1) }} className={`flex min-h-12 w-full items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-sm font-bold transition-[background-color,border-color,transform,box-shadow] duration-200 sm:px-3 ${step === index ? 'border-indigo-ink bg-indigo-ink text-sheet shadow-[0_4px_12px_#302d6229] motion-safe:lg:translate-x-1' : 'border-rule bg-sheet hover:bg-wash motion-safe:lg:hover:translate-x-0.5'}`}><Icon name={icon} size={17}/><span>{label}</span></button></li>)}
      </ol>
      <article id="feature-scene" className="min-w-0 rounded-2xl border border-[#534b65] bg-desk p-4 text-sheet shadow-[0_8px_0_#302d6218] sm:p-7">
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[#61586f] pb-3">
          <p role="status" className="text-sm font-bold tracking-[.1em] text-[#e1d4ef] uppercase">Scene 0{index + 1} / 07 <span className="ml-2 rounded-full bg-wash px-2 py-0.5 text-xs text-indigo-ink">{scene.live ? 'Available' : 'Concept preview'}</span></p>
          <button type="button" className={`${pill} border-[#8a7a9b] hover:bg-[#3d374b]`} onClick={() => setReplay((value) => value + 1)}><Icon name="redo" size={16}/> Replay scene</button>
        </header>
        <div key={`${index}-${replay}`} className="mt-5 grid gap-4 md:grid-cols-[.9fr_1.1fr]">
          <div className="min-w-0 rounded-xl border border-[#655b75] bg-[#34303f] p-4 motion-safe:animate-arrive sm:p-5"><span className="inline-flex items-center gap-2 text-sm font-bold uppercase text-[#e1d4ef]"><Icon name={scene.icon} size={17}/> The input</span><h3 className="mt-4 font-type text-2xl">{scene.title}</h3><p className="mt-3 leading-relaxed">{scene.cue}</p></div>
          <div className="min-w-0 space-y-2 rounded-xl border border-rule bg-sheet p-4 text-ink sm:p-5"><p className={`${kicker} mb-3`}>On the page</p>{scene.blocks.map(([label, value], step) => <div key={label} className="rounded-lg border border-rule bg-paper px-3 py-2 motion-safe:animate-arrive" style={{ animationDelay: `${150 + step * 170}ms` }}><p className="text-sm font-bold text-indigo-ink">{label}</p>{Array.isArray(value) ? <ul className="mt-2 space-y-2">{value.map(([month, amount], bar) => <li key={month} className="grid grid-cols-[34px_1fr_23px] items-center gap-2 text-sm"><span>{month}</span><span aria-hidden="true" className="h-2 rounded-full bg-wash"><span className="block h-full origin-left rounded-full bg-indigo-ink motion-safe:animate-[progress_.55s_ease-out_both]" style={{ width: `${amount / 34 * 100}%`, animationDelay: `${270 + bar * 100}ms` }}/></span><span>{amount}</span></li>)}</ul> : <p className="mt-1 break-words text-sm leading-relaxed text-muted">{value}</p>}</div>)}</div>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">{scene.live ? <a href="#editor" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[#e1d4ef] underline">Try export in the editor <Icon name="diagonal" size={15}/></a> : <span className="text-sm text-[#e1d4ef]">Illustrated with sample data.</span>}<button type="button" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-sheet hover:underline" onClick={() => setIndex((value) => (value + 1) % featureScenes.length)}>{index === featureScenes.length - 1 ? 'Back to scene one' : 'Next scene'} <Icon name="arrow" size={16}/></button></div>
      </article>
    </div></Reveal>
  </section>
}

function Landing({ onDictate }) {
  const [dictation, setDictation] = useState('')
  const speech = useSpeech((text) => { setDictation(text); onDictate(text) })
  const load = useRef(() => { setDictation(''); onDictate(demoText) }).current
  return <>
    <Navbar />
    <main>
      <section aria-labelledby="hero-heading" className="relative isolate overflow-hidden border-b border-rule bg-[radial-gradient(ellipse_at_50%_100%,#ddd1ed_0%,transparent_60%)] text-center">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 opacity-[.27] [background-image:radial-gradient(#66547455_0.7px,transparent_0.7px)] [background-size:5px_5px] [mask-image:linear-gradient(transparent,black)]"/>
        <div className={`${frame} relative pt-9 pb-6 sm:pt-12 sm:pb-7`}>
          <p className={`${kicker} inline-flex items-center gap-2 motion-safe:animate-arrive`}><Icon name="spark" size={15}/> The voice-first writing desk</p>
          <div className="relative mx-auto mt-4 w-fit max-w-full px-4 sm:px-9">
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[11%] bottom-[10%] border border-dashed border-indigo-ink/30"><span className="absolute -top-3 -left-1 text-indigo-ink">+</span><span className="absolute -right-1 -bottom-3 text-indigo-ink">+</span></div>
            <h1 id="hero-heading" className="relative font-mark text-[clamp(5.3rem,15.2vw,13rem)] leading-[.88] font-semibold tracking-[-.085em] text-indigo-ink motion-safe:animate-arrive" style={{ animationDelay: '55ms' }}>Steno<span className="text-[#8872a1]">.</span></h1>
            <span aria-hidden="true" className="absolute top-[22%] -right-13 hidden -rotate-9 rounded-lg border border-rule bg-apricot p-2.5 text-ink shadow-[0_3px_0_#302d6230] motion-safe:animate-float-slow sm:block"><Icon name="wave" size={25}/></span>
          </div>
          <div className="mt-5 motion-safe:animate-arrive" style={{ animationDelay: '125ms' }}>
            <p className="mx-auto w-fit border-y border-rule bg-sheet/55 px-2 py-2 font-type text-[clamp(1.42rem,4.65vw,3.7rem)] leading-[1.12] tracking-[-.065em] sm:px-6">Good thoughts. <em className="font-normal text-indigo-ink">On paper.</em></p>
            <p className="mx-auto mt-4 max-w-[470px] text-base leading-relaxed text-muted">Speak naturally. Steno turns scattered thoughts into documents you can make your own.</p>
            <div className="mt-5 flex flex-wrap justify-center gap-2.5"><a className={primary} href="#editor">Start writing <Icon name="arrow" size={17}/></a><a className={secondary} href="#demo"><Icon name="play" size={16}/> See the demo</a></div>
          </div>
          <MicArtwork state={speech.state} onClick={speech.toggle}/>
          <div aria-hidden="true" className="mt-5 flex items-center justify-between border-t border-indigo-ink/20 px-0.5 pt-3 text-left text-xs font-bold tracking-[.1em] text-muted"><span>FIG. 01 / DICTATION KEY</span><span>VOICE IN. WORDS OUT.</span></div>
        </div>
      </section>
      <SpeechDemo key={dictation} speech={speech} dictation={dictation} load={load}/>
      <Process/>
      <Playground />
      <FeatureWalkthrough />
      <section id="faq" className="scroll-mt-24 border-t border-rule bg-sheet/50 py-16"><div className={frame}><Reveal><SectionTitle label="05 / FAQ">Good to know.</SectionTitle></Reveal><Reveal delay={90}><div className="mx-auto max-w-2xl divide-y divide-rule border-y border-rule">{faq.map(([q, a]) => <details key={q} className="group"><summary className="flex min-h-14 list-none items-center justify-between gap-4 px-2 py-3 font-bold transition-colors hover:text-indigo-ink">{q}<span aria-hidden="true" className="text-xl text-indigo-ink transition-transform duration-200 group-open:rotate-45">+</span></summary><p className="px-2 pb-5 leading-relaxed text-muted motion-safe:group-open:animate-arrive">{a}</p></details>)}</div></Reveal></div></section>
      <section className={`${frame} py-12 sm:py-16`}><Reveal><div className="rounded-3xl border border-indigo-ink bg-indigo-ink px-5 py-10 text-center text-sheet shadow-[0_12px_32px_#302d6229] transition-transform duration-300 motion-safe:hover:-translate-y-1 sm:py-14"><p className="text-sm font-bold tracking-[.15em] text-[#e1d4ef] uppercase">A blank page, without the silence</p><h2 className="mt-4 font-type text-3xl tracking-[-.05em] sm:text-5xl">What’s on your mind?</h2><a href="#editor" className={`${pill} group mt-5 border-sheet bg-sheet text-indigo-ink hover:bg-wash`}>Open the writing desk <span className="transition-transform duration-200 motion-safe:group-hover:translate-x-1"><Icon name="arrow" size={17}/></span></a></div></Reveal></section>
    </main>
    <footer className="border-t border-rule"><div className={`${frame} flex flex-wrap items-center justify-between gap-3 py-5`}><Wordmark/><p className="text-sm text-muted">For thoughts worth keeping.</p><a className={secondary} href="#editor">Open editor <Icon name="diagonal" size={16}/></a></div></footer>
  </>
}

const rows = [['01', 'Opening letter', 'Drafted'], ['02', 'Recommendations', 'In progress'], ['03', 'Weekend prompt', 'Planned']]
const bars = [['Letter', 100], ['Picks', 62], ['Prompt', 28]]
const themes = {
  Cream: 'bg-sheet',
  'Ruled notebook': 'bg-[#fffaf0] bg-[repeating-linear-gradient(transparent_0px,transparent_27px,#d7d5e5_27px,#d7d5e5_28px)]',
  Typewriter: 'bg-[#f2ecde] font-ui tracking-[.03em]',
}
function exportJpeg(paper, theme) {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const width = 1000
  function wrap(value, font) {
    ctx.font = font
    return value.split('\n').flatMap((part) => {
      const lines = []
      let line = ''
      for (const char of part) {
        if (ctx.measureText(line + char).width > 840 && line) { lines.push(line.trimEnd()); line = '' }
        line += char
      }
      lines.push(line.trimEnd())
      return lines
    })
  }
  const title = wrap(paper.title, 'bold 54px monospace')
  const intro = wrap(paper.intro, '24px monospace')
  const notes = wrap(paper.notes, '24px monospace')
  canvas.width = width
  canvas.height = 755 + title.length * 68 + (intro.length + notes.length) * 36
  ctx.fillStyle = theme === 'Typewriter' ? '#f2ecde' : '#fffcf3'
  ctx.fillRect(0, 0, width, canvas.height)
  if (theme === 'Ruled notebook') { ctx.fillStyle = '#ded9e8'; for (let y = 28; y < canvas.height; y += 28) ctx.fillRect(0, y, width, 1) }
  let top = 86
  function print(lines, font, step, color = '#22211f') {
    ctx.font = font
    ctx.fillStyle = color
    for (const line of lines) { ctx.fillText(line, 80, top, 840); top += step }
  }
  print(['STENO / WORKING DRAFT'], 'bold 20px monospace', 62, '#2b2d6e')
  print(title, 'bold 54px monospace', 68)
  print(intro, '24px monospace', 36)
  top += 45
  print(['Editorial outline'], 'bold 32px monospace', 52)
  print(notes, '24px monospace', 36)
  top += 40
  print(['Issue checklist'], 'bold 32px monospace', 49)
  print(rows.map((row) => `${row[0]}   ${row[1].padEnd(21)} ${row[2]}`), '24px monospace', 44)
  top += 45
  print(['Draft progress'], 'bold 32px monospace', 56)
  for (const [name, value] of bars) {
    ctx.font = '22px monospace'; ctx.fillStyle = '#22211f'; ctx.fillText(name, 80, top)
    ctx.fillStyle = '#2b2d6e'; ctx.fillRect(205, top - 18, value * 5, 18)
    ctx.fillText(`${value}%`, 225 + value * 5, top); top += 44
  }
  const link = document.createElement('a')
  link.download = `${paper.title.trim().replace(/[^\w-]+/g, '-').toLowerCase() || 'steno-draft'}.jpg`
  link.href = canvas.toDataURL('image/jpeg', 0.92)
  link.click()
}

function Editor({ history, commit, move }) {
  const paper = history.stack[history.index]
  const [theme, setTheme] = useState('Cream')
  const [exportOpen, setExportOpen] = useState(false)
  const exportButton = useRef(null)
  const [proposal, setProposal] = useState(null)
  const [notice, setNotice] = useState('')
  const speech = useSpeech((text) => {
    const match = text.match(/^(?:change|set|rename) (?:the )?title to (.+)$/i)
    if (match) { setProposal(match[1].replace(/[.!?]$/, '')); setNotice('') }
    else commit((prev) => ({ ...prev, notes: prev.notes ? `${prev.notes}\n${text}` : text }))
  })
  const wordCount = `${paper.title} ${paper.intro} ${paper.notes}`.trim().split(/\s+/).filter(Boolean).length
  const edit = (field, value) => commit((prev) => ({ ...prev, [field]: value }))
  return <div className="min-h-screen bg-[radial-gradient(ellipse_at_50%_0%,#e5def0,transparent_60%)] print:bg-none">
    <header data-no-print className="border-b border-rule bg-sheet"><div className={`${frame} flex flex-wrap items-center justify-between gap-x-5 gap-y-2 py-3`}><Wordmark/><span className="hidden items-center gap-2 text-sm font-bold tracking-[.12em] text-indigo-ink sm:inline-flex"><Icon name="spark" size={16}/> WRITING DESK / WORKING DRAFT</span><a className={secondary} href="#">Back to home <Icon name="diagonal" size={15}/></a></div></header>
    <main className={`${frame} py-5 sm:py-8`}>
      <div data-no-print className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rule bg-sheet p-3 motion-safe:animate-arrive">
        <div className="flex flex-wrap items-center gap-2"><button className={`${secondary} !px-3 disabled:cursor-not-allowed disabled:text-muted`} aria-label="Undo edit" disabled={history.index === 0} onClick={() => move(-1)}><Icon name="undo"/></button><button className={`${secondary} !px-3 disabled:cursor-not-allowed disabled:text-muted`} aria-label="Redo edit" disabled={history.index === history.stack.length - 1} onClick={() => move(1)}><Icon name="redo"/></button><label className="sr-only" htmlFor="paper-theme">Paper theme</label><select className="min-h-11 rounded-full border border-rule bg-paper px-3 text-sm" id="paper-theme" value={theme} onChange={(e) => setTheme(e.target.value)}>{Object.keys(themes).map((name) => <option key={name}>{name}</option>)}</select></div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 lg:hidden"><MicButton state={speech.state} onClick={speech.toggle}/><a href="#live-transcript" onClick={(event) => { event.preventDefault(); document.getElementById('live-transcript')?.focus() }} className="inline-flex min-h-11 items-center text-sm font-bold text-indigo-ink underline">Transcript</a></div>
          <div className="relative" onKeyDown={(event) => { if (event.key === 'Escape' && exportOpen) { setExportOpen(false); exportButton.current?.focus() } }}>
          <button ref={exportButton} className={primary} onClick={() => setExportOpen(!exportOpen)} aria-expanded={exportOpen} aria-controls="export-options"><Icon name="download" size={17}/> Export</button>
          {exportOpen && <div id="export-options" className="absolute right-0 z-10 mt-2 grid w-44 rounded-xl border border-rule bg-sheet p-1 shadow-lg motion-safe:animate-slide-down"><button className="min-h-11 rounded-lg px-3 text-left transition-colors hover:bg-wash" onClick={() => { setExportOpen(false); exportButton.current?.focus(); window.print() }}>PDF (print)</button><button className="min-h-11 rounded-lg px-3 text-left transition-colors hover:bg-wash" onClick={() => { exportJpeg(paper, theme); setExportOpen(false); exportButton.current?.focus() }}>JPEG image</button></div>}
          </div>
        </div>
      </div>
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        <article data-manuscript className={`min-w-0 rounded-2xl border border-rule p-5 shadow-[0_5px_0_#302d621a,0_12px_28px_#302d6218] transition-colors duration-300 motion-safe:animate-arrive sm:p-10 lg:p-12 ${themes[theme]}`} style={{ animationDelay: '70ms' }}>
          <p className={`${kicker} border-b border-rule pb-3`}>Steno / Working draft</p>
          <label htmlFor="draft-title" className="sr-only print:hidden">Document title</label>
          <textarea rows={2} id="draft-title" value={paper.title} onChange={(e) => edit('title', e.target.value)} className={`mt-6 block w-full resize-y rounded-sm text-[clamp(2rem,5vw,3.6rem)] leading-tight tracking-[-.05em] [field-sizing:content] print:hidden ${theme === 'Typewriter' ? 'font-ui font-bold' : 'font-type'}`}/>
          <h1 className="mt-6 hidden break-words font-type text-4xl print:block">{paper.title}</h1>
          <label htmlFor="draft-intro" className="sr-only print:hidden">Document introduction</label>
          <textarea id="draft-intro" value={paper.intro} onChange={(e) => edit('intro', e.target.value)} className="mt-2 block min-h-16 w-full resize-y leading-7 text-muted [field-sizing:content] print:hidden"/>
          <p className="mt-2 hidden break-words whitespace-pre-wrap print:block">{paper.intro}</p>
          <h2 className="mt-7 font-type text-2xl">Editorial outline</h2>
          <label htmlFor="draft-notes" className="sr-only print:hidden">Editorial outline text</label>
          <textarea id="draft-notes" value={paper.notes} onChange={(e) => edit('notes', e.target.value)} className="mt-2 block min-h-26 w-full resize-y leading-7 [field-sizing:content] print:hidden"/>
          <p className="mt-2 hidden break-words whitespace-pre-wrap print:block">{paper.notes}</p>
          <h2 className="mt-7 font-type text-2xl">Issue checklist</h2>
          <table className="mt-3 w-full table-fixed border-collapse text-left text-sm"><thead className="bg-wash"><tr><th scope="col" className="w-[15%] p-2">No.</th><th scope="col" className="w-[52%] p-2">Section</th><th scope="col" className="p-2">Status</th></tr></thead><tbody>{rows.map(([num, name, status]) => <tr key={num} className="border-b border-rule"><td className="p-2">{num}</td><th scope="row" className="break-words p-2 font-normal">{name}</th><td className="break-words p-2">{status}</td></tr>)}</tbody></table>
          <h2 className="mt-8 font-type text-2xl">Draft progress</h2>
          <ul className="mt-4 space-y-3">{bars.map(([name, value], i) => <li key={name} className="grid grid-cols-[65px_minmax(0,1fr)_40px] items-center gap-2 text-sm"><span>{name}</span><span className="h-2.5 overflow-hidden rounded-full bg-wash"><span className="block h-full origin-left rounded-full bg-indigo-ink motion-safe:animate-bar-grow" style={{ width: `${value}%`, animationDelay: `${180 + i * 110}ms` }}/></span><span className="text-right">{value}%</span></li>)}</ul>
        </article>
        <aside data-no-print className="grid gap-4 motion-safe:animate-arrive" style={{ animationDelay: '130ms' }} aria-label="Writing tools">
          <section id="live-transcript" tabIndex={-1} aria-label="Live transcript" className="rounded-2xl border border-rule bg-ink p-5 text-sheet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-ink"><p className={`${kicker} !text-[#ccc7ff]`}>Live transcript</p><div className="mt-4 flex items-center gap-3"><MicButton state={speech.state} onClick={speech.toggle}/><span role="status" className="text-sm font-bold">{micLabels[speech.state]}</span></div><p aria-live="polite" className="my-4 break-words text-sm leading-relaxed text-[#e0d9cb]">{speech.live || speech.transcript || 'New dictation appears here and joins your outline when you stop. Try “Change the title to Sunday Notes” to preview an edit.'}</p>{['error', 'denied'].includes(speech.state) && <p className="mb-4 text-sm text-[#e0d9cb]">{speech.state === 'denied' ? 'Check microphone permission in your browser.' : 'Live recognition isn’t available right now.'} You can still type or try the sample.</p>}<button disabled={speech.state === 'listening' || speech.state === 'processing'} className={`${pill} border-[#aaa395] text-sheet hover:bg-[#47443d] disabled:cursor-not-allowed`} onClick={() => speech.sample('Change the title to Sunday Notes')}><Icon name="play" size={15}/> Sample command</button></section>
          {proposal && <CommandCard command={`Rename the document to “${proposal}”.`} accept={() => { edit('title', proposal); setProposal(null); setNotice('Title updated.') }} reject={() => { setProposal(null); setNotice('Edit rejected.') }}/>}
          {notice && <p role="status" className="text-sm text-indigo-ink">{notice}</p>}
          <section className="rounded-2xl border border-rule bg-sheet p-5"><p className={`${kicker} flex items-center gap-2`}><Icon name="spark" size={17}/> Draft summary</p><p className="mt-4 break-words text-sm leading-relaxed text-muted">{paper.intro.trim() || 'Add an introduction to give this draft a short summary.'}</p><p className="mt-4 border-t border-rule pt-3 text-sm font-bold">{wordCount} draft words · 3 checklist items</p><p className="mt-2 text-sm text-muted">Session only. Export to keep a copy.</p></section>
        </aside>
      </div>
    </main>
  </div>
}

export default function App() {
  const [route, setRoute] = useState(window.location.hash)
  const [history, setHistory] = useState({ stack: [model], index: 0 })
  function commit(updater) {
    setHistory(({ stack, index }) => ({ stack: [...stack.slice(0, index + 1), updater(stack[index])], index: index + 1 }))
  }
  useEffect(() => {
    function onHashChange() { setRoute(window.location.hash) }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])
  useEffect(() => {
    if (!route || route === '#' || route === '#editor') window.scrollTo(0, 0)
    else document.getElementById(route.slice(1))?.scrollIntoView()
  }, [route])
  return route === '#editor'
    ? <Editor history={history} commit={commit} move={(delta) => setHistory((prev) => ({ ...prev, index: Math.min(prev.stack.length - 1, Math.max(0, prev.index + delta)) }))}/>
    : <Landing onDictate={(text) => commit((prev) => text === demoText ? model : { ...prev, title: 'Voice notes', intro: text })}/>
}
