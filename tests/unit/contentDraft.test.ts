import { describe, expect, it } from 'vitest'
import { resume as sampleResume } from '@/content'
import type { Project } from '@/content'
import {
  getItemKey,
  moveItem,
  parseImportedContent,
  parseRawJsonContent,
  removeAt,
  tidyProjects,
  tidyResume,
  toSlug,
  updateAt,
} from '@/features/admin/contentDraft'

const sampleProject: Project = {
  slug: 'dashboard-penjualan',
  title: 'Dashboard Penjualan',
  subtitle: 'Monitoring transaksi real-time',
  year: '2025',
  role: 'Full-Stack Developer',
  stack: ['React', 'TypeScript'],
  summary: 'Dashboard analitik penjualan harian untuk tim operasional.',
  highlights: ['Memangkas waktu pelaporan 50%'],
  body: ['Detail arsitektur proyek.'],
  links: { live: 'https://example.com', repo: 'https://github.com/test/repo' },
  featured: true,
}

describe('contentDraft helpers', () => {
  it('keeps React item keys stable across updateAt and moveItem', () => {
    const first = { title: 'A' }
    const second = { title: 'B' }
    const list = [first, second]

    const keyA = getItemKey(first)
    const keyB = getItemKey(second)

    const updated = updateAt(list, 0, { title: 'A edited' })
    expect(getItemKey(updated[0])).toBe(keyA)
    expect(getItemKey(updated[1])).toBe(keyB)

    const moved = moveItem(updated, 0, 1)
    expect(moved[1].title).toBe('A edited')
    expect(getItemKey(moved[1])).toBe(keyA)
    expect(getItemKey(moved[0])).toBe(keyB)

    const afterRemove = removeAt(moved, 0)
    expect(afterRemove).toHaveLength(1)
    expect(getItemKey(afterRemove[0])).toBe(keyA)
  })

  it('generates clean URL slugs', () => {
    expect(toSlug('Dashboard Penjualan 2025!')).toBe('dashboard-penjualan-2025')
    expect(toSlug('---Hello   World---')).toBe('hello-world')
  })

  it('tidies empty lines and blank profiles', () => {
    const cleanedResume = tidyResume({
      ...sampleResume,
      basics: {
        ...sampleResume.basics,
        profiles: [
          ...sampleResume.basics.profiles,
          { network: ' ', username: '', url: ' ' },
        ],
      },
      work: [
        {
          ...sampleResume.work[0],
          highlights: ['  Pertama  ', '', '  Kedua  '],
        },
      ],
    })

    expect(cleanedResume.basics.profiles).toHaveLength(sampleResume.basics.profiles.length)
    expect(cleanedResume.work[0].highlights).toEqual(['Pertama', 'Kedua'])

    const cleanedProjects = tidyProjects([
      {
        ...sampleProject,
        stack: [' React ', ' '],
        highlights: ['  Hasil terukur  ', ''],
        body: [' Paragraf 1 ', '  '],
        links: { live: ' ', repo: ' https://github.com/test/repo ' },
      },
    ])
    expect(cleanedProjects[0].stack).toEqual(['React'])
    expect(cleanedProjects[0].highlights).toEqual(['Hasil terukur'])
    expect(cleanedProjects[0].body).toEqual(['Paragraf 1'])
    expect(cleanedProjects[0].links).toEqual({
      live: undefined,
      repo: 'https://github.com/test/repo',
    })
  })

  it('validates imported JSON and raw JSON editor payloads', () => {
    const valid = JSON.stringify({ resume: sampleResume, projects: [sampleProject] })
    expect(parseImportedContent(valid, [sampleProject]).ok).toBe(true)
    expect(parseRawJsonContent(valid).ok).toBe(true)

    const brokenJson = parseRawJsonContent('{ bad json')
    expect(brokenJson.ok).toBe(false)

    const duplicateSlugs = parseRawJsonContent(
      JSON.stringify({
        resume: sampleResume,
        projects: [sampleProject, { ...sampleProject, title: 'Duplikat' }],
      }),
    )
    expect(duplicateSlugs.ok).toBe(false)
    if (!duplicateSlugs.ok) {
      expect(duplicateSlugs.errorText).toContain('Slug proyek tidak boleh kembar')
    }
  })
})
