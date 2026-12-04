import { useEffect, useMemo, useRef, useState } from 'react'
import { Seo } from '@/components/Seo'
import { projects as initialProjects, resume as initialResume } from '@/content'
import type { Project, Resume } from '@/content'
import { AdminLoginCard } from './AdminLoginCard'
import { NoticeBanner, ValidationSummary } from './AdminPrimitives'
import type { Notice } from './AdminPrimitives'
import { CvEditorTab } from './CvEditorTab'
import { JsonEditorTab } from './JsonEditorTab'
import { ProjectsEditorTab } from './ProjectsEditorTab'
import {
  DRAFT_KEY,
  buildContentPayload,
  downloadContentJson,
  hasContentChanges,
  loadInitialDraft,
  parseImportedContent,
  parseRawJsonContent,
  validateContentPayload,
} from './contentDraft'

type Tab = 'cv' | 'projects' | 'json'
type PersistenceMode = 'fs' | 'github' | 'download'

type SessionState =
  | { status: 'checking' }
  | { status: 'guest'; configured: boolean; message: string | null }
  | { status: 'authenticated'; username: string; persistence: PersistenceMode }

const TABS: { id: Tab; label: string }[] = [
  { id: 'cv', label: 'CV' },
  { id: 'projects', label: 'Proyek' },
  { id: 'json', label: 'JSON mentah' },
]

function AdminEditor({
  username,
  persistence,
  onLogout,
  onSessionExpired,
}: {
  username: string
  persistence: PersistenceMode
  onLogout: () => Promise<void>
  onSessionExpired: () => void
}) {
  const [initial] = useState(loadInitialDraft)
  const [draft, setDraft] = useState<Resume>(initial.resume)
  const [projectDraft, setProjectDraft] = useState<Project[]>(initial.projects)
  const [restored, setRestored] = useState(initial.restored)
  const [tab, setTab] = useState<Tab>('cv')
  const [notice, setNotice] = useState<Notice | null>(null)
  const [saving, setSaving] = useState(false)
  const [jsonText, setJsonText] = useState('')
  const [jsonError, setJsonError] = useState<string | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)

  const payload = useMemo(
    () => buildContentPayload(draft, projectDraft),
    [draft, projectDraft],
  )
  const validation = useMemo(
    () => validateContentPayload(payload.resume, payload.projects),
    [payload],
  )
  const isDirty = useMemo(() => hasContentChanges(payload), [payload])
  const issues = validation.ok ? [] : validation.errors

  // Autosave draf: aman dari refresh tak sengaja, tidak menyentuh file.
  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(payload))
      } catch {
        // kuota penuh / mode privat
      }
    }, 500)
    return () => window.clearTimeout(id)
  }, [payload])

  function serialize(): string {
    return JSON.stringify(payload, null, 2)
  }

  function openTab(next: Tab) {
    if (next === 'json') {
      setJsonText(serialize())
      setJsonError(null)
    }
    setTab(next)
  }

  async function handleSave() {
    if (!validation.ok) {
      setNotice({ kind: 'error', text: 'Masih ada isian yang belum valid. Periksa daftar di bawah.' })
      return
    }

    if (persistence === 'download') {
      downloadContentJson(validation.data)
      setNotice({
        kind: 'info',
        text: 'Mode unduh: content.json diunduh. Salin ke src/content atau aktifkan GITHUB_TOKEN + GITHUB_REPO di Vercel untuk simpan langsung.',
      })
      return
    }

    setSaving(true)
    setNotice({
      kind: 'info',
      text:
        persistence === 'github'
          ? 'Mengirim commit ke GitHub...'
          : 'Menyimpan ke resume.json + projects.json...',
    })
    try {
      const response = await fetch('/api/save-content', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validation.data),
      })

      if (response.status === 401) {
        onSessionExpired()
        return
      }

      const result = (await response.json().catch(() => ({}))) as {
        message?: string
        error?: string
      }
      if (!response.ok) {
        throw new Error(result.error ?? `HTTP ${response.status}`)
      }

      localStorage.removeItem(DRAFT_KEY)
      setRestored(false)
      setNotice({
        kind: 'ok',
        text: result.message ?? 'Tersimpan.',
      })
    } catch (error) {
      setNotice({
        kind: 'error',
        text: `Gagal menyimpan: ${error instanceof Error ? error.message : 'tidak diketahui'}. Coba unduh file sebagai gantinya.`,
      })
    } finally {
      setSaving(false)
    }
  }

  async function handleImport(file: File) {
    const text = await file.text()
    const result = parseImportedContent(text, projectDraft)
    if (!result.ok) {
      setNotice({ kind: 'error', text: result.message })
      return
    }
    setDraft(result.data.resume)
    setProjectDraft(result.data.projects)
    setNotice({ kind: 'ok', text: 'Isi dimuat dari file. Tekan Simpan untuk memakai di situs.' })
  }

  function handleReset() {
    setDraft(initialResume)
    setProjectDraft(initialProjects)
    localStorage.removeItem(DRAFT_KEY)
    setRestored(false)
    setNotice({ kind: 'info', text: 'Kembali ke isi resume.json dan projects.json yang sedang dipakai.' })
  }

  function formatRawJson() {
    try {
      const parsed = JSON.parse(jsonText) as unknown
      setJsonText(JSON.stringify(parsed, null, 2))
      setJsonError(null)
    } catch (error) {
      setJsonError(`JSON tidak valid: ${error instanceof Error ? error.message : 'tidak diketahui'}`)
    }
  }

  function applyJson() {
    const result = parseRawJsonContent(jsonText)
    if (!result.ok) {
      setJsonError(result.errorText)
      return
    }
    setDraft(result.data.resume)
    setProjectDraft(result.data.projects)
    setJsonError(null)
    setNotice({ kind: 'ok', text: 'JSON diterapkan ke form. Tekan Simpan untuk menulis ke file.' })
    setTab('cv')
  }

  const saveLabel = saving
    ? 'Menyimpan...'
    : persistence === 'fs'
      ? 'Simpan ke file'
      : persistence === 'github'
        ? 'Simpan ke GitHub'
        : 'Unduh content.json'

  return (
    <div className="mx-auto max-w-4xl px-5 pt-10 pb-28 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="font-mono text-xs tracking-[0.2em] text-accent uppercase">Editor</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            Isi CV &amp; Proyek
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
            Dua file, satu tombol simpan:{' '}
            <span className="font-mono text-xs">resume.json</span> dan{' '}
            <span className="font-mono text-xs">projects.json</span>. Semua halaman membaca dari
            keduanya, jadi tidak ada data yang diketik dua kali.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="chip">{isDirty ? 'Perubahan belum disimpan' : 'Sesuai isi file'}</span>
          <span className="chip">Admin: {username}</span>
          <button
            type="button"
            onClick={() => void onLogout()}
            className="btn-ghost px-3 py-1.5 text-xs"
          >
            Keluar
          </button>
        </div>
      </header>

      {restored && (
        <p className="mt-4 rounded-lg border border-line bg-elev px-4 py-3 text-sm text-muted">
          Draf lokal dipulihkan. Tekan <strong>{saveLabel}</strong> untuk menjadikannya permanen.
        </p>
      )}

      {notice && <NoticeBanner notice={notice} />}
      <ValidationSummary issues={issues} />

      <div className="mt-6 flex flex-wrap gap-1 rounded-xl border border-line bg-elev p-1">
        {TABS.map((item) => {
          const count =
            item.id === 'cv'
              ? `${draft.work.length} pengalaman`
              : item.id === 'projects'
                ? `${projectDraft.length} proyek`
                : 'gabungan'
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => openTab(item.id)}
              aria-current={tab === item.id ? 'page' : undefined}
              className={
                tab === item.id
                  ? 'flex-1 rounded-lg bg-bg px-4 py-2 text-sm font-medium text-fg shadow-sm'
                  : 'flex-1 rounded-lg px-4 py-2 text-sm text-muted transition-colors hover:text-fg'
              }
            >
              {item.label}
              <span className="ml-2 hidden font-mono text-[10px] text-muted sm:inline">{count}</span>
            </button>
          )
        })}
      </div>

      <div className="mt-6 space-y-6">
        {tab === 'cv' && <CvEditorTab draft={draft} setDraft={setDraft} />}

        {tab === 'projects' && (
          <ProjectsEditorTab projects={projectDraft} setProjects={setProjectDraft} />
        )}

        {tab === 'json' && (
          <JsonEditorTab
            jsonText={jsonText}
            jsonError={jsonError}
            onChangeText={setJsonText}
            onReload={() => {
              setJsonText(serialize())
              setJsonError(null)
            }}
            onFormat={formatRawJson}
            onApply={applyJson}
          />
        )}

        <p className="text-xs leading-relaxed text-muted">
          Catatan:{' '}
          {persistence === 'fs' ? (
            <>
              di mode dev, tombol simpan menulis langsung ke{' '}
              <span className="font-mono">src/content/resume.json</span> dan{' '}
              <span className="font-mono">src/content/projects.json</span> setelah sesi admin
              terverifikasi.
            </>
          ) : persistence === 'github' ? (
            <>
              di mode produksi ini, tombol simpan mengirim satu commit ke GitHub untuk memperbarui{' '}
              <span className="font-mono">resume.json</span> dan{' '}
              <span className="font-mono">projects.json</span>.
            </>
          ) : (
            <>
              di mode produksi tanpa <span className="font-mono">GITHUB_TOKEN</span>, unduh{' '}
              <span className="font-mono">content.json</span> lalu salin manual ke{' '}
              <span className="font-mono">src/content/</span>.
            </>
          )}{' '}
          Draf lokal disimpan di browser ini agar tidak hilang saat refresh.
        </p>
      </div>

      <div className="sticky bottom-3 z-30 mt-6 rounded-xl border border-line bg-elev/95 px-4 py-3 shadow-lg backdrop-blur">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-muted">
            {issues.length > 0 ? (
              <span className="text-amber-700 dark:text-amber-300">
                {issues.length} isian perlu diperbaiki
              </span>
            ) : isDirty ? (
              <span>Draf lokal aktif · belum disimpan ke file</span>
            ) : (
              <span>Semua perubahan tersimpan</span>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleReset}
              disabled={!isDirty && !restored}
              className="btn-ghost py-2 text-sm text-muted disabled:opacity-40"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              className="btn-ghost py-2 text-sm"
            >
              Muat file
            </button>
            <button
              type="button"
              onClick={() => downloadContentJson(payload)}
              className="btn-ghost py-2 text-sm"
            >
              Unduh
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="btn-primary py-2 text-sm"
            >
              {saveLabel}
            </button>
          </div>
        </div>
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0]
            if (file) void handleImport(file)
            event.target.value = ''
          }}
        />
      </div>
    </div>
  )
}

async function fetchSessionState(): Promise<SessionState> {
  try {
    const response = await fetch('/api/auth/session', {
      credentials: 'same-origin',
      cache: 'no-store',
    })
    if (!response.ok) throw new Error('Gagal memeriksa sesi')
    const data = (await response.json()) as {
      authenticated?: boolean
      configured?: boolean
      username?: string | null
      persistence?: PersistenceMode
    }
    if (data.authenticated) {
      return {
        status: 'authenticated',
        username: data.username ?? 'admin',
        persistence: data.persistence ?? 'download',
      }
    }
    return {
      status: 'guest',
      configured: Boolean(data.configured),
      message: null,
    }
  } catch {
    return {
      status: 'guest',
      configured: false,
      message: 'Endpoint autentikasi tidak tersedia di server ini.',
    }
  }
}

export default function AdminPage() {
  const [session, setSession] = useState<SessionState>({ status: 'checking' })

  useEffect(() => {
    let cancelled = false
    void fetchSessionState().then((next) => {
      if (!cancelled) setSession(next)
    })
    return () => {
      cancelled = true
    }
  }, [])

  async function refreshSession() {
    setSession(await fetchSessionState())
  }

  async function handleLogout() {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' })
    } finally {
      setSession({ status: 'guest', configured: true, message: 'Anda telah keluar dari sesi admin.' })
    }
  }

  return (
    <>
      <Seo
        title="Editor Konten"
        description="Editor isi CV dan proyek: ubah resume.json dan projects.json lewat formulir atau JSON mentah."
        path="/admin"
      />
      <meta name="robots" content="noindex, nofollow" />

      {session.status === 'checking' && (
        <p className="mx-auto max-w-4xl px-5 py-16 text-sm text-muted sm:px-6">
          Memeriksa sesi admin...
        </p>
      )}

      {session.status === 'guest' && (
        <AdminLoginCard
          configured={session.configured}
          expiredMessage={session.message}
          onSuccess={refreshSession}
        />
      )}

      {session.status === 'authenticated' && (
        <AdminEditor
          username={session.username}
          persistence={session.persistence}
          onLogout={handleLogout}
          onSessionExpired={() =>
            setSession({
              status: 'guest',
              configured: true,
              message: 'Sesi admin berakhir. Draf lokal Anda aman—silakan login ulang untuk menyimpan.',
            })
          }
        />
      )}
    </>
  )
}
