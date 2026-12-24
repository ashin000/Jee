import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing'
import { readFileSync } from 'node:fs'
import { doc, setDoc, getDoc, deleteDoc } from 'firebase/firestore'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import assert from 'node:assert/strict'
const projectId = 'demo-jeegen'
assert.equal(process.env.FIRESTORE_EMULATOR_HOST, '127.0.0.1:8080', 'Run inside the Firebase emulators')
assert.equal(process.env.FIREBASE_AUTH_EMULATOR_HOST, '127.0.0.1:9099')
const env = await initializeTestEnvironment({
  projectId,
  firestore: { rules: readFileSync('firestore.rules', 'utf8') },
})
try {
  const user = (id, verified = true) =>
    env.authenticatedContext(id, { email_verified: verified }).firestore()
  const ref = (db) => doc(db, 'users/alice/records/chats_1')
  const owner = ref(user('alice'))
  await assertSucceeds(setDoc(owner, { value: '{}' }))
  await assertSucceeds(getDoc(owner))
  for (const db of [env.unauthenticatedContext().firestore(), user('alice', false), user('bob')]) {
    await assertFails(getDoc(ref(db)))
    await assertFails(setDoc(ref(db), { value: '{}' }))
    await assertFails(deleteDoc(ref(db)))
  }
  await assertFails(setDoc(owner, { value: '{}', extra: true }))
  await assertFails(setDoc(owner, { value: 3 }))
  await assertSucceeds(deleteDoc(owner))
  console.log('✓ Only the verified owner can read, write or delete records')
} finally {
  await env.cleanup()
}

Object.assign(process.env, {
  VITE_USE_EMULATORS: 'true',
  VITE_FIREBASE_PROJECT_ID: projectId,
  VITE_FIREBASE_APP_ID: '1:123:web:demo',
  VITE_FIREBASE_API_KEY: 'test-only',
  VITE_FIREBASE_AUTH_DOMAIN: projectId + '.firebaseapp.com',
})
const vite = await createServer({ server: { host: '127.0.0.1', port: 0 } })
await vite.listen()
const browser = await chromium.launch(
  process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' },
)
const auth = 'http://127.0.0.1:9099'
const email = 'practice' + Date.now() + '@example.test'
const button = (page, name) => page.getByRole('button', { name, exact: true })
const errors = []
async function login(create = false) {
  const p = await browser.newPage()
  p.on('pageerror', (e) => errors.push(e.message))
  p.setDefaultTimeout(12000)
  await p.goto(vite.resolvedUrls.local[0])
  await button(p, 'Sign in to sync').click()
  if (create) await button(p, 'New account').click()
  await p.getByLabel('Email', { exact: true }).fill(email)
  await p.getByLabel('Password', { exact: true }).fill('emulator-only')
  await button(p, create ? 'Create account' : 'Sign in').click()
  if (create) {
    await button(p, 'I verified my email').waitFor()
    let code
    for (let i = 0; i < 30 && !code; i++) {
      const res = await fetch(auth + '/emulator/v1/projects/' + projectId + '/oobCodes')
      code = (await res.json()).oobCodes.find((c) => c.email === email)?.oobCode
      if (!code) await new Promise((r) => setTimeout(r, 100))
    }
    assert.ok(code)
    const res = await fetch(auth + '/identitytoolkit.googleapis.com/v1/accounts:update?key=test-only', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ oobCode: code }),
    })
    assert.equal(res.status, 200)
    await button(p, 'I verified my email').click()
  }
  await button(p, 'Account · Synced').waitFor()
  return p
}
try {
  const first = await login(true)
  const second = await login()
  await button(first, 'NEET UG').click()
  await first.locator('.quick-card.Biology').click()
  await first.locator('.option').first().click()
  await button(first, 'Check answer').click()
  await button(first, 'Bookmark question').click()
  await button(second, 'Photosynthesis').click()
  await second.locator('.feedback').waitFor()
  await button(second, 'Remove bookmark').waitFor()
  await button(second, 'My progress').click()
  await second.getByText('1 / 10', { exact: true }).waitFor()
  await button(second, 'Close dialog').click()
  await button(second, 'Account · Synced').click()
  await button(second, 'Sign out').click()
  await button(second, 'Sign in to sync').waitFor()
  assert.equal(await second.locator('.chatlink').count(), 0)
  assert.deepEqual(errors, [])
  console.log(
    '✓ Email verification, two browser sessions, live sync of chats, results and bookmarks, guest isolation',
  )
} finally {
  await browser.close()
  await vite.close()
}
