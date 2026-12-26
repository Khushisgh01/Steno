export const DEFAULT_LAYOUT = 'Plain paper'
export const DEFAULT_FONT = 'courier'

/**
 * Independent font registry for Steno documents.
 * Fonts are intentionally decoupled from paper layouts so users can pair any
 * font with any paper type and switch either without affecting the other.
 */
export const DOCUMENT_FONTS = {
  courier: {
    id: 'courier',
    name: 'Courier Prime',
    category: 'Monospace',
    description: 'Crisp classic typewriter monospace.',
    heading: "'Courier Prime', 'Courier New', monospace",
    body: "'Courier Prime', 'Courier New', monospace",
    headingWeight: 700,
    exportFamily: '"Courier Prime", "Courier New", monospace',
  },
  'special-elite': {
    id: 'special-elite',
    name: 'Special Elite',
    category: 'Typewriter',
    description: 'Warm vintage inked typewriter style.',
    heading: "'Special Elite', 'Courier New', monospace",
    body: "'Special Elite', 'Courier New', monospace",
    headingWeight: 400,
    exportFamily: '"Special Elite", "Courier New", monospace',
  },
  fraunces: {
    id: 'fraunces',
    name: 'Fraunces',
    category: 'Serif',
    description: 'Soft editorial serif with character.',
    heading: "'Fraunces', Georgia, serif",
    body: "'Fraunces', Georgia, serif",
    headingWeight: 600,
    exportFamily: '"Fraunces", Georgia, serif',
  },
  lora: {
    id: 'lora',
    name: 'Lora',
    category: 'Book serif',
    description: 'Balanced serif for long-form writing.',
    heading: "'Lora', Georgia, serif",
    body: "'Lora', Georgia, serif",
    headingWeight: 600,
    exportFamily: '"Lora", Georgia, serif',
  },
  inter: {
    id: 'inter',
    name: 'Inter',
    category: 'Sans-serif',
    description: 'Clean modern sans for fast reading.',
    heading: "'Inter', system-ui, sans-serif",
    body: "'Inter', system-ui, sans-serif",
    headingWeight: 700,
    exportFamily: '"Inter", system-ui, sans-serif',
  },
}

export const DOCUMENT_FONT_LIST = Object.values(DOCUMENT_FONTS)

export function isValidFontId(fontId) {
  return Boolean(fontId && DOCUMENT_FONTS[fontId])
}

export function getDocumentFont(fontId) {
  return DOCUMENT_FONTS[fontId] || DOCUMENT_FONTS[DEFAULT_FONT]
}

/**
 * Single source of truth for Steno's adaptive paper layouts.
 * Presentation properties live here, strictly separate from document content.
 */
export const PAPER_LAYOUTS = {
  'Plain paper': {
    id: 'Plain paper',
    name: 'Plain paper',
    shortLabel: 'Plain',
    description: 'Clean white sheet with balanced margins and crisp editorial spacing.',
    bg: '#fffaf0',
    bgClass: 'bg-[#fffaf0]',
    borderColor: '#c9bfac',
    kickerColor: '#302d62',
    inkColor: '#23211f',
    mutedColor: '#59534b',
    blockBg: '#f4efe3',
    blockBorder: '#c9bfac',
    ruleColor: null,
    marginLineColor: null,
    ruleSpacing: 0,
    fontFamily: {
      heading: "'Special Elite', 'Courier New', monospace",
      body: "'Courier Prime', 'Courier New', monospace",
    },
    headingClass: 'font-type',
    bodyClass: 'font-ui',
    fontSize: {
      title: 'clamp(1.85rem, 4.2vw, 2.85rem)',
      intro: '1rem',
      body: '0.96875rem', // 15.5px
    },
    lineHeight: {
      title: 1.15,
      intro: '28px',
      body: '28px',
    },
    letterSpacing: {
      title: '-0.035em',
      body: '0.005em',
    },
    paragraphGap: '24px',
    contentMaxWidth: '72ch',
    paddingClass: 'px-6 py-7 sm:px-10 sm:py-10 lg:px-14 lg:py-12',
    headerStyle: 'single',
    hasMarginLine: false,
    hasRuledLines: false,
    // Export (canvas) settings — scaled for 1000px wide sheet
    export: {
      bg: '#fffcf3',
      ink: '#22211f',
      muted: '#59534b',
      accent: '#302d62',
      rule: '#c9bfac',
      marginX: 84,
      titleFont: 'bold 46px "Courier New", monospace',
      titleStep: 58,
      introFont: '22px "Courier New", monospace',
      introStep: 34,
      bodyFont: '20px "Courier New", monospace',
      bodyStep: 32,
      paragraphGap: 28,
      hasRuledLines: false,
      hasMarginLine: false,
      ruleColor: null,
      marginLineColor: null,
    },
  },

  Cream: {
    id: 'Cream',
    name: 'Cream',
    shortLabel: 'Cream',
    description: 'Warm archival stationery with soft serif headings and generous padding.',
    bg: '#f8f2e4',
    bgClass: 'bg-[#f8f2e4]',
    borderColor: '#cfc2ab',
    kickerColor: '#4c3f6b',
    inkColor: '#2a241d',
    mutedColor: '#665b4e',
    blockBg: '#efe7d6',
    blockBorder: '#c9ba9f',
    ruleColor: null,
    marginLineColor: null,
    ruleSpacing: 0,
    fontFamily: {
      heading: "'Fraunces', Georgia, serif",
      body: "'Courier Prime', 'Courier New', monospace",
    },
    headingClass: 'font-mark',
    bodyClass: 'font-ui',
    fontSize: {
      title: 'clamp(1.9rem, 4.4vw, 3rem)',
      intro: '1.03rem',
      body: '0.96875rem',
    },
    lineHeight: {
      title: 1.12,
      intro: '30px',
      body: '30px',
    },
    letterSpacing: {
      title: '-0.03em',
      body: '0.01em',
    },
    paragraphGap: '28px',
    contentMaxWidth: '68ch',
    paddingClass: 'px-6 py-8 sm:px-12 sm:py-12 lg:px-16 lg:py-14',
    headerStyle: 'ornate',
    hasMarginLine: false,
    hasRuledLines: false,
    export: {
      bg: '#f8f2e4',
      ink: '#2a241d',
      muted: '#665b4e',
      accent: '#4c3f6b',
      rule: '#cfc2ab',
      marginX: 96,
      titleFont: 'bold 48px Georgia, serif',
      titleStep: 60,
      introFont: 'italic 22px Georgia, serif',
      introStep: 36,
      bodyFont: '20px "Courier New", monospace',
      bodyStep: 34,
      paragraphGap: 32,
      hasRuledLines: false,
      hasMarginLine: false,
      ruleColor: null,
      marginLineColor: null,
    },
  },

  'Ruled notebook': {
    id: 'Ruled notebook',
    name: 'Ruled notebook',
    shortLabel: 'Ruled',
    description: 'Synchronized 32px baseline grid with left margin rule and clean block spacing.',
    bg: '#fffdf7',
    bgClass: 'bg-[#fffdf7]',
    borderColor: '#c9bfac',
    kickerColor: '#302d62',
    inkColor: '#1f2338',
    mutedColor: '#565d75',
    blockBg: '#f6f4ef',
    blockBorder: '#c8c3d8',
    ruleColor: '#d2d7e8',
    marginLineColor: '#dfaba8',
    ruleSpacing: 32,
    fontFamily: {
      heading: "'Special Elite', 'Courier New', monospace",
      body: "'Courier Prime', 'Courier New', monospace",
    },
    headingClass: 'font-type',
    bodyClass: 'font-ui',
    fontSize: {
      title: 'clamp(1.75rem, 3.6vw, 2.35rem)',
      intro: '0.9375rem', // 15px on 32px baseline
      body: '0.9375rem', // 15px on 32px baseline
    },
    lineHeight: {
      title: '48px',
      intro: '32px',
      body: '32px',
    },
    letterSpacing: {
      title: '-0.025em',
      body: '0.008em',
    },
    paragraphGap: '32px',
    contentMaxWidth: '100%',
    // Left padding reserves space outside the margin line so text never crosses it.
    paddingClass: 'pl-14 pr-5 py-7 sm:pl-20 sm:pr-10 sm:py-9 lg:pl-24 lg:pr-12 lg:py-10',
    headerStyle: 'notebook',
    hasMarginLine: true,
    hasRuledLines: true,
    export: {
      bg: '#fffdf7',
      ink: '#1f2338',
      muted: '#565d75',
      accent: '#302d62',
      rule: '#d2d7e8',
      marginX: 112,
      titleFont: 'bold 42px "Courier New", monospace',
      titleStep: 56,
      introFont: '20px "Courier New", monospace',
      introStep: 36,
      bodyFont: '20px "Courier New", monospace',
      bodyStep: 36,
      paragraphGap: 36,
      hasRuledLines: true,
      hasMarginLine: true,
      marginLineX: 84,
      ruleColor: '#d2d7e8',
      marginLineColor: '#dfaba8',
    },
  },

  Typewriter: {
    id: 'Typewriter',
    name: 'Typewriter',
    shortLabel: 'Typewriter',
    description: 'Vintage monospaced manuscript with double-rule header and crisp tracking.',
    bg: '#f1eadb',
    bgClass: 'bg-[#f1eadb]',
    borderColor: '#b9ae98',
    kickerColor: '#2c2620',
    inkColor: '#1e1b18',
    mutedColor: '#564e44',
    blockBg: '#e9e0cd',
    blockBorder: '#b9ae98',
    ruleColor: null,
    marginLineColor: null,
    ruleSpacing: 0,
    fontFamily: {
      heading: "'Courier Prime', 'Courier New', monospace",
      body: "'Courier Prime', 'Courier New', monospace",
    },
    headingClass: 'font-ui font-bold',
    bodyClass: 'font-ui',
    fontSize: {
      title: 'clamp(1.65rem, 3.6vw, 2.35rem)',
      intro: '0.9375rem',
      body: '0.9375rem',
    },
    lineHeight: {
      title: 1.25,
      intro: '27px',
      body: '26px',
    },
    letterSpacing: {
      title: '0.02em',
      body: '0.03em',
    },
    paragraphGap: '24px',
    contentMaxWidth: '64ch',
    paddingClass: 'px-6 py-7 sm:px-12 sm:py-10 lg:px-16 lg:py-12',
    headerStyle: 'double',
    hasMarginLine: false,
    hasRuledLines: false,
    export: {
      bg: '#f1eadb',
      ink: '#1e1b18',
      muted: '#564e44',
      accent: '#2c2620',
      rule: '#b9ae98',
      marginX: 90,
      titleFont: 'bold 38px "Courier New", monospace',
      titleStep: 52,
      introFont: '19px "Courier New", monospace',
      introStep: 32,
      bodyFont: '19px "Courier New", monospace',
      bodyStep: 31,
      paragraphGap: 26,
      hasRuledLines: false,
      hasMarginLine: false,
      ruleColor: null,
      marginLineColor: null,
    },
  },
}

export const PAPER_LAYOUT_LIST = Object.values(PAPER_LAYOUTS)

/**
 * Resolve any layout name safely, falling back to DEFAULT_LAYOUT.
 */
export function getPaperLayout(layoutId) {
  return PAPER_LAYOUTS[layoutId] || PAPER_LAYOUTS[DEFAULT_LAYOUT]
}

/**
 * Backward-compatible class map used by previews and cards.
 */
export const paperThemes = Object.fromEntries(
  PAPER_LAYOUT_LIST.map((layout) => [layout.id, layout.bgClass]),
)

/**
 * Inline CSS style for a ruled text band (intro or notes textarea / print block)
 * so horizontal rules align precisely underneath each text baseline.
 */
export function getRuledBandStyle(layout) {
  if (!layout?.hasRuledLines || !layout.ruleSpacing) return undefined
  const step = layout.ruleSpacing
  const rule = layout.ruleColor
  return {
    lineHeight: `${step}px`,
    backgroundImage: `linear-gradient(to bottom, transparent ${step - 1}px, ${rule} ${step - 1}px, ${rule} ${step}px)`,
    backgroundSize: `100% ${step}px`,
    backgroundPosition: '0 0',
    backgroundRepeat: 'repeat-y',
    backgroundAttachment: 'local',
    // Slight padding so text baseline rests comfortably above the bottom rule of each row.
    paddingTop: '0px',
    paddingBottom: '0px',
  }
}

/**
 * Inline CSS style for a ruled heading band (uses exact multiple of grid spacing).
 */
export function getRuledHeadingStyle(layout) {
  if (!layout?.hasRuledLines || !layout.ruleSpacing) return undefined
  const step = 48
  const rule = layout.ruleColor
  return {
    lineHeight: `${step}px`,
    backgroundImage: `linear-gradient(to bottom, transparent ${step - 1}px, ${rule} ${step - 1}px, ${rule} ${step}px)`,
    backgroundSize: `100% ${step}px`,
    backgroundPosition: '0 0',
    backgroundRepeat: 'repeat-y',
    backgroundAttachment: 'local',
  }
}
