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
import { generate, groqUrl, groqModel } from '../scripts/tutor.js'
import { handle, verifyStudent } from '../functions/api/jee-tutor.js'
import { generateKeyPair, SignJWT } from 'jose'

test('Groq defaults, language, bounded context and NEET subject validation', async () => {
  const biology = {
    ...item,
    subject: 'Biology',
    topic: 'Genetics',
    text: 'Which genotype is heterozygous?',
    options: ['Aa', 'AA', 'aa', 'A'],
    steps: ['Compare the two gene copies.', 'Aa carries two different alleles.'],
  }
  const body = {
    prefs: { ...prefs, subject: 'Biology', exam: 'NEET UG', language: 'Tanglish' },
    prompt: 'Genetics',
    context: 'Explain the choices',
  }
  const reply = await generate({ JEE_API_KEY: 'fixture' }, body, async (url, opts) => {
    assert.equal(url, groqUrl)
    assert.equal(opts.headers.Authorization, 'Bearer fixture')
    const payload = JSON.parse(opts.body)
    assert.equal(payload.model, groqModel)
    assert.equal(payload.response_format.type, 'json_object')
    assert.match(payload.messages[0].content, /Tanglish/)
    assert.match(payload.messages[0].content, /NEET UG/)
    assert.doesNotMatch(payload.messages[0].content, /Mathematics/)
    assert.equal(JSON.parse(payload.messages[1].content).context, body.context)
    return Response.json({ choices: [{ message: { content: wrap([biology]) } }] })
  })
  assert.equal(reply.questions[0].answer, 'Aa')
  assert.throws(() => decodeReply(wrap([biology]), { ...prefs, subject: 'All subjects' }))
  for (const patch of [{ type: 'Numerical' }, { subject: 'Mathematics' }, { language: 'invalid' }]) {
    await assert.rejects(generate({}, { ...body, prefs: { ...body.prefs, ...patch } }), /preferences/)
  }
  await assert.rejects(generate({}, { ...body, context: 'x'.repeat(4801) }), /Invalid model text/)
  await assert.rejects(
    generate({}, body, async () => new Response('secret', { status: 429 })),
    { status: 429 },
  )
})

test('hosted endpoint requires a valid verified Firebase ID token for its own project', async () => {
  const { privateKey, publicKey } = await generateKeyPair('RS256')
  const now = Math.floor(Date.now() / 1000)
  const token = async (patch) =>
    new SignJWT({ auth_time: now, email_verified: true, ...patch })
      .setProtectedHeader({ alg: 'RS256' })
      .setSubject('student')
      .setIssuer('https://securetoken.google.com/example')
      .setAudience('example')
      .setIssuedAt(now)
      .setExpirationTime(now + 3600)
      .sign(privateKey)
  const valid = await token({})
  assert.equal(await verifyStudent(valid, 'example', publicKey), 'student')
  await assert.rejects(verifyStudent(valid, 'another-project', publicKey))
  await assert.rejects(verifyStudent(await token({ email_verified: false }), 'example', publicKey))
  await assert.rejects(verifyStudent(await token({ auth_time: now + 300 }), 'example', publicKey))
  const origin = 'https://example.invalid'
  const env = { JEE_API_KEY: 'fixture', JEE_FIREBASE_PROJECT_ID: 'example' }
  let calls = 0
  const post = (headers = {}, bindings = env, body = '{}') =>
    handle(
      {
        env: bindings,
        request: new Request(origin + '/api/jee-tutor', {
          method: 'POST',
          headers: {
            origin,
            authorization: 'Bearer ' + valid,
            'Content-Type': 'application/json',
            ...headers,
          },
          body,
        }),
      },
      (jwt, proj) => verifyStudent(jwt, proj, publicKey),
      async () => {
        calls++
        if (calls > 1) throw new Error('sensitive details')
        return { message: 'ok' }
      },
    )
  assert.equal((await post({ origin: 'https://elsewhere.invalid' })).status, 403)
  assert.equal((await post({}, {})).status, 503)
  assert.equal((await post({ authorization: '' })).status, 401)
  assert.equal((await post({ authorization: 'Bearer invalid' })).status, 401)
  assert.equal(
    (await post({}, { ...env, TUTOR_LIMITER: { limit: async () => ({ success: false }) } })).status,
    429,
  )
  assert.equal((await post({}, env, 'x'.repeat(32769))).status, 413)
  assert.equal(calls, 0)
  assert.equal((await (await post()).json()).message, 'ok')
  const failure = await post()
  assert.equal(failure.status, 502)
  assert.equal(await failure.text(), '{}')
})
