import { projects as initialProjects, resume as initialResume } from '@/content'
import type { Project, Resume } from '@/content'
import { ProjectsSchema, ResumeSchema } from '@/lib/schema'

export const DRAFT_KEY = 'content-editor-draft-v2'

export const CV_BUDGET = {
  summaryMaxChars: 400,
  highlightMaxChars: 110,
  workMaxBullets: 2,
  maxProjects: 3,
} as const

export type ContentPayload = {
  resume: Resume
  projects: Project[]
}

const itemKeys = new WeakMap<object, string>()
let nextKeyId = 0

/**
 * Menghasilkan key React yang stabil per objek meski item digeser atau diedit,
 * tanpa menambah properti non-skema ke data JSON.
 */
export function getItemKey(item: object): string {
  let key = itemKeys.get(item)
  if (!key) {
    key = `editor-item-${++nextKeyId}`
    itemKeys.set(item, key)
  }
  return key
}

export function moveItem<T>(list: T[], index: number, delta: number): T[] {
  const target = index + delta
  if (target < 0 || target >= list.length) return list
  const next = [...list]
  const [item] = next.splice(index, 1)
  next.splice(target, 0, item)
  return next
}

export function updateAt<T extends object>(list: T[], index: number, patch: Partial<T>): T[] {
  return list.map((item, i) => {
    if (i !== index) return item
    const next = { ...item, ...patch }
    const key = itemKeys.get(item)
    if (key) itemKeys.set(next, key)
    return next
  })
}

export function removeAt<T>(list: T[], index: number): T[] {
  return list.filter((_, i) => i !== index)
}

export function splitLines(value: string): string[] {
  return value.split('\n')
}

export function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function tidyResume(value: Resume): Resume {
  return {
    ...value,
    basics: {
      ...value.basics,
      profiles: value.basics.profiles.filter(
        (profile) => profile.network.trim() !== '' || profile.url.trim() !== '',
      ),
    },
    work: value.work.map((job) => ({
      ...job,
      highlights: job.highlights.map((item) => item.trim()).filter(Boolean),
    })),
    skills: value.skills.map((group) => ({
      ...group,
      keywords: group.keywords.map((item) => item.trim()).filter(Boolean),
    })),
  }
}

export function tidyProjects(list: Project[]): Project[] {
  return list.map((project) => ({
    ...project,
    stack: project.stack.map((item) => item.trim()).filter(Boolean),
    highlights: project.highlights.map((item) => item.trim()).filter(Boolean),
    body: project.body.map((item) => item.trim()).filter(Boolean),
    links: {
      live: project.links.live?.trim() || undefined,
      repo: project.links.repo?.trim() || undefined,
    },
  }))
}

export function buildContentPayload(resume: Resume, projects: Project[]): ContentPayload {
  return {
    resume: tidyResume(resume),
    projects: tidyProjects(projects),
  }
}

export function hasContentChanges(current: ContentPayload): boolean {
  const baseline = buildContentPayload(initialResume, initialProjects)
  return (
    JSON.stringify(current.resume) !== JSON.stringify(baseline.resume) ||
    JSON.stringify(current.projects) !== JSON.stringify(baseline.projects)
  )
}

export function loadInitialDraft(): {
  resume: Resume
  projects: Project[]
  restored: boolean
} {
  const fallback = { resume: initialResume, projects: initialProjects, restored: false }
  if (typeof window === 'undefined') return fallback
  try {
    const raw = localStorage.getItem(DRAFT_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as { resume?: unknown; projects?: unknown }
    const resumeCheck = ResumeSchema.safeParse(parsed.resume)
    const projectsCheck = ProjectsSchema.safeParse(parsed.projects)
    if (!resumeCheck.success || !projectsCheck.success) return fallback
    const differs =
      JSON.stringify(resumeCheck.data) !== JSON.stringify(initialResume) ||
      JSON.stringify(projectsCheck.data) !== JSON.stringify(initialProjects)
    return differs
      ? { resume: resumeCheck.data, projects: projectsCheck.data, restored: true }
      : fallback
  } catch {
    return fallback
  }
}

function formatSchemaIssues(
  prefix: string,
  issues: { path: PropertyKey[]; message: string }[],
): string[] {
  return issues.map((issue) => `${prefix}.${issue.path.join('.') || 'root'}: ${issue.message}`)
}

export function validateContentPayload(
  resumeRaw: unknown,
  projectsRaw: unknown,
): { ok: true; data: ContentPayload } | { ok: false; errors: string[] } {
  const resumeOk = ResumeSchema.safeParse(resumeRaw)
  const projectsOk = ProjectsSchema.safeParse(projectsRaw)
  if (resumeOk.success && projectsOk.success) {
    return {
      ok: true,
      data: { resume: resumeOk.data, projects: projectsOk.data },
    }
  }

  return {
    ok: false,
    errors: [
      ...(resumeOk.success ? [] : formatSchemaIssues('resume', resumeOk.error.issues)),
      ...(projectsOk.success ? [] : formatSchemaIssues('projects', projectsOk.error.issues)),
    ],
  }
}

export function parseImportedContent(
  rawText: string,
  fallbackProjects: Project[],
): { ok: true; data: ContentPayload } | { ok: false; message: string } {
  let parsed: { resume?: unknown; projects?: unknown; basics?: unknown }
  try {
    parsed = JSON.parse(rawText) as { resume?: unknown; projects?: unknown; basics?: unknown }
  } catch {
    return { ok: false, message: 'File bukan JSON yang valid.' }
  }

  const resumeRaw = parsed.resume ?? (parsed.basics ? parsed : undefined)
  const projectsRaw = parsed.projects ?? fallbackProjects
  const result = validateContentPayload(resumeRaw, projectsRaw)
  if (!result.ok) {
    return {
      ok: false,
      message: `File tidak sesuai skema: ${result.errors[0] ?? 'format tidak dikenali'}`,
    }
  }
  return result
}

export function parseRawJsonContent(
  rawText: string,
): { ok: true; data: ContentPayload } | { ok: false; errorText: string } {
  let parsed: { resume?: unknown; projects?: unknown }
  try {
    parsed = JSON.parse(rawText) as { resume?: unknown; projects?: unknown }
  } catch (error) {
    return {
      ok: false,
      errorText: `JSON tidak valid: ${error instanceof Error ? error.message : 'tidak diketahui'}`,
    }
  }

  const result = validateContentPayload(parsed.resume, parsed.projects)
  if (!result.ok) {
    return {
      ok: false,
      errorText: result.errors.slice(0, 8).join('\n'),
    }
  }
  return result
}

export function downloadContentJson(data: unknown): void {
  const blob = new Blob([`${JSON.stringify(data, null, 2)}\n`], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = 'content.json'
  anchor.click()
  URL.revokeObjectURL(url)
}
