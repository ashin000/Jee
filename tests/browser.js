import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
const browser = await chromium.launch(
  process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' },
)
async function run(browser) {
  const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } })
  const base = server.resolvedUrls.local[0]
  const errors = []
  try {
    const page = await browser.newPage({
      viewport: { width: 1366, height: 768 },
      reducedMotion: 'reduce',
    })
    page.setDefaultTimeout(3500)
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text())
    })
    const text = (t) => page.getByText(t, { exact: true })
    const button = (name) => page.getByRole('button', { name, exact: true })
    const prompt = page.getByRole('textbox', { name: 'Ask for JEE questions' })
    const ask = async (value) => {
      await prompt.fill(value)
      await prompt.press('Enter')
    }
    const click = async (name) => button(name).click()
    const state = async () => page.evaluate(() => JSON.parse(localStorage.getItem('jeegen:v1')))
    const last = async () => (await state()).chats[0].turns.at(-1)
    const layout = async () => {
      const issues = await page.evaluate(() =>
        [
          ...document.querySelectorAll(
            'body,main,.welcome,.feed,.composer,.dock,.controls,.dialog-inner,.quick-card,.practice,.answers,.numeric,.q-actions',
          ),
        ]
          .filter((el) => el.scrollWidth > el.clientWidth + 2)
          .map((el) => [el.className, el.clientWidth, el.scrollWidth]),
      )
      assert.deepEqual(issues, [])
    }
    await page.goto(base)
    await text('Quick practice').waitFor()
    await page.evaluate(() => document.fonts.ready)
    assert.equal(await page.locator('.quick-card').count(), 3)
    for (const width of [320, 360, 375, 393, 430, 540, 701, 768, 900, 920, 1024, 1280, 1440]) {
      await page.setViewportSize({ width, height: width < 701 ? 820 : 768 })
      await layout()
    }
    console.log('✓ Responsive home across 13 viewport widths')
    await click('Shuffle')
    await click('Close sidebar')
    await click('Open sidebar')
    await click('Dark mode')
    await click('Profile and settings')
    await page.getByLabel('Display name').fill('Learner')
    await page.getByLabel('Daily question goal').fill('5')
    await click('Save changes')
    await page.reload()
    await text('Learner').waitFor()
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark')
    await click('Light mode')
    await click('JEE Advanced')
    await click('Subject, All subjects')
    await click('Mathematics')
    await click('Difficulty, Medium')
    await click('Hard')
    await click('Question type, MCQ')
    await click('Numerical')
    await click('Questions per set, 5 Qs')
    await click('2')
    await click('Generate questions')
    await text('Mathematics practice').first().waitFor()
    await page.locator('.numeric input').waitFor()
    const set = await last()
    assert.equal(set.config.exam, 'JEE Advanced')
    assert.equal(set.config.count, 2)
    assert.equal(set.config.difficulty, 'Hard')
    await click('Hint')
    await page.locator('.hint').waitFor()
    await click('Bookmark question')
    await page.locator('.numeric input').fill(String(set.questions[0].answer))
    await click('Check answer')
    await text('Correct!').waitFor()
    await click('View solution')
    await text('Step-by-step solution').waitFor()
    await click('Next question')
    await click('Show solution')
    await click('View results')
    await text('1 correct · 0 incorrect · 1 revealed').waitFor()
    await click('Retry missed')
    await page.locator('.numeric input').waitFor()
    assert.equal((await last()).questions.length, 1)
    await page.locator('nav button').filter({ hasText: 'Bookmarks' }).click()
    await text('View solution').click()
    await click('Practice again')
    await page.locator('.numeric input').waitFor()
    await click('My progress')
    await text('100%').waitFor()
    await click('Close dialog')
    console.log(
      '✓ Filters, settings, hints, grading, solution, retry, bookmark, progress and persistence',
    )
    await click('New chat')
    await ask('3 MCQs on chemical kinetics')
    await page.locator('.option').first().waitFor()
    await ask('hint')
    await page.locator('.hint').waitFor()
    await ask('B')
    await page.locator('.feedback').waitFor()
    await ask('explain question 2')
    await text('Answer revealed').waitFor()
    assert.equal((await last()).questions[1].result, 'revealed')
    await ask('next')
    await button('Question 3').waitFor()
    await ask('make it harder')
    await page.locator('.compact').waitFor()
    assert.equal((await last()).config.difficulty, 'Hard')
    assert.deepEqual((await last()).config.topics, ['Chemical Kinetics'])
    await page.reload()
    await page.locator('.compact').waitFor()
    await ask('5 MCQs on world history')
    await text(
      'I couldn’t match that request to a practice topic. Pick a chapter below, or try “5 hard MCQs on probability”.',
    ).waitFor()
    await page.keyboard.press('Control+k')
    await page
      .getByRole('searchbox')
      .or(page.getByRole('textbox', { name: 'Search', exact: true }))
      .fill('Kinetics')
    await page.locator('dialog .list-row').first().click()
    await page.locator('.chatlink.current .icon').click()
    await click('Delete chat')
    await text('Quick practice').waitFor()
    console.log('✓ Multi-turn commands, contextual follow-up, chat search, reload and deletion')
    await page.setViewportSize({ width: 360, height: 800 })
    await click('Open sidebar')
    await click('Topic library')
    await page.getByRole('textbox', { name: 'Search', exact: true }).fill('Differential Equations')
    await click('Differential Equations')
    await page.locator('.option').first().waitFor()
    await click('Question type, MCQ')
    await click('Numerical')
    await click('Questions per set, 5 Qs')
    await click('10')
    await click('Generate questions')
    await page.locator('.numeric').waitFor()
    for (const width of [320, 360, 393, 414, 545, 700, 768, 901, 1024, 1366]) {
      await page.setViewportSize({ width, height: 800 })
      await layout()
    }
    await click('Daily challenge 3 questions · 3 subjects')
    await page.locator('.option').first().waitFor()
    await page.locator('.option').first().click()
    await click('Check answer')
    await click('Next question')
    await page.locator('.numeric').waitFor()
    await click('New chat')
    await click('Daily challenge 1 of 3 complete')
    await page.locator('.numeric').waitFor()
    await page.evaluate(() => {
      window.print = () => {
        window.printDetails = [
          document.querySelectorAll('.print section').length,
          document.querySelector('.print h2')?.textContent,
        ]
      }
    })
    await click('Print or save practice set as PDF')
    assert.deepEqual(await page.evaluate(() => window.printDetails), [6, 'Solutions'])
    console.log('✓ Topic library, ten-question layouts, daily resumption and print content')
    await click('NEET UG')
    await text('Photosynthesis').waitFor()
    await click('Subject, All subjects')
    assert.equal(await button('Mathematics').count(), 0)
    await click('Biology')
    await click('Topic library')
    await page.getByRole('textbox', { name: 'Search', exact: true }).fill('Botany')
    assert.equal(await page.locator('dialog .list-row').count(), 8)
    await page.locator('dialog .list-row').filter({ hasText: 'Photosynthesis' }).click()
    await page.locator('.answers.stack').waitFor()
    const bio = await last()
    assert.ok(bio.questions.every((q) => q.subject === 'Biology' && q.type === 'MCQ'))
    const first = bio.questions[0]
    await page.locator('.option').nth(first.options.indexOf(first.answer)).click()
    await click('Check answer')
    await text('Correct!').waitFor()
    await click('View solution')
    await text('Step-by-step solution').waitFor()
    for (const width of [320, 360, 390, 540, 720, 920, 1366]) {
      await page.setViewportSize({ width, height: 800 })
      await layout()
    }
    await click('New chat')
    await click('Daily challenge 3 questions · 3 subjects')
    await page.locator('.option').first().waitFor()
    assert.deepEqual(
      (await last()).questions.map((q) => q.subject),
      ['Physics', 'Chemistry', 'Biology'],
    )
    await click('My progress')
    await text('1 / 5').waitFor()
    await click('Open revision plan')
    assert.equal(await page.locator('.plan button').count(), 7)
    await page.locator('.plan button').first().click()
    await page.locator('.option').first().waitFor()
    assert.equal((await last()).config.count, 5)
    await click('Mock test')
    await click('Start test')
    await page.locator('.mock').waitFor()
    const { mock } = await state()
    const q = mock.questions[0]
    await page.locator('.mock .option').nth(q.options.indexOf(q.answer)).click()
    await click('Flag')
    await click('Next')
    await page.locator('.mock .option').first().click()
    await click('Clear')
    await page.reload()
    await button('Question 1, answered, flagged').waitFor()
    assert.equal((await state()).mock.deadline, mock.deadline)
    await click('Question 8')
    await page.setViewportSize({ width: 360, height: 800 })
    await layout()
    await click('Finish test')
    await click('Submit test')
    await text('4/48').waitFor()
    await text('1 correct · 0 incorrect · 11 skipped').waitFor()
    await click('Retry missed')
    await page.locator('.answers').waitFor()
    assert.equal((await last()).questions.length, 11)
    await click('Open sidebar')
    await click('Mock test')
    await click('Start test')
    await page.locator('.mock').waitFor()
    await page.evaluate(() => {
      const s = JSON.parse(localStorage.getItem('jeegen:v1'))
      s.mock.deadline = Date.now() - 1000
      localStorage.setItem('jeegen:v1', JSON.stringify(s))
    })
    await page.reload()
    await text('0/48').waitFor()
    assert.equal((await state()).mock, undefined)
    console.log(
      '✓ NEET Biology, separate goals, revision, timed mock, flags, resume, marks, retry and expiry',
    )
    await page.context().setOffline(true)
    await page.goto(pathToFileURL(resolve('release/JEEgen.html')).href)
    await text('Quick practice').waitFor()
    await page.evaluate(() => document.fonts.ready)
    assert.equal(
      await page.evaluate(() => Array.from(document.images).every((img) => img.naturalWidth > 0)),
      true,
    )
    await click('NEET UG')
    await page.locator('.quick-card.Biology').click()
    await page.locator('.option').first().click()
    await click('Check answer')
    await page.locator('.feedback').waitFor()
    console.log('✓ Standalone file works in Chromium with the network disabled')
    assert.deepEqual(errors, [])
  } finally {
    server.httpServer.close()
    await browser.close()
  }
}
await run(browser)
