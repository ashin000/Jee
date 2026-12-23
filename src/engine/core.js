// A small seeded random source keeps a day's challenge identical across devices.
export function randomSource(seed) {
  let value = 17
  for (const char of String(seed)) value = (Math.imul(value, 31) + char.charCodeAt(0)) >>> 0
  function next() {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0
    return value / 4294967296
  }
  const int = (a, b) => a + Math.floor(next() * (b - a + 1))
  const pick = (arr) => arr[int(0, arr.length - 1)]
  const shuffle = (arr) => {
    const out = [...arr]
    for (let i = out.length - 1; i > 0; i--) {
      const j = int(0, i)
      ;[out[i], out[j]] = [out[j], out[i]]
    }
    return out
  }
  return { int, pick, shuffle }
}

export const fmt = (n) =>
  (Math.sign(n) * Math.round((Math.abs(n) + Number.EPSILON * Math.abs(n)) * 100)) / 100 || 0
export const sup = (n) => [...String(n)].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('')
export const sub = (n) => [...String(n)].map((c) => '₀₁₂₃₄₅₆₇₈₉'[c]).join('')
export const problem = (text, answer, hint, steps, wrong = []) => ({ text, answer, hint, steps, wrong })
export const topic = (name, aliases, generate) => ({
  name,
  aliases: [name.toLowerCase(), ...aliases.split('|')],
  generate,
})

export function parseNumber(value) {
  const raw = String(value).trim().replaceAll('−', '-')
  const parts = raw.split('/')
  if (
    parts.length > 2 ||
    parts.some((p) => !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(p.trim()))
  )
    return null
  const result = Number(parts[0]) / Number(parts[1] ?? 1)
  return Number.isFinite(result) ? result : null
}

export function isCorrect(q, input) {
  if (q.type === 'MCQ') return String(input) === String(q.answer)
  const n = parseNumber(input)
  if (n === null) return false
  return Math.abs(n - q.answer) < 0.0050000001
}

// Every choice is distinct at the same precision used by the answer checker.
export function finish(raw, type, random) {
  const { text, hint, steps, wrong } = raw
  const answer = fmt(raw.answer)
  const options = []
  if (type === 'MCQ') {
    const delta = Number.isInteger(answer)
      ? Math.max(1, Math.round(Math.abs(answer) / 5))
      : Math.max(0.01, Math.round(Math.abs(answer) * 20) / 100)
    const factors = random.shuffle([1, -1, 2, -2, 3, -3, 4, -4])
    const candidates = [...wrong, ...factors.map((n) => answer + n * delta)]
    for (const val of candidates.map(fmt)) {
      if (options.length === 3) break
      if (val !== answer && Number.isFinite(val) && !options.includes(val)) options.push(val)
    }
    options.push(answer)
  }
  return { text, answer, hint, steps, type, options: random.shuffle(options) }
}
