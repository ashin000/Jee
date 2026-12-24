import { createSet, defaults, subjectsFor, topicsFor, uid } from './engine/index.js'
import { isCorrect } from './engine/core.js'
import { addTurn, dayKey, solvedFor } from './session.js'

export function makeMock(exam, size, minutes, difficulty, now = Date.now()) {
  if (![12, 24, 36].includes(size) || ![10, 20, 30, 45, 60].includes(minutes))
    throw new RangeError('Invalid mock limits')
  const config = { ...defaults, exam, difficulty }
  const id = uid()
  const neet = exam === 'NEET UG'
  const perPart = size / (neet ? 4 : 3)
  const questions = []
  const pool = topicsFor(exam)
  for (const subject of subjectsFor(exam)) {
    const parts = subject === 'Biology' ? ['Botany', 'Zoology'] : [null]
    for (const part of parts) {
      let available = pool
        .filter((t) => t.subject === subject && (!part || part === t.strand))
        .map((t) => t.name)
      for (let left = perPart; left > 0;) {
        const count = Math.min(10, left)
        const group = createSet(
          { ...config, subject, count, topics: available },
          id + '-' + questions.length,
          questions.map((q) => q.text),
        )
        questions.push(...group)
        left -= count
        available = available.filter((t) => !group.some((q) => q.topic === t))
      }
    }
  }
  return {
    id,
    config,
    minutes,
    deadline: now + minutes * 60000,
    questions,
    index: 0,
    answers: {},
    flags: {},
  }
}

export function finishMock(data) {
  if (!data.mock) return data
  const { mock, ...rest } = data
  let score = 0
  const attempts = []
  const questions = mock.questions.map((q, i) => {
    const response = mock.answers[i] ?? null
    if (response === null) return { ...q, response, result: 'revealed' }
    const correct = isCorrect(q, response)
    score += correct ? 4 : -1
    const result = correct ? 'correct' : 'wrong'
    attempts.push({
      id: q.id,
      day: dayKey(),
      time: Date.now(),
      exam: mock.config.exam,
      subject: q.subject,
      topic: q.topic,
      result,
    })
    return { ...q, response, result }
  })
  const title = mock.config.exam + ' mock test'
  return addTurn(
    { ...rest, filters: mock.config, attempts: [...rest.attempts, ...attempts] },
    {
      id: mock.id,
      config: mock.config,
      prompt: `${title} · ${questions.length} questions · ${mock.minutes} min`,
      title,
      index: 0,
      questions,
      summary: true,
      mock: { score, minutes: mock.minutes },
    },
    true,
  )
}

// Prioritise recent errors. Use an unseen topic from each subject before
// adding more drills. Unknown AI topics cannot start a local worksheet.
export function revisionPlan(data) {
  const exam = data.filters.exam
  const history = solvedFor(data.attempts, exam)
  const ranked = topicsFor(exam)
    .map((topic) => {
      const recent = history
        .filter((a) => a.topic === topic.name && a.subject === topic.subject)
        .slice(-10)
      const total = recent.length
      const correct = recent.filter((a) => a.result === 'correct').length
      const accuracy = total ? correct / total : 0
      const difficulty =
        total < 2 ? 'Medium' : accuracy < 0.5 ? 'Easy' : accuracy >= 0.8 ? 'Hard' : 'Medium'
      return { topic, correct, total, difficulty, priority: total ? 1 - accuracy : 0.01 }
    })
    .sort((a, b) => b.priority - a.priority || b.total - a.total)
  const ordered = []
  const subjects = subjectsFor(exam)
  for (let day = 0; day < 7; day++) {
    const idx = ranked.findIndex((item) => item.topic.subject === subjects[day % 3])
    ordered.push(ranked.splice(idx, 1)[0])
  }
  return ordered.sort((a, b) => b.priority - a.priority)
}

export function planPrompt(plan) {
  return (
    'Write a short seven-day revision plan with one practical task per day. Recent results (correct/attempted, 0/0 means untried): ' +
    plan.map(({ topic, correct, total }) => topic.name + ' ' + correct + '/' + total).join(', ')
  )
}
