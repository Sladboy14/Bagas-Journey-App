import type { IncomingMessage, ServerResponse } from 'node:http'
import { ProjectsSchema, ResumeSchema } from '../../src/lib/schema.ts'
import type { Project, Resume } from '../../src/lib/schema.ts'
import {
  buildClearSessionCookie,
  buildSessionCookie,
  createSessionToken,
  getAuthConfig,
  readAdminSession,
  readJsonBody,
  safeEqualText,
  sendJson,
} from './auth.ts'
import type { EnvSource } from './auth.ts'

export type PersistenceMode = 'fs' | 'github' | 'download'

export function handleSession(
  req: IncomingMessage,
  res: ServerResponse,
  persistence: PersistenceMode,
  env: EnvSource = process.env,
): void {
  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method tidak diizinkan' })
    return
  }

  const config = getAuthConfig(env)
  const session = readAdminSession(req, env)
  sendJson(res, 200, {
    authenticated: Boolean(session),
    configured: config.configured,
    username: session?.sub ?? null,
    persistence,
  })
}

export async function handleLogin(
  req: IncomingMessage,
  res: ServerResponse,
  env: EnvSource = process.env,
): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method tidak diizinkan' })
    return
  }

  const config = getAuthConfig(env)
  if (!config.configured) {
    sendJson(res, 503, {
      error: 'ADMIN_PASSWORD belum disetel di environment server (.env.local / Vercel Env).',
    })
    return
  }

  let body: { username?: unknown; password?: unknown }
  try {
    body = (await readJsonBody(req)) as { username?: unknown; password?: unknown }
  } catch (error) {
    sendJson(res, 400, { error: error instanceof Error ? error.message : 'Request tidak valid' })
    return
  }

  const inputUsername = typeof body.username === 'string' ? body.username.trim() : ''
  const inputPassword = typeof body.password === 'string' ? body.password : ''

  const usernameMatches = safeEqualText(inputUsername || config.username, config.username)
  const passwordMatches = inputPassword.length > 0 && safeEqualText(inputPassword, config.password)

  if (!usernameMatches || !passwordMatches) {
    await new Promise((resolve) => setTimeout(resolve, 250))
    sendJson(res, 401, { error: 'Username atau password salah.' })
    return
  }

  const token = createSessionToken(config.username, config.secret)
  res.setHeader('Set-Cookie', buildSessionCookie(token, req, env))
  sendJson(res, 200, { authenticated: true, username: config.username })
}

export function handleLogout(
  req: IncomingMessage,
  res: ServerResponse,
  env: EnvSource = process.env,
): void {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method tidak diizinkan' })
    return
  }

  res.setHeader('Set-Cookie', buildClearSessionCookie(req, env))
  sendJson(res, 200, { authenticated: false })
}

export async function handleSaveRequest(
  req: IncomingMessage,
  res: ServerResponse,
  env: EnvSource,
  persist: (
    data: { resume: Resume; projects: Project[] },
    username: string,
  ) => Promise<{ status: number; body: Record<string, unknown> }>,
): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method tidak diizinkan' })
    return
  }

  const session = readAdminSession(req, env)
  if (!session) {
    sendJson(res, 401, { error: 'Sesi admin berakhir atau belum login. Silakan login ulang.' })
    return
  }

  let raw: { resume?: unknown; projects?: unknown }
  try {
    raw = (await readJsonBody(req)) as { resume?: unknown; projects?: unknown }
  } catch (error) {
    sendJson(res, 400, { error: error instanceof Error ? error.message : 'Payload tidak valid' })
    return
  }

  const resumeOk = ResumeSchema.safeParse(raw.resume)
  const projectsOk = ProjectsSchema.safeParse(raw.projects)
  if (!resumeOk.success || !projectsOk.success) {
    sendJson(res, 400, { error: 'Data resume atau projects tidak sesuai skema.' })
    return
  }

  try {
    const result = await persist(
      { resume: resumeOk.data, projects: projectsOk.data },
      session.sub,
    )
    sendJson(res, result.status, result.body)
  } catch (error) {
    sendJson(res, 500, {
      error: error instanceof Error ? error.message : 'Gagal menyimpan konten.',
    })
  }
}
