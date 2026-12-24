// End-to-end loopback integration. Only a local fixture receives prompts.
import { chromium } from 'playwright-core'
import { createServer } from 'node:http'
import { createServer as startVite } from 'vite'
import assert from 'node:assert/strict'
const calls = []
const one = {
  subject: 'Biology',
  topic: 'Genetics',
  text: 'Which genotype is heterozygous?',
  hint: 'Compare the alleles.',
  steps: ['Look for two different alleles.', 'Aa contains A and a.'],
  options: ['Aa', 'AA', 'aa', 'A'],
  correct: 0,
}
const provider = createServer(async (req, res) => {
  let input = ''
  for await (const part of req) input += part
  const payload = JSON.parse(input)
  const { messages } = payload
  calls.push({ auth: req.headers.authorization, messages, ...JSON.parse(messages[1].content) })
  if (calls.length === 4) {
    res.writeHead(429).end('private provider diagnostic')
    return
  }
  if (calls.length === 5) {
    res.on('close', () => res.end())
    return
  }
  const answer =
    calls.length === 1
      ? { kind: 'questions', questions: [one] }
      : {
          kind: 'explanation',
          text: calls.length === 2 ? 'Rendu alleles different.' : 'Day 1. Revise Genetics.',
        }
  res.end(JSON.stringify({ choices: [{ message: { content: JSON.stringify(answer) } }] }))
})
await new Promise((resolve) => provider.listen(0, '127.0.0.1', resolve))
Object.assign(process.env, {
  JEE_MODEL_URL: 'http://127.0.0.1:' + provider.address().port,
  JEE_MODEL: 'fixture',
  JEE_API_KEY: 'fixture-server-only',
  VITE_FIREBASE_API_KEY: '',
})
const server = await startVite({ server: { host: '127.0.0.1', port: 0 } })
await server.listen()
const browser = await chromium.launch(
  process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' },
)
try {
  const page = await browser.newPage({ viewport: { width: 375, height: 810 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.setDefaultTimeout(9000)
  const click = (name) => page.getByRole('button', { name, exact: true }).click()
  const ask = async (text) => {
    const prompt = page.locator('textarea')
    await prompt.fill(text)
    await prompt.press('Enter')
  }
  await page.goto(server.resolvedUrls.local[0])
  await click('AI tutor')
  await page.getByLabel('Tutor language').selectOption('Tanglish')
  await ask('1 NEET MCQ on genetics')
  await page.getByText(one.text, { exact: true }).waitFor()
  assert.equal(calls[0].auth, 'Bearer fixture-server-only')
  assert.match(calls[0].messages[0].content, /Tanglish/)
  await ask('Why is the first choice correct?')
  await page.getByText('Rendu alleles different.').waitFor()
  assert.match(calls[1].context, /heterozygous/)
  await click('Open sidebar')
  await click('Revision plan')
  await click('Ask AI for a study plan')
  await page.getByText('Day 1. Revise Genetics.').waitFor()
  assert.equal(calls[2].context, '')
  assert.match(calls[2].prompt, /seven-day/)
  await ask('2 NEET MCQs on genetics')
  await page.getByText('AI usage limit reached. Using offline practice.').waitFor()
  assert.equal(await page.locator('.option').count(), 4)
  assert.doesNotMatch(await page.content(), /fixture-server-only|private provider diagnostic/)
  await click('AI tutor')
  await ask('What is an allele?')
  await click('Stop AI response')
  await page.locator('textarea:enabled').waitFor()
  assert.deepEqual(errors, [])
  console.log(
    '✓ Tutor, language, Biology, follow-up, separate revision prompt, quota fallback and cancel',
  )
} finally {
  await browser.close()
  await server.close()
  provider.closeAllConnections()
  provider.close()
}
