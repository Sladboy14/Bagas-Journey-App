import { resume } from '@/content'
import { projects } from '@/content/projects'
import { site } from '@/content/site'

// Storage keys
const CV_STORAGE_KEY = 'bagas-cv-editor'
const PROJECTS_STORAGE_KEY = 'bagas-projects-editor'
const ABOUT_STORAGE_KEY = 'bagas-about-editor'

// Type definitions for storage (mutable versions)
export type ResumeData = {
  basics: {
    name: string
    label: string
    email: string
    url: string
    summary: string
    location: { city: string }
    profiles: Array<{ network: string; username: string; url: string }>
  }
  work: Array<{
    name: string
    position: string
    startDate: string
    endDate?: string
    summary: string
    highlights: string[]
  }>
  education: Array<{
    institution: string
    area: string
    studyType?: string
    startDate?: string
    endDate?: string
    score?: string
  }>
  skills: Array<{
    name: string
    keywords: string[]
  }>
  certificates: Array<{
    name: string
    issuer: string
    date: string
    url?: string
  }>
  languages: Array<{
    language: string
    fluency: string
  }>
}

export type ProjectsData = Array<{
  slug: string
  title: string
  subtitle: string
  year: string
  role: string
  stack: string[]
  summary: string
  highlights: string[]
  body: string[]
  links: { live?: string; repo?: string }
  featured?: boolean
}>

export type SiteData = {
  name: string
  role: string
  url: string
  description: string
  email: string
  location: string
  socials: Array<{ label: string; href: string }>
}

// Load from localStorage if available, otherwise return original data
export function getResume(): ResumeData {
  const stored = localStorage.getItem(CV_STORAGE_KEY)
  if (stored) {
    try {
      return JSON.parse(stored) as ResumeData
    } catch {}
  }
  return resume as ResumeData
}

export function getProjects(): ProjectsData {
  const stored = localStorage.getItem(PROJECTS_STORAGE_KEY)
  if (stored) {
    try {
      return JSON.parse(stored) as ProjectsData
    } catch {}
  }
  return projects as ProjectsData
}

export function getSite(): SiteData {
  const stored = localStorage.getItem(ABOUT_STORAGE_KEY)
  if (stored) {
    try {
      return JSON.parse(stored) as SiteData
    } catch {}
  }
  return site as unknown as SiteData
}

// Save to localStorage
export function saveResume(data: ResumeData) {
  localStorage.setItem(CV_STORAGE_KEY, JSON.stringify(data))
}

export function saveProjects(data: ProjectsData) {
  localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(data))
}

export function saveSite(data: SiteData) {
  localStorage.setItem(ABOUT_STORAGE_KEY, JSON.stringify(data))
}