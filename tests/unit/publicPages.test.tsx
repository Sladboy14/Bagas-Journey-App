import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import App from '@/app/App'
import { ThemeToggle } from '@/components/ThemeToggle'
import { projects, resume } from '@/content'

function renderRoute(initialEntry: string) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <App />
    </MemoryRouter>,
  )
}

describe('public routes and global UI', () => {
  it('renders HomePage stats and skills without exposing /admin in nav', () => {
    renderRoute('/')

    expect(screen.getByRole('heading', { level: 1, name: resume.basics.name })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Lihat proyek' })).toHaveAttribute('href', '/projects')
    expect(screen.getByRole('link', { name: 'Baca CV' })).toHaveAttribute('href', '/cv')

    const navLinks = screen
      .getByRole('navigation', { name: 'Navigasi utama' })
      .querySelectorAll('a')
    expect(Array.from(navLinks).map((el) => el.getAttribute('href'))).toEqual([
      '/',
      '/projects',
      '/about',
      '/cv',
    ])
  })

  it('renders ProjectsPage, ProjectDetailPage (if any), and 404 fallback for missing slug', () => {
    renderRoute('/projects')
    expect(screen.getByRole('heading', { level: 1, name: 'Proyek' })).toBeInTheDocument()
    if (projects.length > 0) {
      expect(screen.getByText(projects[0].title)).toBeInTheDocument()
      renderRoute(`/projects/${projects[0].slug}`)
      expect(screen.getByRole('heading', { level: 1, name: projects[0].title })).toBeInTheDocument()
    }

    renderRoute('/projects/slug-yang-tidak-ada')
    expect(
      screen.getByRole('heading', { level: 1, name: 'Proyek tidak ditemukan' }),
    ).toBeInTheDocument()
  })

  it('renders AboutPage and 404 page for unknown routes', () => {
    renderRoute('/about')
    expect(screen.getByRole('heading', { level: 1, name: resume.basics.name })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Pengalaman' })).toBeInTheDocument()

    renderRoute('/rute-acak')
    expect(
      screen.getByRole('heading', { level: 1, name: 'Halaman tidak ditemukan' }),
    ).toBeInTheDocument()
  })

  it('renders Indonesian ATS section headings on CvPage and omits Proyek when empty', () => {
    renderRoute('/cv')

    for (const heading of [
      'Ringkasan Profesional',
      'Keahlian Utama',
      'Pengalaman Kerja',
      'Pendidikan',
      'Bahasa',
    ]) {
      expect(screen.getByRole('heading', { level: 2, name: heading })).toBeInTheDocument()
    }

    if (projects.length > 0) {
      expect(screen.getByRole('heading', { level: 2, name: 'Proyek' })).toBeInTheDocument()
    } else {
      expect(screen.queryByRole('heading', { level: 2, name: 'Proyek' })).toBeNull()
    }
  })

  it('toggles dark/light theme, localStorage, and theme-color meta', async () => {
    const user = userEvent.setup()
    document.documentElement.classList.add('dark')
    const meta = document.createElement('meta')
    meta.name = 'theme-color'
    meta.content = '#0b0b0f'
    document.head.appendChild(meta)

    render(<ThemeToggle />)

    const button = screen.getByRole('button', { name: 'Aktifkan mode terang' })
    await user.click(button)

    expect(document.documentElement.classList.contains('dark')).toBe(false)
    expect(localStorage.getItem('theme')).toBe('light')
    expect(meta.getAttribute('content')).toBe('#fafaf8')
    expect(screen.getByRole('button', { name: 'Aktifkan mode gelap' })).toBeInTheDocument()

    meta.remove()
  })
})
