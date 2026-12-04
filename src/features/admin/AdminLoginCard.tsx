import { useState } from 'react'
import { Field, NoticeBanner, inputClass } from './AdminPrimitives'

export function AdminLoginCard({
  configured,
  expiredMessage,
  onSuccess,
}: {
  configured: boolean
  expiredMessage: string | null
  onSuccess: () => Promise<void>
}) {
  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!configured || submitting) return

    setSubmitting(true)
    setError(null)
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })
      const data = (await response.json().catch(() => ({}))) as { error?: string }
      if (!response.ok) {
        setError(data.error ?? 'Login gagal.')
        return
      }
      setPassword('')
      await onSuccess()
    } catch {
      setError('Tidak dapat menghubungi server autentikasi.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-md px-5 py-16 sm:px-6">
      <div className="rounded-xl border border-line bg-elev p-6 shadow-sm">
        <p className="font-mono text-xs tracking-[0.2em] text-accent uppercase">Akses Terbatas</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">Masuk sebagai Admin</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Editor konten dipisahkan dari sesi pengunjung biasa menggunakan cookie{' '}
          <span className="font-mono text-xs">HttpOnly</span>.
        </p>

        {!configured && (
          <NoticeBanner
            notice={{
              kind: 'error',
              text: 'ADMIN_PASSWORD belum disetel. Salin .env.example ke .env.local (dev) atau tambahkan di Vercel Environment Variables (produksi).',
            }}
          />
        )}

        {expiredMessage && <NoticeBanner notice={{ kind: 'info', text: expiredMessage }} />}
        {error && <NoticeBanner notice={{ kind: 'error', text: error }} />}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <Field label="Username">
            <input
              className={inputClass}
              name="username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              disabled={!configured || submitting}
              required
            />
          </Field>

          <Field label="Password">
            <input
              className={inputClass}
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={!configured || submitting}
              required
            />
          </Field>

          <button
            type="submit"
            disabled={!configured || submitting || password.length === 0}
            className="btn-primary w-full disabled:opacity-50"
          >
            {submitting ? 'Memverifikasi...' : 'Masuk ke Editor'}
          </button>
        </form>
      </div>
    </div>
  )
}
