import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { defaults } from '../src/engine/index.js'
import { isCorrect } from '../src/engine/core.js'
import { decodeReply, tutorPlugin } from '../scripts/tutor.js'
const item = {
  subject: 'Chemistry',
  topic: 'Oxidation',
  text: 'Which species is neutral?',
  hint: 'Check the net charge.',
  steps: ['A neutral molecule has no net charge.', 'Water is neutral.'],
  options: ['H₂O', 'Na⁺', 'Cl⁻', 'H⁺'],
  correct: 0,
}
const prefs = { ...defaults, count: 1, subject: 'Chemistry' }
const wrap = (questions) => JSON.stringify({ kind: 'questions', questions })
test('optional model accepts only complete, well-formed exercise sets', () => {
  const q = decodeReply(wrap([item]), prefs).questions[0]
  assert.ok(isCorrect(q, 'H₂O'))
  assert.ok(!isCorrect(q, 'Cl⁻'))
  for (const invalid of [
    [],
    [item, item],
    [{ ...item, subject: 'Physics' }],
    [{ ...item, correct: 4 }],
    [{ ...item, options: ['A', 'a', 'b', 'c'] }],
    [{ ...item, steps: [] }],
  ]) {
    assert.throws(() => decodeReply(wrap(invalid), prefs))
  }
  assert.throws(() => decodeReply('not json', prefs))
  const result = decodeReply(wrap([{ ...item, answer: 78.123 }]), { ...prefs, type: 'Numerical' })
  assert.equal(result.questions[0].answer, 78.12)
  assert.equal(
    decodeReply('{"kind":"explanation","text":"Examine the net charge."}', prefs).message,
    'Examine the net charge.',
  )
})

test('loopback tutor endpoint handles model replies and fails closed for invalid responses', async (t) => {
  let upstreamCalls = 0
  const upstream = createServer(async (req, res) => {
    let body = ''
    for await (const chunk of req) body += chunk
    const payload = JSON.parse(body)
    assert.equal(payload.model, 'fixture')
    assert.equal(req.headers.authorization, 'Bearer local-test-only')
    assert.equal(JSON.parse(payload.messages.at(-1).content).prompt, 'Ask one question')
    upstreamCalls++
    const content = upstreamCalls === 1 ? wrap([item]) : 'Bad output from provider'
    res.end(JSON.stringify({ choices: [{ message: { content } }] }))
  })
  const listen = async (server) => {
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
    t.after(() => server.close())
    return 'http://127.0.0.1:' + server.address().port
  }
  const host = await listen(upstream)
  const plugin = tutorPlugin(
    { JEE_MODEL_URL: host, JEE_MODEL: 'fixture', JEE_API_KEY: 'local-test-only' },
    true,
  )
  let handler
  plugin.configureServer({
    middlewares: {
      use: (_, fn) => {
        handler = fn
      },
    },
  })
  const app = await listen(createServer(handler))
  const ask = (origin) =>
    fetch(app + '/api/jee-tutor', {
      method: 'POST',
      headers: { origin, 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: 'Ask one question', prefs }),
    })
  assert.equal((await ask('http://example.org')).status, 403)
  const reply = await (await ask(app)).json()
  assert.equal(reply.questions[0].answer, 'H₂O')
  const invalid = await ask(app)
  assert.equal(invalid.status, 502)
  assert.equal(await invalid.text(), '{}')
  assert.equal(upstreamCalls, 2)
})
