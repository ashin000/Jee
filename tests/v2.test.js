import test from 'node:test'
import assert from 'node:assert/strict'
import {
  defaults,
  exams,
  interpret,
  createSet,
  topicsFor,
  subjectsFor,
  levels,
} from '../src/engine/index.js'
import { isCorrect } from '../src/engine/core.js'
import { initial, getSummary, latestSet, startSet, submit, redo } from '../src/session.js'
import { finishMock, makeMock, revisionPlan, planPrompt } from '../src/study.js'
import { applyRecords, changedRecords } from '../src/records.js'

const neet = { ...defaults, exam: 'NEET UG' }
const biology = topicsFor(neet.exam).filter((t) => t.subject === 'Biology')
test('NEET has 16 chapters with 160 complete distinct Biology entries and single-answer choices', () => {
  assert.equal(biology.length, 16)
  assert.equal(new Set(biology.flatMap((t) => t.facts.map((f) => f.clue))).size, 160)
  for (const t of biology) {
    assert.deepEqual(interpret(t.name).config.topics, [t.name])
    assert.equal(interpret(t.name).config.exam, neet.exam)
    assert.ok(t.facts.every((f) => f.term && f.clue && f.why.length > 15))
    for (const difficulty of levels)
      for (let i = 0; i < 30; i++) {
        const config = { ...neet, topics: [t.name], difficulty, count: 10 }
        const questions = createSet(config, 'sample' + i)
        assert.equal(new Set(questions.map((q) => q.text)).size, 10)
        for (const q of questions) {
          assert.equal(q.type, 'MCQ')
          assert.equal(q.subject, 'Biology')
          assert.equal(new Set(q.options).size, 4)
          assert.equal(q.options.filter((o) => isCorrect(q, o)).length, 1)
          assert.ok(q.steps.length > 1 && q.hint.length > 10)
          const facts = t.facts
            .filter((f) => q.text.includes(f.clue))
            .sort((a, b) => q.text.indexOf(a.clue) - q.text.indexOf(b.clue))
          assert.equal(facts.length, levels.indexOf(difficulty) + 1)
          assert.equal(q.answer, facts.map((f) => f.term).join(' → '))
        }
      }
  }
})
test('topics, formats and stale preferences stay inside the intended exam', () => {
  const maths = interpret('JEE Advanced 2 numerical maths questions on limits').config
  const gen = interpret('5 hard MCQs on genetics', maths).config
  assert.deepEqual(gen, { ...neet, topics: ['Genetics'], difficulty: 'Hard', subject: 'Biology' })
  assert.equal(interpret('give 3 maths MCQs', gen).config.exam, 'JEE Main')
  assert.equal(interpret('NEET UG 2027 questions', maths).config.type, 'MCQ')
  assert.equal(interpret('neet maths').action, 'incompatible')
  assert.equal(interpret('JEE botany').action, 'incompatible')
  assert.equal(interpret('numerical questions', neet).action, 'mcqOnly')
  assert.equal(interpret('electrochemical cell').config.subject, 'Chemistry')
  assert.equal(interpret('5 biology questions').config.subject, 'Biology')
  assert.equal(interpret('human physiology').config.topics.length, 4)
  for (const s of ['Botany', 'Zoology']) {
    const set = interpret('10 MCQs on ' + s).config
    assert.equal(set.topics.length, 8)
    assert.ok(createSet(set).every((q) => biology.find((t) => t.name === q.topic).strand === s))
  }
  assert.throws(() => createSet({ ...neet, subject: 'Mathematics' }))
  for (const exam of exams) {
    const set = createSet({ ...neet, exam, count: 3 }, 'today')
    assert.deepEqual(
      set.map((q) => q.subject),
      subjectsFor(exam),
    )
  }
})
test('mock test balance, marking, unattempted questions, idempotent finish and retry', () => {
  for (const exam of exams)
    for (const size of [12, 24, 36])
      for (const level of levels) {
        const mock = makeMock(exam, size, 10, level, 123)
        assert.equal(mock.deadline, 600123)
        assert.equal(mock.questions.length, size)
        assert.equal(new Set(mock.questions.map((q) => q.id)).size, size)
        assert.equal(new Set(mock.questions.map((q) => q.text)).size, size)
        assert.deepEqual(
          subjectsFor(exam).map((s) => mock.questions.filter((q) => q.subject === s).length),
          exam === neet.exam ? [size / 4, size / 4, size / 2] : [size / 3, size / 3, size / 3],
        )
        const [a, b] = mock.questions
        mock.answers = { 0: a.answer, 1: b.options.find((o) => o !== b.answer) }
        const end = finishMock({ ...initial, mock })
        const turn = latestSet(end.chats[0])
        assert.equal(turn.mock.score, 3)
        assert.equal(turn.questions[2].result, 'revealed')
        assert.equal(getSummary(end.attempts, exam).total, 2)
        assert.equal(end.mock, undefined)
        assert.equal(finishMock(end), end)
        const next = redo(end, turn, turn.questions.slice(1), 'Retry')
        assert.ok(next.filters.count <= 10)
        assert.equal(next.chats[0].turns[0].questions.length, size - 1)
      }
})
test('revision difficulty adapts to recent results without mixing exams or private details', () => {
  const data = {
    ...initial,
    filters: neet,
    settings: { name: 'StudentName' },
    attempts: [
      { subject: 'Physics', topic: 'Kinematics', exam: 'JEE Main', result: 'wrong' },
      ...Array.from({ length: 4 }, () => ({
        subject: 'Biology',
        topic: 'Genetics',
        exam: neet.exam,
        result: 'wrong',
      })),
    ],
  }
  const plan = revisionPlan(data)
  assert.equal(plan.length, 7)
  assert.equal(plan[0].topic.name, 'Genetics')
  assert.equal(plan[0].difficulty, 'Easy')
  assert.ok(plan.slice(1).every((p) => !p.total))
  assert.deepEqual(new Set(plan.map((p) => p.topic.subject)), new Set(subjectsFor(neet.exam)))
  assert.ok(!planPrompt(plan).includes('StudentName'))
  assert.equal(getSummary(data.attempts, neet.exam).total, 4)
  assert.equal(getSummary(data.attempts, 'JEE Main').total, 1)
})
test('cloud records isolate navigation, merge independent chats and propagate a removal', () => {
  let a = startSet(initial, { ...neet, subject: 'Biology' })
  const b = startSet(initial, defaults)
  const turn = latestSet(a.chats[0])
  a = submit(a, turn, turn.questions[0].answer)
  const merged = applyRecords(b, changedRecords(initial, a))
  assert.equal(merged.active, b.active)
  assert.equal(merged.chats.length, 2)
  assert.equal(merged.attempts[0].result, 'correct')
  const removed = applyRecords(merged, changedRecords(a, { ...a, chats: [] }))
  assert.deepEqual(removed.chats, b.chats)
  assert.equal(removed.attempts.length, 1)
  assert.deepEqual(changedRecords(initial, { ...initial, mock: {}, filters: neet }), [])
})
