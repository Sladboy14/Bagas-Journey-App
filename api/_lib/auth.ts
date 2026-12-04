import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import type { IncomingMessage, ServerResponse } from 'node:http'

export const SESSION_COOKIE_NAME = 'bagas_admin_session'
const SESSION_TTL_SECONDS = 60 * 60 * 12 // 12 jam
const MAX_BODY_BYTES = 2 * 1024 * 1024 // 2 MB

export type EnvSource = Record<string, string | undefined>

export type SessionPayload = {
  sub: string
  exp: number
}

function sha256(value: string): Buffer {
  return createHash('sha256').update(value, 'utf8').digest()
}

export function safeEqualText(a: string, b: string): boolean {
  return timingSafeEqual(sha256(a), sha256(b))
}

export function getAuthConfig(env: EnvSource = process.env): {
  configured: boolean
  username: string
  password: string
  secret: string
} {
  const password = env.ADMIN_PASSWORD?.trim() ?? ''
  const username = env.ADMIN_USERNAME?.trim() || 'admin'
  const explicitSecret = env.ADMIN_SESSION_SECRET?.trim() ?? ''
  const secret = explicitSecret || (password ? sha256(`bagas-admin-session:${password}`).toString('hex') : '')
  return {
    configured: password.length > 0,
    username,
    password,
    secret,
  }
}

function sign(encodedPayload: string, secret: string): string {
  return createHmac('sha256', secret).update(encodedPayload).digest('base64url')
}

export function createSessionToken(username: string, secret: string): string {
  const payload: SessionPayload = {
    sub: username,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  }
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')
  return `${encoded}.${sign(encoded, secret)}`
}

export function verifySessionToken(token: string, secret: string): SessionPayload | null {
  if (!secret || !token) return null
  const dotIndex = token.indexOf('.')
  if (dotIndex <= 0) return null

  const encoded = token.slice(0, dotIndex)
  const signature = token.slice(dotIndex + 1)
  if (!encoded || !signature) return null

  const expected = sign(encoded, secret)
  const sigBuf = Buffer.from(signature, 'utf8')
  const expBuf = Buffer.from(expected, 'utf8')
  if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
    return null
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as Partial<SessionPayload>
    if (typeof parsed.sub !== 'string' || typeof parsed.exp !== 'number') return null
    if (parsed.exp <= Math.floor(Date.now() / 1000)) return null
    return { sub: parsed.sub, exp: parsed.exp }
  } catch {
    return null
  }
}

export function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  if (!cookieHeader) return {}
  const result: Record<string, string> = {}
  for (const part of cookieHeader.split(';')) {
    const eqIndex = part.indexOf('=')
    if (eqIndex <= 0) continue
    const key = part.slice(0, eqIndex).trim()
    const rawValue = part.slice(eqIndex + 1).trim()
    if (!key) continue
    try {
      result[key] = decodeURIComponent(rawValue)
    } catch {
      result[key] = rawValue
    }
  }
  return result
}

export function readAdminSession(
  req: IncomingMessage,
  env: EnvSource = process.env,
): SessionPayload | null {
  const config = getAuthConfig(env)
  if (!config.configured) return null
  const cookies = parseCookies(req.headers.cookie)
  const token = cookies[SESSION_COOKIE_NAME]
  if (!token) return null
  return verifySessionToken(token, config.secret)
}

function isSecureRequest(req: IncomingMessage, env: EnvSource): boolean {
  const proto = req.headers['x-forwarded-proto']
  if (typeof proto === 'string' && proto.split(',')[0].trim() === 'https') return true
  return env.NODE_ENV === 'production' || Boolean(env.VERCEL)
}

export function buildSessionCookie(
  token: string,
  req: IncomingMessage,
  env: EnvSource = process.env,
): string {
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${SESSION_TTL_SECONDS}`,
  ]
  if (isSecureRequest(req, env)) parts.push('Secure')
  return parts.join('; ')
}

export function buildClearSessionCookie(
  req: IncomingMessage,
  env: EnvSource = process.env,
): string {
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=0',
  ]
  if (isSecureRequest(req, env)) parts.push('Secure')
  return parts.join('; ')
}

export function sendJson(res: ServerResponse, statusCode: number, body: unknown): void {
  res.statusCode = statusCode
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(body))
}

export async function readJsonBody(req: IncomingMessage): Promise<unknown> {
  const preParsed = (req as IncomingMessage & { body?: unknown }).body
  if (preParsed !== undefined) {
    if (typeof preParsed === 'string') return JSON.parse(preParsed)
    return preParsed
  }

  return await new Promise((resolve, reject) => {
    let size = 0
    const chunks: Buffer[] = []

    req.on('data', (chunk: Buffer | string) => {
      const buf = typeof chunk === 'string' ? Buffer.from(chunk, 'utf8') : chunk
      size += buf.length
      if (size > MAX_BODY_BYTES) {
        reject(new Error('Payload terlalu besar'))
        req.destroy()
        return
      }
      chunks.push(buf)
    })

    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8')
        resolve(text ? JSON.parse(text) : {})
      } catch {
        reject(new Error('Body bukan JSON yang valid'))
      }
    })

    req.on('error', (error) => reject(error))
  })
}
