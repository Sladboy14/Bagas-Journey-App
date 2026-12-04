import { z } from 'zod'

const isoDate = z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/, 'Format tanggal harus YYYY-MM atau YYYY-MM-DD')

export const ResumeSchema = z.object({
  basics: z.object({
    name: z.string().min(1),
    label: z.string().min(1),
    email: z.string().min(3),
    phone: z.string().optional(),
    url: z.string().optional().default(''),
    summary: z.string().min(1),
    location: z
      .object({
        city: z.string().optional(),
        countryCode: z.string().optional(),
      })
      .optional(),
    profiles: z
      .array(
        z.object({
          network: z.string(),
          username: z.string().optional().default(''),
          url: z.string(),
        }),
      )
      .default([]),
  }),
  work: z
    .array(
      z.object({
        name: z.string(),
        position: z.string(),
        url: z.string().optional(),
        startDate: isoDate,
        endDate: isoDate.optional(),
        summary: z.string().optional(),
        highlights: z.array(z.string()).default([]),
      }),
    )
    .default([]),
  education: z
    .array(
      z.object({
        institution: z.string(),
        area: z.string(),
        studyType: z.string().optional(),
        startDate: isoDate.optional(),
        endDate: isoDate.optional(),
        score: z.string().optional(),
      }),
    )
    .default([]),
  skills: z
    .array(
      z.object({
        name: z.string(),
        level: z.string().optional(),
        keywords: z.array(z.string()).default([]),
      }),
    )
    .default([]),
  certificates: z
    .array(
      z.object({
        name: z.string(),
        issuer: z.string().optional(),
        date: isoDate.optional(),
        url: z.string().optional(),
      }),
    )
    .default([]),
  languages: z
    .array(
      z.object({
        language: z.string(),
        fluency: z.string().optional(),
      }),
    )
    .default([]),
})

export type Resume = z.infer<typeof ResumeSchema>
