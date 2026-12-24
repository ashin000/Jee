import { biology, bioQuestion } from './biology.js'
import { physics } from './physics.js'
import { chemistry } from './chemistry.js'
import { maths } from './maths.js'
import { randomSource, finish, parseNumber } from './core.js'

import { extraPhysics, extraChemistry, extraMaths, extraVariants } from './extra.js'

const syllabus = {
  Physics: [...physics, ...extraPhysics],
  Chemistry: [...chemistry, ...extraChemistry],
  Mathematics: [...maths, ...extraMaths],
  Biology: biology,
}
export const subjects = Object.keys(syllabus)
export const topics = subjects.flatMap((subject) => syllabus[subject].map((t) => ({ ...t, subject })))
export const exams = ['JEE Main', 'JEE Advanced', 'NEET UG']
export const subjectsFor = (exam) => [
  'Physics',
  'Chemistry',
  exam === 'NEET UG' ? 'Biology' : 'Mathematics',
]
export const topicsFor = (exam) => topics.filter((t) => subjectsFor(exam).includes(t.subject))
export const levels = ['Easy', 'Medium', 'Hard']
export const defaults = {
  exam: 'JEE Main',
  subject: 'All subjects',
  topics: [],
  count: 5,
  difficulty: 'Medium',
  type: 'MCQ',
}
export const uid = () =>
  globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2) + Date.now()

export function createSet(config, seed = uid(), avoid = []) {
  const r = randomSource(seed)
  const pool = topicsFor(config.exam).filter((t) =>
    config.topics.length
      ? config.topics.includes(t.name)
      : config.subject === 'All subjects' || t.subject === config.subject,
  )
  if (
    !exams.includes(config.exam) ||
    !levels.includes(config.difficulty) ||
    !pool.length ||
    !Number.isInteger(config.count) ||
    config.count < 1 ||
    config.count > 10
  )
    throw new RangeError('Choose a topic and 1–10 questions.')
  const questions = [],
    used = new Set(),
    recent = new Set(avoid)
  const groups = [...new Set(pool.map((t) => t.subject))]
  const level = levels.indexOf(config.difficulty) + Number(config.exam === 'JEE Advanced')
  const bags = {}
  for (let i = 0; i < config.count; i++) {
    const subject = groups[i % groups.length]
    if (!bags[subject]?.length) bags[subject] = r.shuffle(pool.filter((t) => t.subject === subject))
    const t = bags[subject].pop()
    if (subject === 'Biology') {
      if (!bags[t.name]?.length) {
        bags[t.name] = r.shuffle(t.facts.map((_, idx) => idx))
        // Prefer new recall prompts when generating a follow-up on a single chapter.
        if (!level)
          bags[t.name].sort(
            (a, b) =>
              Number(recent.has('Which term fits this description? ' + t.facts[b].clue)) -
              Number(recent.has('Which term fits this description? ' + t.facts[a].clue)),
          )
      }
      const item = bioQuestion(t, r, level, bags[t.name].pop())
      questions.push({ ...item, type: 'MCQ', id: seed + '-' + i, subject, topic: t.name })
      continue
    }
    let problem
    const repeat = questions.filter((p) => p.topic === t.name).length
    // Interleave a related variant for longer single-topic sets.
    const levelsForSet = [
      [0, 1, 0],
      [1, 2, 0],
      [2, 1, 3],
      [3, 2, 3],
    ]
    const variant = levelsForSet[level][repeat % 3]
    const additional = extraVariants[t.name]
    for (let j = 0; j < 200; j++) {
      problem =
        additional && repeat % 2 ? additional(r, level, repeat % 4 === 3) : t.generate(r, variant)
      if (!used.has(problem.text) && (j > 35 || !recent.has(problem.text))) break
    }
    if (used.has(problem.text)) throw new Error('Could not make a distinct set. Try a smaller count.')
    const type =
      config.exam === 'NEET UG'
        ? 'MCQ'
        : config.type === 'Mixed'
          ? i % 2
            ? 'Numerical'
            : 'MCQ'
          : config.type
    questions.push({ ...finish(problem, type, r), id: seed + '-' + i, subject, topic: t.name })
    used.add(problem.text)
  }
  return questions
}

export function titleOf(config) {
  return config.topics.length > 2
    ? config.subject === 'All subjects'
      ? 'Mixed topics'
      : config.subject + ' mix'
    : config.topics.length
      ? config.topics.join(' & ')
      : config.subject === 'All subjects'
        ? 'Mixed practice'
        : config.subject + ' practice'
}

export function promptFor(c) {
  const label =
    c.type === 'MCQ' ? 'MCQ' : c.type === 'Numerical' ? 'numerical question' : 'mixed question'
  const on =
    c.topics.length > 4
      ? ' on the selected topics'
      : c.topics.length
        ? ` on ${c.topics.join(' and ')}`
        : c.subject === 'All subjects'
          ? ' across all subjects'
          : ` in ${c.subject}`
  return `Generate ${c.count} ${c.difficulty.toLowerCase()} ${label}${c.count === 1 ? '' : 's'}${on}.`
}

const normal = (text) =>
  text
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
const subjectNames = {
  Physics: ['physics', 'phy', 'physical science'],
  Chemistry: ['chemistry', 'chem'],
  Biology: ['biology', 'bio'],
  Mathematics: ['mathematics', 'maths', 'math'],
}
const groups = {
  botany: biology.filter((t) => t.strand === 'Botany').map((t) => t.name),
  zoology: biology.filter((t) => t.strand === 'Zoology').map((t) => t.name),
  'human physiology': [
    'Human Circulation',
    'Breathing & Gas Exchange',
    'Excretion',
    'Neural & Hormonal Control',
  ],
  'plant physiology': ['Plant Growth', 'Photosynthesis'],
  'genetics and evolution': ['Genetics', 'Evolution'],
  mechanics: [
    'Kinematics',
    'Projectile Motion',
    'Laws of Motion',
    'Work, Energy & Power',
    'Rotational Motion',
  ],
  calculus: ['Differentiation', 'Definite Integrals', 'Limits', 'Differential Equations'],
  algebra: ['Quadratic Equations', 'Complex Numbers', 'Matrices & Determinants', 'Sequences & Series'],
  'physical chemistry': [
    'Mole Concept',
    'Chemical Equilibrium',
    'Chemical Kinetics',
    'Solutions',
    'Electrochemistry',
    'Ionic Equilibrium',
    'Chemical Thermodynamics',
  ],
  'inorganic chemistry': [
    'Chemical Bonding',
    'Atomic Structure',
    'Coordination Compounds',
    'Periodic Table',
  ],
}
const words = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']

export function interpret(input, current = defaults, active = false) {
  const raw = input.trim()
  const clean = normal(raw)
    .replace(/^(?:can you |could you |please )+/, '')
    .replace(/ please$/, '')
  const has = (key) => (' ' + clean + ' ').includes(' ' + normal(key) + ' ')
  if (!raw) return { config: current }
  if (
    /^(hi|hello|hey|help|how does this work|how to use|what can you do|hey there|start|vanakkam)$/.test(
      clean,
    )
  )
    return { action: 'help' }
  if (
    /^(?:show |browse |list |open )?(?:all |available )?(?:topics|chapters|syllabus|library|topic library)$/.test(
      clean,
    )
  )
    return { action: 'topics' }
  if (
    !active &&
    /^(?:hint|explain|answer|show answer|solution|next|previous|give me a hint)$/.test(clean)
  )
    return { action: 'help' }
  if (active) {
    if (
      /^(?:please )?(?:can you |give me |show me |i need |give |show |get )*(?:a |the |some )?(?:hint|clue|hints|help me)(?: please)?$/.test(
        clean,
      )
    )
      return { action: 'hint' }
    if (
      /^(?:please )?(?:explain|solve|solution|answer|why|how to solve|show solution|show me the solution|show answer|reveal|what is the answer|give solution|give me the answer|step by step)(?: (?:to |for )?(?:this|it|question|q|the question|the solution|the answer|answer|step by step|please|in detail))*\s*(\d+)?$/.test(
        clean,
      )
    )
      return { action: 'solution', number: Number(clean.match(/(\d+)$/)?.[1]) || null }
    if (/^(next|skip|previous|prev|back)( question)?$/.test(clean))
      return { action: /prev|back/.test(clean) ? 'previous' : 'next' }
    if (/^(?:go to )?(?:q|question) ?\d+$/.test(clean))
      return { action: 'go', number: Number(clean.match(/\d+/)[0]) }
    const answer = raw
      .replace(
        /^(?:(?:my |the )?answer(?: is)?|option|ans|i choose|i think(?: it is)?)\s*[:=]?\s*/i,
        '',
      )
      .trim()
    if (/^[a-d]$/i.test(answer) || parseNumber(answer) !== null) return { action: 'answer', answer }
  }
  if (/\b(?:pyqs?|previous year|past papers?|official papers?|real papers?)\b/.test(clean))
    return { action: 'original' }
  const c = { ...current }
  const namedSubjects = subjects.filter((s) => subjectNames[s].some(has))
  const mixed = [
    'all subjects',
    'mixed subjects',
    'pcm',
    'pcb',
    'all three',
    'random topics',
    'mixed practice',
    'mix of subjects',
  ].some(has)
  const advanced = has('advanced') || has('advance')
  if (advanced) c.exam = 'JEE Advanced'
  else if (has('main') || has('mains')) c.exam = 'JEE Main'
  const level = levels.find((l) => has(l))
  if (level) c.difficulty = level
  else if (
    ['harder', 'tougher', 'tough', 'difficult', 'challenging', 'challenge', 'high level'].some(has)
  )
    c.difficulty = 'Hard'
  else if (['easier', 'simpler', 'beginner', 'simple', 'basic'].some(has)) c.difficulty = 'Easy'
  else if (['moderate', 'medium level'].some(has)) c.difficulty = 'Medium'
  const numerical = /\b(numeric|numerical|integers?|numericals?|number type|nat)\b/.test(clean)
  const mcq = /\b(mcqs?|multiple choice|options?|single correct)\b/.test(clean)
  if ((numerical && mcq) || has('mixed format') || has('mixed questions')) c.type = 'Mixed'
  else if (numerical) c.type = 'Numerical'
  else if (mcq) c.type = 'MCQ'
  const countPhrase = clean
    .replace(/\b(?:class|grade|chapter|standard) \d+\b/g, ' ')
    .replace(/\b(?:jee|neet)(?: ug)? 20\d\d\b/g, ' ')
    .replace(/\b(zero|one|two|three|four|five|six|seven|eight|nine|ten)\b/g, (word) =>
      String(words.indexOf(word)),
    )
  const countMatch =
    countPhrase.match(/\b(\d+)\s*(?:questions?|qs?|mcqs?|problems?|numericals?|more|sums?)\b/) ||
    countPhrase.match(/\b(\d+)\b(?!\s*(?:th|st|nd|rd|marks?|class|grade))/)
  if (countMatch) {
    c.count = Number(countMatch[1])
    if (c.count < 1 || c.count > 10) return { action: 'count' }
  } else if (has('a question') || has('an mcq') || has('a problem') || has('another one')) c.count = 1

  // Prefer the specific phrase over an overlapping single word (e.g. ionic equilibrium).
  const candidates = topics.flatMap((t) =>
    t.aliases.filter((a) => has(a)).map((alias) => ({ alias: normal(alias), t })),
  )
  const matches = candidates.filter(({ alias, t }) => {
    if (
      alias === 'solutions' &&
      !/\b(?:on|from|chapter|about) solutions\b/.test(clean) &&
      /\b(?:with|and|provide|include|show|detailed|step by step) solutions\b/.test(clean)
    )
      return false
    if (alias === 'thermodynamics' && has('chemical thermodynamics')) return false
    if (alias === 'thermodynamics')
      return (
        (namedSubjects.includes('Chemistry') ||
          (!namedSubjects.length && c.subject === 'Chemistry')) ===
        (t.subject === 'Chemistry')
      )
    return !candidates.some(
      (other) => other.alias !== alias && (' ' + other.alias + ' ').includes(' ' + alias + ' '),
    )
  })
  let requested = [...new Set(matches.map((m) => m.t.name))]
  if (!requested.length)
    requested = Object.entries(groups)
      .filter(([key]) => has(key))
      .flatMap(([, values]) => values)
  const mentions = (name) => namedSubjects.includes(name) || matches.some((m) => m.t.subject === name)
  const neet =
    has('neet') ||
    has('pcb') ||
    has('botany') ||
    has('zoology') ||
    mentions('Biology') ||
    biology.some((t) => requested.includes(t.name))
  const jee = has('jee') || has('pcm') || mentions('Mathematics')
  if (neet && jee) return { action: 'incompatible' }
  if (neet) c.exam = 'NEET UG'
  else if (jee && c.exam === 'NEET UG') c.exam = 'JEE Main'
  if (c.exam !== current.exam) {
    c.topics = []
    c.subject = 'All subjects'
  }
  if (c.exam === 'NEET UG') {
    if (numerical) return { action: 'mcqOnly' }
    c.type = 'MCQ'
  }
  if (requested.length) {
    c.topics = requested
    const distinct = new Set(topics.filter((t) => requested.includes(t.name)).map((t) => t.subject))
    c.subject = distinct.size === 1 ? [...distinct][0] : 'All subjects'
  } else if (mixed || namedSubjects.length) {
    c.subject = mixed || namedSubjects.length !== 1 ? 'All subjects' : namedSubjects[0]
    c.topics =
      !mixed && namedSubjects.length === 2
        ? topics.filter((t) => namedSubjects.includes(t.subject)).map((t) => t.name)
        : []
  }

  // Unknown topic names should never silently produce an unrelated worksheet.
  if (!requested.length) {
    const rest = countPhrase
      .replace(
        /\b(please|generate|prepare|give|set|can|you|me|i|need|want|a|an|the|in|from|of|for|with|on|and|about|at|practice|class|grade|help|test|my|mini|quiz|ask|create|make|show|us|try|it|some|like|new|another|again|repeat|continue|similar|same|this|random|surprise|more|mixed|all|three|subjects?|topics?|format|problems?|questions?|sums?|mcqs?|qs?|numericals?|numeric|options?|integer|type|answers?|multiple|choice|solutions?|detailed|step|by|jee|mains?|advance|advanced|exam|style|level|physics|chemistry|phy|chem|maths?|mathematics|pcm|pcb|biology|bio|neet|ug|easy|simpler|simple|easier|basic|beginner|medium|moderate|hard|harder|tough|difficult|tougher|challenge|challenging|high|kudu|pannu|la|venum|kudunga|oru|enakku|ennaku|ku|questionsum|mari|\d+)\b/g,
        '',
      )
      .trim()
    if (rest || !clean) return { action: 'unknown', subject: c.subject }
  }
  return { config: c }
}
