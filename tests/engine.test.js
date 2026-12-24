import test from 'node:test'
import assert from 'node:assert/strict'
import {
  topics,
  topicsFor,
  defaults,
  subjectsFor,
  interpret,
  createSet,
  levels,
} from '../src/engine/index.js'
import { parseNumber, isCorrect, fmt } from '../src/engine/core.js'
import {
  initial,
  startSet,
  changeTurn,
  submit,
  redo,
  latestSet,
  getSummary,
  toggleSaved,
} from '../src/session.js'

test('all topic labels and modes produce valid distinct sets with checkable answers', () => {
  for (const t of topicsFor('JEE Main')) {
    assert.deepEqual(interpret(t.name).config?.topics, [t.name], t.name)
    for (const exam of ['JEE Main', 'JEE Advanced'])
      for (const difficulty of levels) {
        for (let seed = 0; seed < 30; seed++) {
          const prefs = {
            ...defaults,
            topics: [t.name],
            count: 10,
            exam,
            difficulty,
            type: seed % 2 ? 'Mixed' : 'MCQ',
          }
          const set = createSet(prefs, seed)
          assert.equal(set.length, 10)
          assert.equal(new Set(set.map((q) => q.text)).size, 10)
          for (const [index, q] of set.entries()) {
            assert.equal(q.topic, t.name)
            assert.ok(q.steps.length >= 2 && q.hint.length > 10, q.text)
            assert.ok(Number.isFinite(q.answer))
            assert.doesNotMatch(
              [q.text, q.hint, ...q.steps].join(' '),
              /NaN|undefined|Infinity|#\{|\[object Object\]|\d\.\d{8,}/,
            )
            assert.ok(isCorrect(q, q.answer))
            assert.equal(isCorrect(q, ''), false)
            assert.equal(isCorrect(q, q.answer + 1), false)
            if (seed % 2 && index % 2) {
              assert.equal(q.type, 'Numerical')
              assert.equal(q.options.length, 0)
            } else {
              assert.equal(q.type, 'MCQ')
              assert.equal(q.options.length, 4)
              assert.equal(new Set(q.options).size, 4)
              assert.ok(q.options.every(Number.isFinite))
              assert.equal(q.options.filter((v) => isCorrect(q, v)).length, 1)
            }
          }
        }
      }
  }
})

test('independent checks on representative physical, chemical and mathematical results', () => {
  const lower = { int: (a) => a, pick: (arr) => arr[0] }
  const result = (name, d) => topics.find((t) => t.name === name).generate(lower, d).answer
  assert.equal(result('Kinematics', 1), 3.5)
  assert.equal(result('Projectile Motion', 1), 12)
  assert.equal(result('Rotational Motion', 1), 1)
  assert.equal(result('Laws of Motion', 2), 38 / 6)
  assert.equal(result('Capacitance', 3), 4.5)
  assert.equal(result('Chemical Bonding', 0), 8)
  assert.equal(result('Mole Concept', 1), 4 / 3)
  assert.equal(result('Solutions', 1), 0.2)
  assert.equal(result('Chemical Kinetics', 1), 1)
  assert.equal(result('Ionic Equilibrium', 0), 4)
  assert.equal(result('Trigonometry', 1), 1)
  assert.equal(result('Quadratic Equations', 3), 4.5)
  assert.equal(result('Definite Integrals', 3), 27 / 24)
  assert.equal(result('Binomial Theorem', 3), -10)
  assert.equal(result('Complex Numbers', 2), -0.5)
  assert.equal(result('Probability', 2), 20)
  assert.equal(result('Vector Algebra', 1), 3)
})

test('topic, exam, number and format preferences override the current chat locally', () => {
  const first = interpret(
    'Give me five JEE Advanced numerical questions on Kinematics with solutions',
  ).config
  assert.deepEqual(first, {
    ...defaults,
    count: 5,
    subject: 'Physics',
    topics: ['Kinematics'],
    type: 'Numerical',
    exam: 'JEE Advanced',
  })
  const next = interpret('make it harder', first, true).config
  assert.deepEqual(next, { ...first, difficulty: 'Hard' })
  const other = interpret('two easy math MCQs', next, true).config
  assert.deepEqual(other, {
    ...defaults,
    subject: 'Mathematics',
    count: 2,
    difficulty: 'Easy',
    exam: first.exam,
  })
  assert.deepEqual(interpret('JEE Main chemistry thermodynamics').config.topics, [
    'Chemical Thermodynamics',
  ])
  assert.deepEqual(interpret('Ionic equilibrium').config.topics, ['Ionic Equilibrium'])
  assert.deepEqual(interpret('class 12 maths generate 3 MCQs on calculus').config.count, 3)
  assert.equal(interpret('10 previous year questions').action, 'original')
  assert.equal(interpret('25 questions').action, 'count')
  assert.equal(interpret('a question on world capitals').action, 'unknown')
  assert.equal(interpret('5 q on chemistry with solutions').config.topics.length, 0)
  assert.equal(interpret('make 3 mcqs on current electricity', first, true).config.count, 3)
  assert.deepEqual(interpret('can you explain question 2?', first, true), {
    action: 'solution',
    number: 2,
  })
  for (const [prompt, action] of [
    ['hint', 'hint'],
    ['previous', 'previous'],
    ['next', 'next'],
    ['B', 'answer'],
    ['3/2', 'answer'],
    ['my answer is 4', 'answer'],
    ['more like this', undefined],
  ])
    assert.equal(interpret(prompt, first, true).action, action)
})

test('daily challenge is stable, balanced and varies by date', () => {
  const config = { ...defaults, count: 3 }
  const set = createSet(config, 'daily-2027-05-01')
  assert.deepEqual(set, createSet(config, 'daily-2027-05-01'))
  assert.notDeepEqual(
    set.map((q) => q.text),
    createSet(config, 'daily-2027-05-02').map((q) => q.text),
  )
  assert.deepEqual(
    set.map((q) => q.subject),
    subjectsFor('JEE Main'),
  )
  assert.throws(() => createSet({ ...config, count: 0 }), RangeError)
})

test('numeric inputs support fractions, scientific notation and signed values', () => {
  assert.equal(parseNumber('3 / 4'), 0.75)
  assert.equal(parseNumber('−1.25e-1'), -0.125)
  for (const bad of [
    null,
    undefined,
    '',
    ' ',
    'junk',
    '1/0',
    'NaN',
    'Infinity',
    '1 + 2',
    '1/2/3',
    '0x20',
    '2e500',
  ])
    assert.equal(parseNumber(bad), null)
  assert.equal(isCorrect({ type: 'Numerical', answer: 0.33 }, '1/3'), true)
  assert.equal(isCorrect({ type: 'Numerical', answer: 0.33 }, '0.34'), false)
  assert.equal(isCorrect({ type: 'Numerical', answer: 0 }, ''), false)
  assert.equal(fmt(1.005), 1.01)
  assert.equal(fmt(-0.125), -0.13)
})

test('answers are final, skipped solutions do not inflate progress, retry creates a fresh copy', () => {
  let data = startSet(initial, { ...defaults, count: 3 })
  const turn = () => latestSet(data.chats[0])
  const first = turn().questions[0]
  data = toggleSaved(data, first, defaults)
  data = submit(data, turn(), first.answer)
  data = submit(data, turn(), first.answer + 1)
  assert.equal(turn().questions[0].result, 'correct')
  data = changeTurn(data, turn().id, { index: 1 })
  data = submit(data, turn(), null, true)
  data = changeTurn(data, turn().id, { index: 2 })
  data = submit(data, turn(), turn().questions[2].answer + 1)
  assert.equal(data.attempts.length, 3)
  const summary = getSummary(data.attempts)
  assert.equal(summary.total, 2)
  assert.equal(summary.accuracy, 50)
  assert.equal(summary.today, 2)
  data = redo(data, turn(), [turn().questions[0]], 'Retry')
  assert.equal(data.chats.length, 2)
  assert.equal(turn().questions[0].result, undefined)
  assert.notEqual(turn().questions[0].id, first.id)
  data = toggleSaved(data, first, defaults)
  assert.equal(data.bookmarks.length, 0)
})
