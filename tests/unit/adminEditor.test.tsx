import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import AdminPage from '@/features/admin/AdminPage'

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

function renderAdmin() {
  return render(
    <MemoryRouter initialEntries={['/admin']}>
      <AdminPage />
    </MemoryRouter>,
  )
}

describe('AdminPage auth gate and editor flows', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('shows setup notice when ADMIN_PASSWORD is not configured', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        jsonResponse(200, { authenticated: false, configured: false, persistence: 'fs' }),
      ),
    )

    renderAdmin()

    expect(await screen.findByText(/ADMIN_PASSWORD belum disetel/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Masuk ke Editor' })).toBeDisabled()
  })

  it('handles failed and successful login transitions', async () => {
    const user = userEvent.setup()
    let loggedIn = false

    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input)
        if (url === '/api/auth/session') {
          return jsonResponse(200, {
            authenticated: loggedIn,
            configured: true,
            username: loggedIn ? 'admin' : null,
            persistence: 'fs',
          })
        }
        if (url === '/api/auth/login') {
          const body = JSON.parse(String(init?.body ?? '{}')) as { password?: string }
          if (body.password !== 'rahasia') {
            return jsonResponse(401, { error: 'Username atau password salah.' })
          }
          loggedIn = true
          return jsonResponse(200, { authenticated: true, username: 'admin' })
        }
        if (url === '/api/auth/logout') {
          loggedIn = false
          return jsonResponse(200, { authenticated: false })
        }
        return jsonResponse(404, {})
      }),
    )

    renderAdmin()

    const passwordInput = await screen.findByLabelText('Password')
    await user.type(passwordInput, 'salah')
    await user.click(screen.getByRole('button', { name: 'Masuk ke Editor' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Username atau password salah.')

    await user.clear(passwordInput)
    await user.type(passwordInput, 'rahasia')
    await user.click(screen.getByRole('button', { name: 'Masuk ke Editor' }))

    expect(await screen.findByText('Admin: admin')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Keluar' }))
    expect(await screen.findByText('Masuk sebagai Admin')).toBeInTheDocument()
  })

  it('supports tabs, validation blocking, and raw JSON error isolation', async () => {
    const user = userEvent.setup()

    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        if (String(input) === '/api/auth/session') {
          return jsonResponse(200, {
            authenticated: true,
            configured: true,
            username: 'admin',
            persistence: 'fs',
          })
        }
        return jsonResponse(200, {})
      }),
    )

    renderAdmin()
    await screen.findByText('Admin: admin')

    // Kosongkan nama -> validasi memblokir penyimpanan
    const nameInput = screen.getByLabelText('Nama lengkap')
    await user.clear(nameInput)
    expect(await screen.findByText(/isian belum valid/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Simpan ke file' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(/Masih ada isian yang belum valid/i)

    // Tab Proyek & collapse/expand
    await user.click(screen.getByRole('button', { name: /Proyek/i }))
    expect(screen.getByRole('button', { name: '+ Tambah proyek' })).toBeInTheDocument()

    // Tab JSON mentah menolak JSON rusak tanpa merusak state form
    await user.click(screen.getByRole('button', { name: /JSON mentah/i }))
    const textarea = screen.getByRole('textbox')
    await user.clear(textarea)
    await user.type(textarea, '{{rusak')
    await user.click(screen.getByRole('button', { name: 'Terapkan' }))

    await waitFor(() => {
      expect(screen.getByText(/JSON tidak valid/i)).toBeInTheDocument()
    })
  })
})
