import { readFile, writeFile, chmod } from 'node:fs/promises'
import { createInterface } from 'node:readline/promises'
import { Writable } from 'node:stream'
import { groqUrl, groqModel } from './tutor.js'

if (!process.stdin.isTTY || !process.stdout.isTTY) {
  console.error('Run npm run setup in a private interactive terminal.')
  process.exit(1)
}
const file = new URL('../.env.local', import.meta.url)
const old = await readFile(file, 'utf8').catch((error) => {
  if (error.code !== 'ENOENT') throw error
  return ''
})
const muted = new Writable({
  write(_chunk, _encoding, done) {
    done()
  },
})
const terminal = createInterface({
  input: process.stdin,
  output: muted,
  terminal: true,
  historySize: 0,
})
console.log('JEEgen · Configure the local tutor for Groq. Other settings will be kept.')
process.stdout.write('Paste your Groq key (hidden) and press Enter. Leave blank to cancel. ')
let key
try {
  key = (await terminal.question('')).trim()
} finally {
  terminal.close()
  process.stdout.write('\n')
}
if (!key) process.exit(0)
if (!/^gsk_[a-zA-Z0-9_-]{12,}$/.test(key)) {
  console.error('Expected a Groq key beginning with gsk_. No settings changed.')
  process.exit(1)
}
const keep = old
  .split(/\r?\n/)
  .filter((line) => !/^\s*(?:export\s+)?(?:JEE_API_KEY|JEE_MODEL_URL|JEE_MODEL)\s*=/.test(line))
const output = keep
  .concat(['JEE_MODEL_URL=' + groqUrl, 'JEE_MODEL=' + groqModel, 'JEE_API_KEY=' + key, ''])
  .join('\n')
  .trimStart()
await writeFile(file, output, { mode: 0o600 })
if (process.platform !== 'win32') await chmod(file, 0o600)
console.log(
  'Saved to the ignored .env.local file. Start or restart npm run dev and switch on AI tutor.',
)
