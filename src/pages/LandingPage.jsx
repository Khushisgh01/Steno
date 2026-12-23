import { useEffect, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useDrafts } from '@/context/DraftContext'
import { Link, useRouter } from '@/context/RouterContext'
import { useSpeech } from '@/hooks/useSpeech'
import { Navbar } from '@/components/Navbar'
import {
  Flowchart,
  Icon,
  Reveal,
  SectionTitle,
  Wave,
  Wordmark,
  frame,
  kicker,
  pill,
  primary,
  secondary,
} from '@/components/ui'
import {
  buildDocFromSpeech,
  countWords,
  defaultColumns,
  demoDoc,
  demoText,
  micLabels,
  summaryDoc,
  summaryEditorDoc,
} from '@/lib/docUtils'

const glyphs = [
  ['quote', 'left-[7%] top-[65%]', -17, 'bg-indigo-ink text-sheet'],
  ['lines', 'left-[19%] top-[41%]', -12, 'bg-sheet text-ink'],
  ['wave', 'left-[33%] top-[25%]', -10, 'bg-apricot text-ink'],
  ['page', 'left-1/2 top-[19%]', 6, 'bg-indigo-ink text-sheet'],
  ['table', 'left-[67%] top-[25%]', 9, 'bg-sheet text-ink'],
  ['flow', 'left-[81%] top-[41%]', 13, 'bg-wash text-indigo-ink'],
  ['spark', 'left-[93%] top-[65%]', 16, 'bg-ink text-sheet'],
]

function MicArtwork({ state, onClick }) {
  const listening = state === 'listening'
  return (
    <div className="relative mx-auto w-full max-w-[748px] pt-3">
      <div className="relative h-[202px] sm:h-[266px]">
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full text-indigo-ink/30"
          viewBox="0 0 748 266"
          preserveAspectRatio="none"
          fill="none"
        >
          <path d="M24 196Q374-87 724 196M11 221Q374-65 737 221M374 3v243" stroke="currentColor" strokeDasharray="3 5" />
          <path d="M15 214h19m-9-9v18m689-9h19m-10-9v18" stroke="currentColor" />
        </svg>
        {glyphs.map(([name, pos, angle, color], index) => (
          <span
            key={name}
            aria-hidden="true"
            className={`absolute -translate-1/2 motion-safe:animate-drop-bounce ${pos}`}
            style={{ animationDelay: `${140 + Math.abs(3 - index) * 90}ms` }}
          >
            <span
              className={`block ${index % 2 === 0 ? 'motion-safe:animate-float' : 'motion-safe:animate-float-slow'}`}
              style={{ animationDelay: `${index * 0.45}s` }}
            >
              <span
                className={`grid size-9 place-items-center rounded-[9px] border border-ink/25 shadow-[0_4px_0_#29252822,0_7px_12px_#29252816] transition-transform duration-300 motion-safe:hover:scale-115 motion-safe:hover:rotate-0 sm:size-[54px] sm:rounded-xl ${color}`}
                style={{ rotate: `${angle}deg` }}
              >
                <Icon name={name} size={22} />
              </span>
            </span>
          </span>
        ))}
        <div className="absolute left-1/2 top-[39%] -translate-x-1/2">
          <div className="relative motion-safe:animate-pop-spring" style={{ animationDelay: '210ms' }}>
            {listening ? (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[25px] border-2 border-[#803a48] motion-safe:animate-ripple"
              />
            ) : (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -inset-2 rounded-[30px] border border-indigo-ink/25 motion-safe:animate-pulse-soft"
              />
            )}
            <button
              type="button"
              disabled={state === 'processing'}
              aria-label={listening ? 'Stop dictation' : 'Start dictation'}
              aria-pressed={listening}
              onClick={onClick}
              className="relative grid size-[92px] place-items-center rounded-[22px] border border-[#8d83a3] bg-linear-to-br from-[#f0eaf7] to-[#c8bbd9] p-2 text-indigo-ink shadow-[0_7px_0_#817395,0_10px_0_#302d62,0_15px_25px_#302d6238] transition-[transform,box-shadow] duration-200 motion-safe:hover:-translate-y-1.5 motion-safe:hover:scale-[1.03] motion-safe:active:translate-y-[6px] motion-safe:active:scale-100 active:shadow-[0_3px_0_#302d62] sm:size-[122px] sm:rounded-[27px] sm:p-2.5"
            >
              <span className="flex size-full flex-col items-center justify-center gap-1 rounded-[14px] border border-white/80 bg-linear-to-br from-sheet to-[#e4daeb] shadow-[inset_0_0_0_1px_#302d621a] sm:rounded-[19px]">
                <Icon name={listening ? 'stop' : 'mic'} size={31} />
                <span className="text-xs font-bold tracking-[.13em]">
                  {listening ? 'STOP' : state === 'processing' ? 'WAIT' : 'DICTATE'}
                </span>
              </span>
            </button>
          </div>
        </div>
      </div>
      <p role="status" className="flex min-h-6 items-center justify-center gap-2 text-center text-sm font-bold text-indigo-ink">
        <span className={`size-2 shrink-0 rounded-full ${listening ? 'bg-[#803a48] motion-safe:animate-pulse' : 'bg-indigo-ink'}`} />
        {listening || state !== 'idle' ? micLabels[state] : 'Press to try dictation'}
      </p>
      {(state === 'denied' || state === 'error') && (
        <p className="mx-auto mt-2 max-w-sm text-center text-sm text-muted">
          {state === 'denied'
            ? 'Allow microphone access in desktop Chrome or your phone browser, or play the sample below.'
            : 'Live speech isn’t available in this browser right now. Play the sample below or open the workspace.'}
        </p>
      )}
    </div>
  )
}

const steps = [
  ['mic', 'Speak freely', 'Start with a spoken thought, not a blank sheet.'],
  ['page', 'Structured on paper', 'Your words become text, flowcharts, and tables.'],
  ['spark', 'Summarize clearly', 'Distill long drafts into crisp key takeaways.'],
  ['download', 'Export cleanly', 'Save your paper-themed page as PDF or JPEG.'],
]

const faq = [
  [
    'Do I have to use a microphone?',
    'No. You can type directly on the paper sheet, edit flowchart steps and table rows by hand, or play the sample to see how Steno works.',
  ],
  [
    'Which browsers and devices work best?',
    'Steno is online-only and built for desktop Chrome as the main target, while staying responsive on phones for reading and quick dictation.',
  ],
  [
    'What kinds of charts does Steno create?',
    'Steno creates clean process flowcharts — connected step-by-step diagrams — alongside structured text and tables on a paper-themed page.',
  ],
  [
    'How does the summary feature work?',
    'Steno uses NLP to condense long documents into a concise summary with extracted key points and terms. See the sample research memo in section 03 or click Summarize inside the editor.',
  ],
  [
    'Where are my drafts saved?',
    'Drafts are saved locally in your browser under a simulated mock account workspace. Cloud sign-in and cross-device sync are planned, so export anything important.',
  ],
  [
    'How do I export my document?',
    'Choose JPEG to download a high-resolution image with your paper theme, flowchart, and table — or choose PDF and select "Save as PDF" in your browser print dialog.',
  ],
]

function SpeechDemo({ speech, dictation, onOpenDoc }) {
  const [phase, setPhase] = useState('ready')
  const [count, setCount] = useState(0)
  const playing = phase === 'playing' && speech.state !== 'listening'

  useEffect(() => {
    if (!playing) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPhase('done')
      return
    }
    const words = demoText.split(' ').length
    const start = performance.now()
    let frameId = 0
    const tick = (now) => {
      const ratio = Math.min(1, (now - start) / 2100)
      setCount(Math.floor(ratio * words))
      if (ratio === 1) setPhase('done')
      else frameId = requestAnimationFrame(tick)
    }
    frameId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameId)
  }, [playing])

  const sampleVisible = phase === 'done' && speech.state !== 'listening'
  const usingLive = Boolean(dictation) && !sampleVisible && phase !== 'playing'
  const outputDoc = usingLive ? buildDocFromSpeech(dictation) : demoDoc
  const spoken = playing
    ? demoText.split(' ').slice(0, count).join(' ')
    : speech.live || (usingLive ? dictation : demoText)

  return (
    <section id="demo" className="scroll-mt-20 bg-desk py-13 text-sheet sm:py-[72px]">
      <div className={frame}>
        <Reveal>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-5 border-b border-[#5e566c] pb-5">
            <div>
              <p className={`${kicker} !text-[#dbcaef]`}>01 / The live desk</p>
              <h2 className="mt-3 font-type text-3xl tracking-[-.055em] sm:text-5xl">Exact words in. Structured page out.</h2>
            </div>
            <button
              type="button"
              disabled={playing || speech.state === 'listening' || speech.state === 'processing'}
              className={`${pill} border-[#8a7a9b] text-sheet hover:bg-[#3d374b] disabled:cursor-not-allowed`}
              onClick={() => {
                setCount(0)
                setPhase('playing')
              }}
            >
              <Icon name="play" size={16} />
              {phase === 'done' ? 'Replay sample' : 'Play sample'}
            </button>
          </div>
        </Reveal>
        <div className="grid gap-3 md:grid-cols-[.9fr_auto_1.1fr] md:items-stretch md:gap-4">
          <Reveal delay={80} className="flex min-w-0">
            <div className="w-full min-w-0 rounded-2xl border border-[#655b75] bg-[#34303f] p-5 transition-colors duration-300 hover:border-[#8a7a9b] sm:p-7">
              <p className="flex items-center gap-2 text-sm font-bold tracking-[.13em] text-[#e1d4ef] uppercase">
                <Icon name="wave" /> Speech input
              </p>
              <Wave active={playing || speech.state === 'listening'} className="my-3 text-[#e1c9f2]" />
              <blockquote className="min-h-[7rem] break-words text-sm leading-relaxed text-sheet sm:text-base">
                {spoken ? (
                  <>
                    “{spoken}
                    {(playing || speech.state === 'listening') && (
                      <span
                        aria-hidden="true"
                        className="ml-0.5 inline-block h-[1em] w-[2px] align-middle bg-[#e1c9f2] motion-safe:animate-cursor-blink"
                      />
                    )}
                    ”
                  </>
                ) : (
                  'Waiting for speech…'
                )}
              </blockquote>
              <div aria-hidden="true" className="mt-4 h-0.5 bg-[#615572]">
                {playing && <div className="h-full origin-left bg-[#ddbfed] motion-safe:animate-[progress_2.1s_linear_both]" />}
              </div>
              <p className="mt-3 text-xs text-[#cfc2dd]">
                {usingLive
                  ? 'Showing your live dictated words.'
                  : 'Try: “Title this Plan. Flowchart from Idea to Build. Table with columns No., Task, and Status: 01 Design is done.”'}
              </p>
            </div>
          </Reveal>
          <div className="grid place-items-center">
            <span
              className={`grid size-10 place-items-center rounded-full border border-[#8a7a9b] bg-desk text-[#e1d4ef] transition-transform duration-300 ${playing ? 'border-[#ddbfed] text-[#ddbfed] motion-safe:animate-nudge-x' : ''}`}
            >
              <span className="rotate-90 md:rotate-0">
                <Icon name="arrow" />
              </span>
            </span>
          </div>
          <Reveal delay={160} className="flex min-w-0">
            <div className="w-full min-w-0 rounded-2xl border border-rule bg-sheet p-5 text-ink shadow-[0_8px_0_#100c1e50] transition-transform duration-300 motion-safe:hover:-translate-y-0.5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className={`${kicker} flex items-center gap-2`}>
                  <Icon name="page" size={18} /> Document output
                </p>
                <span className="rounded-full bg-wash px-2.5 py-0.5 text-xs font-bold text-indigo-ink">
                  {usingLive ? 'Live match' : 'Sample match'}
                </span>
              </div>
              {playing ? (
                <p className="my-6 min-h-[10rem] border-y border-dashed border-rule py-6 text-muted motion-safe:animate-pulse">
                  Structuring your speech into text, flowchart, and table…
                </p>
              ) : (
                <div key={`${phase}-${usingLive ? dictation : 'sample'}`} className="mt-4 space-y-4 motion-safe:animate-pop-in">
                  <div>
                    <h3 className="break-words font-type text-2xl sm:text-3xl">{outputDoc.title}</h3>
                    <p className="mt-1 break-words text-sm leading-relaxed text-muted">{outputDoc.intro}</p>
                    {outputDoc.notes && usingLive && (
                      <p className="mt-2 break-words whitespace-pre-wrap text-sm leading-relaxed text-ink">
                        {outputDoc.notes}
                      </p>
                    )}
                  </div>
                  {outputDoc.flow.length > 0 && (
                    <div className="rounded-xl border border-rule bg-paper p-3">
                      <p className="mb-2 flex items-center gap-1.5 text-xs font-bold tracking-[.12em] text-indigo-ink uppercase">
                        <Icon name="flow" size={14} /> Flowchart
                      </p>
                      <Flowchart steps={outputDoc.flow} compact animate />
                    </div>
                  )}
                  {outputDoc.rows.length > 0 && (
                    <div className="overflow-x-auto rounded-xl border border-rule bg-paper">
                      <table className="w-full min-w-[260px] border-collapse text-left text-xs">
                        <thead className="bg-wash text-indigo-ink">
                          <tr>
                            {(outputDoc.columns || defaultColumns).map((col, idx) => (
                              <th key={`${col}-${idx}`} scope="col" className={idx === 0 ? 'w-12 px-2.5 py-2' : 'px-2.5 py-2'}>
                                {col}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {outputDoc.rows.map(([num, name, status]) => (
                            <tr key={`${num}-${name}`} className="border-t border-rule">
                              <td className="px-2.5 py-1.5 text-muted">{num}</td>
                              <td className="px-2.5 py-1.5 font-bold">{name}</td>
                              <td className="px-2.5 py-1.5 text-muted">{status}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => onOpenDoc(outputDoc)}
                    className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-indigo-ink hover:underline"
                  >
                    Open this document in editor <Icon name="diagonal" size={16} />
                  </button>
                </div>
              )}
            </div>
          </Reveal>
        </div>
        <p role="status" className="mt-4 min-h-5 text-sm text-[#e1d4ef]">
          {playing
            ? 'Transcribing sample speech into matching sections…'
            : usingLive
              ? 'Matched your live dictation into the document preview.'
              : sampleVisible
                ? 'Sample complete — every section matches the speech input above.'
                : 'Play the sample or press the dictation key above to speak your own.'}
        </p>
      </div>
    </section>
  )
}

function Process() {
  const [step, setStep] = useState(0)
  const [icon, title, description] = steps[step]
  const detail = [
    'Say your idea naturally in desktop Chrome or on your phone. Mention a title or flowchart steps and Steno structures them.',
    'Every note lands on a calm paper-themed sheet with clear headings, connected flowcharts, and tidy tables.',
    'Use Summarize anytime to condense text, flowchart steps, and table statuses into quick key takeaways.',
    'Export the exact paper document — theme, flowchart, and table included — as a PDF or JPEG image.',
  ]
  return (
    <section id="how" className="scroll-mt-24 border-y border-rule bg-sheet/55 py-16 sm:py-20">
      <div className={frame}>
        <Reveal>
          <SectionTitle label="02 / The process">Four steps from speech to paper.</SectionTitle>
        </Reveal>
        <div className="mx-auto grid max-w-[860px] items-center gap-7 sm:grid-cols-2 sm:gap-14">
          <Reveal delay={80}>
            <div className="relative mx-auto aspect-square w-full max-w-[310px]">
              <div
                aria-hidden="true"
                className="absolute inset-[16%] rounded-full border border-dashed border-indigo-ink/60 motion-safe:animate-orbit-spin"
              />
              <div aria-hidden="true" className="absolute inset-[22%] rounded-full border border-dashed border-rule motion-safe:animate-orbit-reverse" />
              <div className="absolute top-1/2 left-1/2 grid size-20 -translate-1/2 place-items-center rounded-[20px] border border-rule bg-wash text-indigo-ink shadow-[0_5px_0_#302d6220] transition-transform duration-300">
                <span key={step} className="motion-safe:animate-key-in">
                  <Icon name={icon} size={34} />
                </span>
              </div>
              {steps.map(([name, label], index) => (
                <button
                  key={label}
                  type="button"
                  aria-label={`Step ${index + 1}: ${label}`}
                  aria-pressed={step === index}
                  onClick={() => setStep(index)}
                  className={`absolute grid size-14 -translate-1/2 place-items-center rounded-2xl border transition-[background-color,border-color,transform,box-shadow] duration-200 motion-safe:hover:scale-110 ${['top-[16%] left-1/2', 'top-1/2 left-[84%]', 'top-[84%] left-1/2', 'top-1/2 left-[16%]'][index]} ${index === step ? 'scale-110 border-indigo-ink bg-indigo-ink text-sheet shadow-[0_6px_14px_#302d6233]' : 'border-rule bg-sheet text-indigo-ink hover:bg-apricot'}`}
                >
                  <Icon name={name} size={23} />
                </button>
              ))}
            </div>
          </Reveal>
          <Reveal delay={160}>
            <div className="min-w-0 rounded-2xl border border-rule bg-sheet p-6 shadow-[0_4px_16px_#302d620d] transition-shadow duration-300 hover:shadow-[0_8px_24px_#302d6218] sm:min-h-[238px] sm:p-8">
              <div key={step} className="motion-safe:animate-arrive">
                <p className={kicker}>Step 0{step + 1} of 04</p>
                <h3 className="mt-3 font-type text-3xl">{title}</h3>
                <p className="mt-2 font-bold">{description}</p>
                <p className="mt-2 leading-relaxed text-muted">{detail[step]}</p>
              </div>
              <button
                type="button"
                onClick={() => setStep((step + 1) % steps.length)}
                className="group mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-indigo-ink hover:underline"
              >
                {step === 3 ? 'Back to step one' : 'Next step'}{' '}
                <span className="transition-transform duration-200 motion-safe:group-hover:translate-x-1">
                  <Icon name="arrow" size={16} />
                </span>
              </button>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

function SummaryShowcase({ onTryInEditor }) {
  const fullWords = countWords(summaryDoc.paragraphs.join(' '))
  const summaryWords = countWords(summaryDoc.summary)
  const reductionPct = Math.round(((fullWords - summaryWords) / fullWords) * 100)
  return (
    <section id="summary" className="scroll-mt-24 bg-wash py-12 text-ink sm:py-16">
      <div className={frame}>
        <Reveal>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className={kicker}>03 / Summary</p>
              <h2 className="mt-2 font-type text-3xl leading-tight tracking-[-.05em] sm:text-5xl">
                Long text. <span className="text-indigo-ink">Short version.</span>
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold tracking-[.06em] text-indigo-ink uppercase">
              <span className="rounded-full border border-[#b9b1ce] bg-sheet/80 px-3 py-1">
                {fullWords} → {summaryWords} words
              </span>
              <span className="rounded-full border border-[#b9b1ce] bg-sheet/80 px-3 py-1">
                {reductionPct}% shorter
              </span>
            </div>
          </div>
        </Reveal>
        <div className="grid items-stretch gap-4 md:grid-cols-2">
          <Reveal delay={60} variant="left" className="flex min-w-0">
            <div className="flex w-full min-w-0 flex-col rounded-2xl border border-rule bg-sheet p-4 text-ink shadow-[0_5px_0_#302d6218,0_12px_24px_#302d6212] transition-transform duration-300 motion-safe:hover:-translate-y-1 sm:p-5">
              <div className="flex items-center justify-between gap-2 border-b border-rule pb-2.5">
                <p className="text-xs font-bold tracking-[.14em] text-indigo-ink uppercase">
                  Original · <span className="text-ink">{summaryDoc.title}</span>
                </p>
                <span className="shrink-0 rounded-full bg-paper px-2 py-0.5 text-[11px] font-bold text-muted">
                  {fullWords} words
                </span>
              </div>
              <div className="mt-3 flex-1 space-y-2.5 rounded-xl border border-rule bg-paper p-3.5 text-sm leading-relaxed text-ink">
                {summaryDoc.paragraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
            </div>
          </Reveal>
          <Reveal delay={120} variant="right" className="flex min-w-0">
            <div className="flex w-full min-w-0 flex-col rounded-2xl border border-indigo-ink/40 bg-sheet p-4 text-ink shadow-[0_5px_0_#302d6224,0_12px_24px_#302d6214] transition-transform duration-300 motion-safe:hover:-translate-y-1 sm:p-5">
              <div className="flex items-center justify-between gap-2 border-b border-rule pb-2.5">
                <p className="flex items-center gap-1.5 text-xs font-bold tracking-[.14em] text-indigo-ink uppercase">
                  <Icon name="spark" size={14} /> Summary
                </p>
                <span className="shrink-0 rounded-full bg-wash px-2 py-0.5 text-[11px] font-bold text-indigo-ink">
                  {reductionPct}% shorter
                </span>
              </div>
              <div className="mt-3 flex-1 space-y-3">
                <p className="rounded-xl border border-[#b9b1ce] bg-wash/60 p-3 text-sm leading-relaxed text-ink">
                  {summaryDoc.summary}
                </p>
                <ul className="space-y-1.5 text-sm text-muted">
                  {summaryDoc.keyPoints.map((point, idx) => (
                    <li key={`${point}-${idx}`} className="flex items-start gap-2">
                      <span className="mt-2 size-1.5 shrink-0 rounded-full bg-indigo-ink" aria-hidden="true" />
                      <span className="break-words">{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-rule pt-2.5">
                <div className="flex flex-wrap gap-1.5">
                  {summaryDoc.keywords.map((term) => (
                    <span
                      key={term}
                      className="rounded-full border border-rule bg-paper px-2 py-0.5 text-[11px] font-bold text-ink"
                    >
                      {term}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={onTryInEditor}
                  className="inline-flex min-h-9 shrink-0 items-center gap-1.5 text-xs font-bold text-indigo-ink hover:underline"
                >
                  Open in editor <Icon name="diagonal" size={14} />
                </button>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

const featureScenes = [
  {
    icon: 'page',
    label: 'Paper documents',
    title: 'From spoken words to a clean page',
    cue: '“Title this Slow Morning Issue. It’s a calm guide for our first edition.”',
    kind: 'blocks',
    blocks: [
      ['Heading', 'Slow Morning Issue'],
      ['Intro', 'A calm guide for our first edition.'],
      ['Paper layouts', 'Plain paper · Cream · Ruled notebook · Typewriter'],
    ],
    live: true,
  },
  {
    icon: 'flow',
    label: 'Flowcharts',
    title: 'Turn steps into a flowchart',
    cue: '“Map a flowchart from Outline to Draft to Review to Publish.”',
    kind: 'flow',
    flow: ['Outline', 'Draft', 'Review', 'Publish'],
    note: 'Edit any step label, reorder, or add new nodes directly inside the paper document.',
    live: true,
  },
  {
    icon: 'table',
    label: 'Tables',
    title: 'Keep details in crisp rows',
    cue: '“Add a table with columns No., Section, and Status: 01 Opening Letter is drafted, 02 Three Picks is in progress, and 03 Weekend Prompt is planned.”',
    kind: 'table',
    columns: ['No.', 'Section', 'Status'],
    rows: [
      ['01', 'Opening Letter', 'Drafted'],
      ['02', 'Three Picks', 'In progress'],
      ['03', 'Weekend Prompt', 'Planned'],
    ],
    live: true,
  },
  {
    icon: 'spark',
    label: 'Document summary',
    title: 'Turn long text into a summary',
    cue: '“Summarize this report and highlight the key points.”',
    kind: 'blocks',
    blocks: [
      ['Original document', summaryDoc.paragraphs[0]],
      ['Summary', summaryDoc.summary],
      ['Key terms', summaryDoc.keywords.join(' · ')],
    ],
    live: true,
  },
  {
    icon: 'download',
    label: 'Export',
    title: 'Take your page with you',
    cue: 'Export your paper theme, text, flowchart diagram, and table together.',
    kind: 'blocks',
    blocks: [
      ['PDF', 'Save directly via your browser’s print dialog'],
      ['JPEG', 'Download a full paper-themed image with rendered flowchart & table'],
    ],
    live: true,
  },
  {
    icon: 'folder',
    label: 'Personal workspace',
    title: 'Pick up where you left off',
    cue: 'Organize, search, duplicate, and manage independent drafts in your workspace.',
    kind: 'blocks',
    blocks: [
      ['Local workspace', 'Slow Morning Issue · Saved locally in this browser'],
      ['Availability', 'Simulated browser accounts now; real cloud sync is planned.'],
    ],
    live: true,
  },
]

function FeatureWalkthrough({ onTryEditor }) {
  const [index, setIndex] = useState(0)
  const [replay, setReplay] = useState(0)
  const scene = featureScenes[index]
  return (
    <section id="walkthrough" className={`${frame} scroll-mt-24 py-16 sm:py-20`}>
      <Reveal>
        <SectionTitle
          label="04 / Feature walkthrough"
          description="Explore every core Steno feature. Simulated account features are clearly labeled."
        >
          Built around how you think.
        </SectionTitle>
      </Reveal>
      <Reveal delay={100}>
        <div className="grid items-start gap-4 lg:grid-cols-[270px_minmax(0,1fr)]">
          <ol aria-label="Walkthrough scenes" className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-1">
            {featureScenes.map(({ icon, label }, step) => (
              <li key={label}>
                <button
                  type="button"
                  aria-pressed={step === index}
                  aria-controls="feature-scene"
                  onClick={() => {
                    setIndex(step)
                    setReplay((value) => value + 1)
                  }}
                  className={`group flex min-h-12 w-full items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-sm font-bold transition-[background-color,border-color,transform,box-shadow] duration-200 motion-safe:active:scale-[.98] sm:px-3 ${step === index ? 'border-indigo-ink bg-indigo-ink text-sheet shadow-[0_4px_12px_#302d6229] motion-safe:lg:translate-x-1.5' : 'border-rule bg-sheet hover:bg-wash motion-safe:lg:hover:translate-x-1'}`}
                >
                  <span className="inline-flex items-center gap-2">
                    <span className="transition-transform duration-200 motion-safe:group-hover:scale-110">
                      <Icon name={icon} size={17} />
                    </span>
                    <span>{label}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <article
            id="feature-scene"
            className="min-w-0 rounded-2xl border border-[#534b65] bg-desk p-4 text-sheet shadow-[0_8px_0_#302d6218] sm:p-7"
          >
            <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[#61586f] pb-3">
              <p role="status" className="text-sm font-bold tracking-[.1em] text-[#e1d4ef] uppercase">
                Scene 0{index + 1} / 0{featureScenes.length}{' '}
                <span className="ml-2 rounded-full bg-wash px-2 py-0.5 text-xs text-indigo-ink">
                  Interactive
                </span>
              </p>
              <button
                type="button"
                className={`${pill} border-[#8a7a9b] hover:bg-[#3d374b]`}
                onClick={() => setReplay((value) => value + 1)}
              >
                <Icon name="redo" size={16} /> Replay scene
              </button>
            </header>
            <div key={`${index}-${replay}`} className="mt-5 grid gap-4 md:grid-cols-[.85fr_1.15fr]">
              <div className="min-w-0 rounded-xl border border-[#655b75] bg-[#34303f] p-4 motion-safe:animate-fall-in sm:p-5">
                <span className="inline-flex items-center gap-2 text-sm font-bold uppercase text-[#e1d4ef]">
                  <Icon name={scene.icon} size={17} /> The prompt
                </span>
                <h3 className="mt-4 font-type text-2xl">{scene.title}</h3>
                <p className="mt-3 leading-relaxed">{scene.cue}</p>
              </div>
              <div className="min-w-0 space-y-3 rounded-xl border border-rule bg-sheet p-4 text-ink motion-safe:animate-pop-spring sm:p-5">
                <p className={kicker}>On the paper</p>
                {scene.kind === 'flow' && (
                  <div className="space-y-3 rounded-lg border border-rule bg-paper p-3.5 motion-safe:animate-arrive">
                    <Flowchart steps={scene.flow} animate />
                    <p className="text-xs leading-relaxed text-muted">{scene.note}</p>
                  </div>
                )}
                {scene.kind === 'table' && (
                  <div className="overflow-x-auto rounded-lg border border-rule bg-paper motion-safe:animate-arrive">
                    <table className="w-full min-w-[260px] border-collapse text-left text-sm">
                      <thead className="bg-wash text-indigo-ink">
                        <tr>
                          {(scene.columns || defaultColumns).map((col, idx) => (
                            <th key={`${col}-${idx}`} scope="col" className={idx === 0 ? 'w-12 p-2.5' : 'p-2.5'}>
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {scene.rows.map(([num, name, status]) => (
                          <tr key={num} className="border-t border-rule">
                            <td className="p-2.5 text-muted">{num}</td>
                            <td className="p-2.5 font-bold">{name}</td>
                            <td className="p-2.5 text-muted">{status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {scene.kind === 'blocks' &&
                  scene.blocks.map(([label, value], step) => (
                    <div
                      key={label}
                      className="rounded-lg border border-rule bg-paper px-3 py-2.5 motion-safe:animate-arrive"
                      style={{ animationDelay: `${140 + step * 150}ms` }}
                    >
                      <p className="text-sm font-bold text-indigo-ink">{label}</p>
                      <p className="mt-1 break-words text-sm leading-relaxed text-muted">{value}</p>
                    </div>
                  ))}
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={onTryEditor}
                className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[#e1d4ef] underline"
              >
                Try it in the editor <Icon name="diagonal" size={15} />
              </button>
              <button
                type="button"
                className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-sheet hover:underline"
                onClick={() => setIndex((value) => (value + 1) % featureScenes.length)}
              >
                {index === featureScenes.length - 1 ? 'Back to scene one' : 'Next scene'} <Icon name="arrow" size={16} />
              </button>
            </div>
          </article>
        </div>
      </Reveal>
    </section>
  )
}

export function LandingPage() {
  const { isAuthenticated, user } = useAuth()
  const { createDraft } = useDrafts()
  const { navigate } = useRouter()
  const [dictation, setDictation] = useState('')

  const speech = useSpeech((text) => {
    setDictation(text)
  }, user?.preferences?.transcriptionLanguage || 'en-US')

  function openInEditor(content = null) {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    if (content) {
      const created = createDraft({ content })
      if (created) navigate(`/editor/${created.id}`)
      return
    }
    navigate('/workspace')
  }

  return (
    <>
      <Navbar variant="landing" />
      <main>
        <section
          aria-labelledby="hero-heading"
          className="relative isolate overflow-hidden border-b border-rule bg-[radial-gradient(ellipse_at_50%_100%,#ddd1ed_0%,transparent_60%)] text-center"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 opacity-[.27] [background-image:radial-gradient(#66547455_0.7px,transparent_0.7px)] [background-size:5px_5px] [mask-image:linear-gradient(transparent,black)]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-[8%] top-[16%] hidden size-5 rounded-md border border-indigo-ink/25 bg-sheet/80 motion-safe:animate-paper-fall lg:block"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-[9%] top-[22%] hidden size-4 rounded-sm border border-indigo-ink/25 bg-apricot/80 motion-safe:animate-paper-fall lg:block"
            style={{ animationDelay: '1.8s' }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-[15%] top-[48%] hidden size-3.5 rounded-full bg-indigo-ink/15 motion-safe:animate-paper-fall md:block"
            style={{ animationDelay: '3.1s' }}
          />
          <div className={`${frame} relative pt-9 pb-6 sm:pt-12 sm:pb-7`}>
            <p className={`${kicker} inline-flex items-center gap-2 motion-safe:animate-fall-in`}>
              <Icon name="spark" size={15} /> Paper-themed voice documents
            </p>
            <div className="relative mx-auto mt-4 w-fit max-w-full px-4 sm:px-9">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-[11%] bottom-[10%] border border-dashed border-indigo-ink/30 motion-safe:animate-pop-in"
              >
                <span className="absolute -top-3 -left-1 text-indigo-ink motion-safe:animate-bob">+</span>
                <span className="absolute -right-1 -bottom-3 text-indigo-ink motion-safe:animate-bob" style={{ animationDelay: '1.2s' }}>+</span>
              </div>
              <h1
                id="hero-heading"
                className="relative font-mark text-[clamp(5.3rem,15.2vw,13rem)] leading-[.88] font-semibold tracking-[-.085em] text-indigo-ink motion-safe:animate-drop-bounce"
                style={{ animationDelay: '70ms' }}
              >
                Steno<span className="text-[#8872a1]">.</span>
              </h1>
              <span
                aria-hidden="true"
                className="absolute top-[22%] -right-13 hidden -rotate-9 rounded-lg border border-rule bg-apricot p-2.5 text-ink shadow-[0_3px_0_#302d6230] motion-safe:animate-float-slow sm:block"
              >
                <Icon name="wave" size={25} />
              </span>
              <span
                aria-hidden="true"
                className="absolute bottom-[16%] -left-12 hidden rotate-6 rounded-lg border border-rule bg-wash p-2 text-indigo-ink shadow-[0_3px_0_#302d6226] motion-safe:animate-float-tilt sm:block"
              >
                <Icon name="spark" size={20} />
              </span>
            </div>
            <div className="mt-5 motion-safe:animate-pop-spring" style={{ animationDelay: '150ms' }}>
              <p className="mx-auto w-fit border-y border-rule bg-sheet/55 px-2 py-2 font-type text-[clamp(1.42rem,4.65vw,3.7rem)] leading-[1.12] tracking-[-.065em] transition-transform duration-300 motion-safe:hover:scale-[1.015] sm:px-6">
                Speak freely. <em className="font-normal text-indigo-ink">Read on paper.</em>
              </p>
              <p className="mx-auto mt-4 max-w-[510px] text-base leading-relaxed text-muted motion-safe:animate-arrive" style={{ animationDelay: '220ms' }}>
                Dictate in your browser and get a structured paper document with text, flowcharts, and tables — ready to
                summarize and export.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2.5 motion-safe:animate-pop-spring" style={{ animationDelay: '280ms' }}>
                <Link className={primary} to={isAuthenticated ? '/workspace' : '/signup'}>
                  {isAuthenticated ? 'Go to workspace' : 'Get started'} <Icon name="arrow" size={17} />
                </Link>
                <a className={secondary} href="#demo">
                  <Icon name="play" size={16} /> See the demo
                </a>
              </div>
            </div>
            <MicArtwork state={speech.state} onClick={speech.toggle} />
            <div
              aria-hidden="true"
              className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-indigo-ink/20 px-0.5 pt-3 text-left text-xs font-bold tracking-[.1em] text-muted"
            >
              <span>FIG. 01 / DICTATION KEY</span>
              <span>BEST ON DESKTOP CHROME · ONLINE</span>
            </div>
          </div>
        </section>
        <SpeechDemo
          key={dictation}
          speech={speech}
          dictation={dictation}
          onOpenDoc={(doc) => openInEditor(doc)}
        />
        <Process />
        <SummaryShowcase onTryInEditor={() => openInEditor(summaryEditorDoc)} />
        <FeatureWalkthrough onTryEditor={() => openInEditor(null)} />
        <section id="faq" className="scroll-mt-24 border-t border-rule bg-sheet/50 py-16">
          <div className={frame}>
            <Reveal>
              <SectionTitle label="05 / FAQ">Good to know.</SectionTitle>
            </Reveal>
            <Reveal delay={90}>
              <div className="mx-auto max-w-2xl divide-y divide-rule border-y border-rule">
                {faq.map(([q, a], idx) => (
                  <details
                    key={q}
                    className="group transition-colors hover:bg-sheet/70"
                    style={{ animationDelay: `${idx * 50}ms` }}
                  >
                    <summary className="flex min-h-14 list-none items-center justify-between gap-4 px-2 py-3 font-bold transition-colors hover:text-indigo-ink">
                      {q}
                      <span
                        aria-hidden="true"
                        className="text-xl text-indigo-ink transition-transform duration-300 group-open:rotate-45 group-open:scale-110"
                      >
                        +
                      </span>
                    </summary>
                    <p className="px-2 pb-5 leading-relaxed text-muted motion-safe:group-open:animate-fall-in">{a}</p>
                  </details>
                ))}
              </div>
            </Reveal>
          </div>
        </section>
        <section className={`${frame} py-12 sm:py-16`}>
          <Reveal variant="scale">
            <div className="rounded-3xl border border-indigo-ink bg-indigo-ink px-5 py-10 text-center text-sheet shadow-[0_12px_32px_#302d6229] transition-[transform,box-shadow] duration-300 motion-safe:hover:-translate-y-1.5 hover:shadow-[0_18px_40px_#302d6238] sm:py-14">
              <p className="text-sm font-bold tracking-[.15em] text-[#e1d4ef] uppercase">
                Text, flowcharts &amp; tables on paper
              </p>
              <h2 className="mt-4 font-type text-3xl tracking-[-.05em] sm:text-5xl">Ready to speak your draft?</h2>
              <Link
                to={isAuthenticated ? '/workspace' : '/signup'}
                className={`${pill} group mt-5 border-sheet bg-sheet text-indigo-ink hover:bg-wash`}
              >
                {isAuthenticated ? 'Open my workspace' : 'Create free local account'}
                <span className="transition-transform duration-200 motion-safe:group-hover:translate-x-1">
                  <Icon name="arrow" size={17} />
                </span>
              </Link>
            </div>
          </Reveal>
        </section>
      </main>
      <footer className="border-t border-rule">
        <div className={`${frame} flex flex-wrap items-center justify-between gap-3 py-5`}>
          <Wordmark to="/" />
          <p className="text-sm text-muted">Online-only · Desktop Chrome &amp; mobile ready.</p>
          <Link className={secondary} to={isAuthenticated ? '/workspace' : '/login'}>
            {isAuthenticated ? 'My Workspace' : 'Sign in'} <Icon name="diagonal" size={16} />
          </Link>
        </div>
      </footer>
    </>
  )
}
