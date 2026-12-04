import { ProjectsSchema, ResumeSchema } from '@/lib/schema'
import rawProjects from './projects.json'
import rawResume from './resume.json'

function fail(file: string, issues: { path: PropertyKey[]; message: string }[]): never {
  const lines = issues.map((issue) => `${issue.path.join('.') || 'root'}: ${issue.message}`).join('\n')
  throw new Error(`content/${file} tidak valid:\n${lines}`)
}

// Gagal saat build, bukan saat pengunjung membuka halaman.
const parsedResume = ResumeSchema.safeParse(rawResume)
if (!parsedResume.success) fail('resume.json', parsedResume.error.issues)

const parsedProjects = ProjectsSchema.safeParse(rawProjects)
if (!parsedProjects.success) fail('projects.json', parsedProjects.error.issues)

export const resume = parsedResume.data
export const projects = parsedProjects.data
export type { Project, Resume } from '@/lib/schema'
