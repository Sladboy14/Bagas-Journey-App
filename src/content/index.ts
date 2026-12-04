import { ResumeSchema } from '@/lib/schema'
import rawResume from './resume.json'

const parsed = ResumeSchema.safeParse(rawResume)

if (!parsed.success) {
  // Gagal saat build, bukan saat pengunjung membuka halaman.
  const issues = parsed.error.issues
    .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
    .join('\n')
  throw new Error(`content/resume.json tidak valid:\n${issues}`)
}

export const resume = parsed.data
export type { Resume } from '@/lib/schema'
