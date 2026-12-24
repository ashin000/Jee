import { createSet, uid, titleOf, promptFor, defaults, subjectsFor } from './engine/index.js'
import { isCorrect } from './engine/core.js'

export const storageKey = 'jeegen:v1'
export const initial = {
  chats: [],
  bookmarks: [],
  attempts: [],
  active: null,
  settings: { name: 'Student', goal: 10, language: 'English', dark: false },
  filters: defaults,
}
export function loadSession(key = storageKey) {
  try {
    const data = JSON.parse(localStorage.getItem(key))
    if (
      data &&
      ['chats', 'bookmarks', 'attempts'].every((k) => Array.isArray(data[k])) &&
      data.filters &&
      data.settings
    ) {
      if (data.attempts.some((a) => !a.exam)) {
        const exams = new Map()
        for (const chat of data.chats)
          for (const turn of chat.turns) {
            for (const q of turn.questions || []) exams.set(q.id, turn.config.exam)
          }
        data.attempts = data.attempts.map((a) => ({
          ...a,
          exam: a.exam || exams.get(a.id) || 'JEE Main',
        }))
      }
      return { ...data, settings: { ...initial.settings, ...data.settings } }
    }
  } catch {
    /* Storage can be unavailable in private browsing. */
  }
  return initial
}
export function dayKey(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}

export function solvedFor(attempts, exam) {
  return attempts.filter((a) => a.result !== 'revealed' && (a.exam || 'JEE Main') === exam)
}
export function getSummary(attempts, exam = 'JEE Main') {
  const solved = solvedFor(attempts, exam)
  const correct = solved.filter((a) => a.result === 'correct').length
  const dates = new Set(solved.map((a) => a.day))
  const cursor = new Date()
  if (!dates.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1)
  let streak = 0
  while (dates.has(dayKey(cursor))) {
    streak++
    cursor.setDate(cursor.getDate() - 1)
  }
  return {
    total: solved.length,
    correct,
    streak,
    today: solved.filter((a) => a.day === dayKey()).length,
    accuracy: solved.length ? Math.round((100 * correct) / solved.length) : 0,
    subjects: subjectsFor(exam).map((name) => {
      const subset = solved.filter((a) => a.subject === name)
      return {
        name,
        correct: subset.filter((a) => a.result === 'correct').length,
        total: subset.length,
      }
    }),
  }
}

export function latestSet(chat) {
  return chat?.turns.findLast((turn) => turn.questions)
}
export function addTurn(data, turn, fresh = false) {
  const previous = !fresh && data.chats.find((c) => c.id === data.active)
  const id = previous?.id || uid()
  const chat = {
    id,
    title: previous?.title || turn.title || turn.prompt.slice(0, 65),
    turns: [...(previous?.turns || []), turn],
    updated: Date.now(),
    exam: turn.config?.exam || data.filters.exam,
    daily: previous?.daily || turn.daily,
  }
  return { ...data, active: id, chats: [chat, ...data.chats.filter((c) => c.id !== id)] }
}
export function startSet(data, config, raw = '', options = {}) {
  const id = uid()
  const previous = latestSet(data.chats.find((c) => c.id === data.active))
  const avoid = previous?.questions.map((q) => q.text)
  const questions =
    options.questions ||
    createSet(
      config,
      options.daily ? 'daily-' + config.exam + '-' + options.daily : id,
      options.daily ? [] : avoid,
    )
  return addTurn(
    { ...data, filters: config },
    {
      id,
      config,
      questions,
      index: 0,
      daily: options.daily,
      model: options.model,
      title: options.title || titleOf(config),
      prompt: raw.trim() || promptFor(config),
    },
    options.fresh,
  )
}
export function changeTurn(data, id, patch) {
  return {
    ...data,
    chats: data.chats.map((c) =>
      c.id !== data.active
        ? c
        : {
            ...c,
            updated: Date.now(),
            turns: c.turns.map((t) => (t.id !== id ? t : { ...t, ...patch })),
          },
    ),
  }
}

export function submit(data, turn, value, reveal = false) {
  const q = turn.questions[turn.index]
  if (q.result) return data
  const result = reveal ? 'revealed' : isCorrect(q, value) ? 'correct' : 'wrong'
  const questions = turn.questions.map((item) =>
    item !== q ? item : { ...q, response: value, result },
  )
  const next = changeTurn(data, turn.id, { questions, index: turn.index })
  return {
    ...next,
    attempts: [
      ...data.attempts,
      {
        id: q.id,
        exam: turn.config.exam,
        time: Date.now(),
        day: dayKey(),
        subject: q.subject,
        topic: q.topic,
        result,
      },
    ],
  }
}

export function toggleSaved(data, q, config) {
  const saved = data.bookmarks.some((b) => b.q.id === q.id)
  const bookmarks = saved
    ? data.bookmarks.filter((b) => b.q.id !== q.id)
    : [{ q, config }, ...data.bookmarks]
  return { ...data, bookmarks }
}
export function redo(data, set, questions, title) {
  const config = { ...set.config, count: Math.min(10, questions.length) }
  const copies = questions.map((q) => ({ ...q, result: undefined, response: undefined, id: uid() }))
  return startSet(data, config, title, { questions: copies, title, fresh: true, model: set.model })
}
