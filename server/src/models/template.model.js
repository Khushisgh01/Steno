export const PAPER_LAYOUT_OPTIONS = [
  { id: 'Plain paper', name: 'Plain paper' },
  { id: 'Cream', name: 'Cream' },
  { id: 'Ruled notebook', name: 'Ruled notebook' },
  { id: 'Typewriter', name: 'Typewriter' },
]

export const FONT_OPTIONS = [
  { id: 'courier', name: 'Courier Prime', category: 'Monospace' },
  { id: 'special-elite', name: 'Special Elite', category: 'Typewriter' },
  { id: 'fraunces', name: 'Fraunces', category: 'Serif' },
  { id: 'lora', name: 'Lora', category: 'Book serif' },
  { id: 'inter', name: 'Inter', category: 'Sans-serif' },
]

export const TRANSCRIPTION_LANGUAGES = [
  { code: 'en-US', label: 'English (US)' },
  { code: 'en-GB', label: 'English (UK)' },
  { code: 'en-IN', label: 'English (India)' },
  { code: 'es-ES', label: 'Spanish' },
  { code: 'fr-FR', label: 'French' },
  { code: 'de-DE', label: 'German' },
  { code: 'hi-IN', label: 'Hindi' },
]

const TEMPLATES = [
  {
    id: 'slow-morning-issue',
    label: 'Editorial outline',
    description: 'Calm newsletter structure with a 4-step publishing flowchart and section tracker.',
    layout: 'Cream',
    font: 'fraunces',
    doc: {
      title: 'Slow Morning Issue',
      intro: 'A calm guide for our first edition.',
      notes:
        'Open with a short letter on slower starts to the week.\nShare three curated picks worth making time for.\nClose with one small prompt to try this weekend.',
      flow: ['Outline', 'Draft', 'Review', 'Publish'],
      columns: ['No.', 'Section', 'Status'],
      rows: [
        ['01', 'Opening Letter', 'Drafted'],
        ['02', 'Three Picks', 'In progress'],
        ['03', 'Weekend Prompt', 'Planned'],
      ],
    },
  },
  {
    id: 'library-hours-pilot',
    label: 'Research memo',
    description: 'Proposal memo ideal for testing extractive summarization and key takeaways.',
    layout: 'Ruled notebook',
    font: 'lora',
    doc: {
      title: 'Campus Library Hours Pilot',
      intro: 'Proposal to extend reading room access during midterm and finals weeks.',
      notes:
        'Student feedback surveys collected across four departments showed steady demand for quieter late-evening study space during midterm and finals weeks. Two floors of the main library can remain open until 11 PM using rotating student desk staff instead of full building operations.\n\nEnergy monitoring from last autumn suggests heating and lighting only the reading rooms lowers overnight utility costs by nearly forty percent compared with opening all stacks. Security checkpoints would stay at the north entrance with badge access after 8 PM.',
      flow: ['Survey', 'Pilot plan', 'Budget review', 'Decision'],
      columns: ['No.', 'Section', 'Status'],
      rows: [
        ['01', 'Student Demand', 'Verified'],
        ['02', 'Staffing Plan', 'Drafted'],
        ['03', 'Budget Estimate', 'Pending'],
      ],
    },
  },
  {
    id: 'product-launch-plan',
    label: 'Launch checklist',
    description: 'Structured plan generated from sample voice dictation with workflow and tasks.',
    layout: 'Typewriter',
    font: 'courier',
    doc: {
      title: 'Product Launch Plan',
      intro: 'Launch checklist and owner assignments.',
      notes: 'Coordinate final QA checks before public release.',
      flow: ['Research', 'Design', 'Build', 'Launch'],
      columns: ['No.', 'Task', 'Status'],
      rows: [
        ['01', 'Landing Page', 'Drafted'],
        ['02', 'Beta Feedback', 'In progress'],
        ['03', 'Release Note', 'Planned'],
      ],
    },
  },
]

export const templateModel = {
  findAll() {
    return TEMPLATES
  },

  findById(id) {
    return TEMPLATES.find((t) => t.id === id) || null
  },
}
