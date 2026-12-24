import { createRemoteJWKSet, jwtVerify } from 'jose'
import { generate, readBody } from '../../scripts/tutor.js'

const keys = createRemoteJWKSet(
  new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'),
)
const json = (status, obj = {}) =>
  Response.json(obj, { status, headers: { 'cache-control': 'no-store' } })

export async function verifyStudent(token, project, source = keys) {
  const { payload } = await jwtVerify(token, source, {
    issuer: 'https://securetoken.google.com/' + project,
    audience: project,
    algorithms: ['RS256'],
    requiredClaims: ['sub', 'iat', 'auth_time', 'exp'],
  })
  const now = Math.floor(Date.now() / 1000)
  if (
    !payload.sub ||
    payload.sub.length > 128 ||
    !Number.isInteger(payload.iat) ||
    payload.iat > now ||
    !Number.isInteger(payload.auth_time) ||
    payload.auth_time > now ||
    payload.email_verified !== true
  ) {
    throw new Error('Verified student account required')
  }
  return payload.sub
}

// Hosted requests always require a verified Firebase identity. No browser-supplied
// model, API URL, project ID or secret is forwarded to the provider.
export async function handle({ request, env }, verify = verifyStudent, ask = generate) {
  if (request.method !== 'POST') return json(405)
  if (
    request.headers.get('origin') !== new URL(request.url).origin ||
    request.headers.get('content-type')?.split(';')[0] !== 'application/json'
  )
    return json(403)
  const project = env.JEE_FIREBASE_PROJECT_ID || env.VITE_FIREBASE_PROJECT_ID
  if (!project || !(env.JEE_API_KEY || env.GROQ_API_KEY)) return json(503)
  const token = request.headers.get('authorization')?.match(/^Bearer (\S+)$/)?.[1]
  if (!token) return json(401)
  let uid
  try {
    uid = await verify(token, project)
  } catch {
    return json(401)
  }
  if (env.TUTOR_LIMITER && !(await env.TUTOR_LIMITER.limit({ key: uid })).success) return json(429)
  let body
  try {
    body = await readBody(request, 32768)
  } catch (error) {
    return json(error instanceof RangeError ? 413 : 400)
  }
  try {
    return json(200, await ask(env, body))
  } catch (error) {
    return json(error.status === 429 ? 429 : 502)
  }
}
export const onRequest = (context) => handle(context)
