import { useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Seo } from '@/components/Seo'
import { resume as initialResume } from '@/content'
import type { Resume } from '@/content'
import { ResumeSchema } from '@/lib/schema'

const DRAFT_KEY = 'resume-editor-draft-v1'

type Work = Resume['work'][number]
type Education = Resume['education'][number]
type SkillGroup = Resume['skills'][number]
type Certificate = Resume['certificates'][number]
type Language = Resume['languages'][number]
type Profile = Resume['basics']['profiles'][number]

const inputClass =
  'w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm text-fg outline-none transition-colors focus:border-accent'

function move<T>(list: T[], index: number, delta: number): T[] {
  const target = index + delta
  if (target < 0 || target >= list.length) return list
  const next = [...list]
  const [item] = next.splice(index, 1)
  next.splice(target, 0, item)
  return next
}

function tidy(value: Resume): Resume {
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

function Field({
  label,
  hint,
  full,
  children,
}: {
  label: string
  hint?: string
  full?: boolean
  children: ReactNode
}) {
  return (
    <label className={full ? 'block sm:col-span-2' : 'block'}>
      <span className="mb-1 block font-mono text-[10px] tracking-wider text-muted uppercase">
        {label}
      </span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  )
}

function ItemCard({
  title,
  index,
  total,
  onMove,
  onRemove,
  children,
}: {
  title: string
  index: number
  total: number
  onMove: (delta: number) => void
  onRemove: () => void
  children: ReactNode
}) {
  return (
    <div className="rounded-lg border border-line bg-bg p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="font-mono text-[11px] tracking-wider text-muted uppercase">{title}</p>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onMove(-1)}
            disabled={index === 0}
            aria-label="Naikkan"
            className="inline-flex size-8 items-center justify-center rounded-md border border-line text-sm text-muted transition-colors hover:border-accent hover:text-accent disabled:opacity-30"
          >
            ↑
          </button>
          <button
            type="button"
            onClick={() => onMove(1)}
            disabled={index === total - 1}
            aria-label="Turunkan"
            className="inline-flex size-8 items-center justify-center rounded-md border border-line text-sm text-muted transition-colors hover:border-accent hover:text-accent disabled:opacity-30"
          >
            ↓
          </button>
          <button
            type="button"
            onClick={onRemove}
            className="ml-1 rounded-md px-2 py-1 text-xs text-red-400 transition-colors hover:bg-red-500/10"
          >
            Hapus
          </button>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </div>
  )
}

function Section({
  title,
  description,
  children,
  action,
}: {
  title: string
  description: string
  children: ReactNode
  action?: ReactNode
}) {
  return (
    <section className="rounded-xl border border-line bg-elev p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">{title}</h2>
          <p className="mt-1 text-sm text-muted">{description}</p>
        </div>
        {action}
      </div>
      <div className="mt-5 space-y-4">{children}</div>
    </section>
  )
}

function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="btn-ghost w-full py-2 text-sm">
      + {label}
    </button>
  )
}

function loadInitial(): { draft: Resume; restored: boolean } {
  if (typeof window === 'undefined') return { draft: initialResume, restored: false }
  try {
    const raw = localStorage.getItem(DRAFT_KEY)
    if (!raw) return { draft: initialResume, restored: false }
    const parsed = ResumeSchema.safeParse(JSON.parse(raw))
    if (!parsed.success) return { draft: initialResume, restored: false }
    const differs = JSON.stringify(parsed.data) !== JSON.stringify(initialResume)
    return { draft: differs ? parsed.data : initialResume, restored: differs }
  } catch {
    return { draft: initialResume, restored: false }
  }
}

export default function AdminPage() {
  // Snapshot awal dibaca sekali lewat lazy initializer, bukan di dalam effect.
  const [initial] = useState(loadInitial)
  const [draft, setDraft] = useState<Resume>(initial.draft)
  const [restored, setRestored] = useState(initial.restored)
  const [notice, setNotice] = useState<{ kind: 'ok' | 'error' | 'info'; text: string } | null>(null)
  const [saving, setSaving] = useState(false)
  const [showJson, setShowJson] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)

  const validation = useMemo(() => ResumeSchema.safeParse(tidy(draft)), [draft])
  const issues = validation.success ? [] : validation.error.issues

  // Autosave draf: aman dari refresh tak sengaja, tidak menyentuh file.
  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(draft))
      } catch {
        // kuota penuh / mode privat
      }
    }, 500)
    return () => window.clearTimeout(id)
  }, [draft])

  function setBasics(patch: Partial<Resume['basics']>) {
    setDraft((current) => ({ ...current, basics: { ...current.basics, ...patch } }))
  }

  function setProfile(index: number, patch: Partial<Profile>) {
    setBasics({
      profiles: draft.basics.profiles.map((profile, i) =>
        i === index ? { ...profile, ...patch } : profile,
      ),
    })
  }

  function setWork(index: number, patch: Partial<Work>) {
    setDraft((current) => ({
      ...current,
      work: current.work.map((job, i) => (i === index ? { ...job, ...patch } : job)),
    }))
  }

  function setEducation(index: number, patch: Partial<Education>) {
    setDraft((current) => ({
      ...current,
      education: current.education.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    }))
  }

  function setSkill(index: number, patch: Partial<SkillGroup>) {
    setDraft((current) => ({
      ...current,
      skills: current.skills.map((group, i) => (i === index ? { ...group, ...patch } : group)),
    }))
  }

  function setCertificate(index: number, patch: Partial<Certificate>) {
    setDraft((current) => ({
      ...current,
      certificates: current.certificates.map((item, i) =>
        i === index ? { ...item, ...patch } : item,
      ),
    }))
  }

  function setLanguage(index: number, patch: Partial<Language>) {
    setDraft((current) => ({
      ...current,
      languages: current.languages.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    }))
  }

  function download(data: unknown) {
    const blob = new Blob([`${JSON.stringify(data, null, 2)}\n`], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'resume.json'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  async function handleSave() {
    const candidate = tidy(draft)
    const check = ResumeSchema.safeParse(candidate)
    if (!check.success) {
      setNotice({ kind: 'error', text: 'Masih ada isian yang belum valid. Periksa daftar di bawah.' })
      return
    }

    if (!import.meta.env.DEV) {
      download(candidate)
      setNotice({
        kind: 'info',
        text: 'Mode produksi: resume.json diunduh. Timpa src/content/resume.json lalu deploy ulang.',
      })
      return
    }

    setSaving(true)
    setNotice({ kind: 'info', text: 'Menyimpan ke src/content/resume.json...' })
    try {
      const response = await fetch('/__save-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(candidate, null, 2),
      })
      if (!response.ok) throw new Error(await response.text())
      localStorage.removeItem(DRAFT_KEY)
      setRestored(false)
      setNotice({ kind: 'ok', text: 'Tersimpan ke file. Halaman akan dimuat ulang otomatis.' })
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
    try {
      const text = await file.text()
      const parsed = ResumeSchema.safeParse(JSON.parse(text))
      if (!parsed.success) {
        const first = parsed.error.issues[0]
        setNotice({
          kind: 'error',
          text: `File tidak sesuai skema: ${first?.path.join('.')} ${first?.message}`,
        })
        return
      }
      setDraft(parsed.data)
      setNotice({ kind: 'ok', text: 'Isi dimuat dari file. Tekan Simpan untuk memakai di situs.' })
    } catch {
      setNotice({ kind: 'error', text: 'File bukan JSON yang valid.' })
    }
  }

  function handleReset() {
    setDraft(initialResume)
    localStorage.removeItem(DRAFT_KEY)
    setRestored(false)
    setNotice({ kind: 'info', text: 'Kembali ke isi resume.json yang sedang dipakai.' })
  }

  return (
    <>
      <Seo
        title="Editor CV"
        description="Editor isi CV: ubah resume.json lewat formulir, dengan validasi skema."
        path="/admin"
      />
      <meta name="robots" content="noindex, nofollow" />

      <div className="mx-auto max-w-4xl px-5 py-10 sm:px-6">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
          <div>
            <p className="font-mono text-xs tracking-[0.2em] text-accent uppercase">Editor</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Isi CV</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
              Semua perubahan mengalir ke halaman /cv, /about, dan beranda. Bagian{' '}
              <span className="font-mono text-xs">Proyek</span> berasal dari{' '}
              <span className="font-mono text-xs">src/content/projects.ts</span> dan belum termasuk
              editor ini.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={handleSave} disabled={saving} className="btn-primary">
              {saving ? 'Menyimpan...' : import.meta.env.DEV ? 'Simpan ke file' : 'Unduh resume.json'}
            </button>
            <button type="button" onClick={() => download(tidy(draft))} className="btn-ghost">
              Unduh
            </button>
            <button type="button" onClick={() => fileInput.current?.click()} className="btn-ghost">
              Muat file
            </button>
            <button type="button" onClick={handleReset} className="btn-ghost text-muted">
              Reset
            </button>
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
        </header>

        {restored && (
          <p className="mt-4 rounded-lg border border-line bg-elev px-4 py-3 text-sm text-muted">
            Draf lokal dipulihkan. Tekan <strong>Simpan ke file</strong> untuk menjadikannya permanen.
          </p>
        )}

        {notice && (
          <p
            className={
              notice.kind === 'error'
                ? 'mt-4 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300'
                : notice.kind === 'ok'
                  ? 'mt-4 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300'
                  : 'mt-4 rounded-lg border border-line bg-elev px-4 py-3 text-sm text-muted'
            }
          >
            {notice.text}
          </p>
        )}

        {issues.length > 0 && (
          <div className="mt-4 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
            <p className="font-medium">{issues.length} isian belum valid:</p>
            <ul className="mt-1 list-disc space-y-0.5 pl-5">
              {issues.slice(0, 6).map((issue) => (
                <li key={`${issue.path.join('.')}-${issue.message}`}>
                  <span className="font-mono text-xs">{issue.path.join('.') || 'root'}</span>{' '}
                  {issue.message}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-8 space-y-6">
          <Section
            title="Identitas"
            description="Dipakai di header CV, beranda, dan meta deskripsi."
          >
            <Field label="Nama lengkap">
              <input
                className={inputClass}
                value={draft.basics.name}
                onChange={(event) => setBasics({ name: event.target.value })}
              />
            </Field>
            <Field label="Posisi / label">
              <input
                className={inputClass}
                value={draft.basics.label}
                onChange={(event) => setBasics({ label: event.target.value })}
              />
            </Field>
            <Field label="Email">
              <input
                className={inputClass}
                type="email"
                value={draft.basics.email}
                onChange={(event) => setBasics({ email: event.target.value })}
              />
            </Field>
            <Field label="Telepon" hint="Opsional. Ditampilkan di CV kalau diisi.">
              <input
                className={inputClass}
                type="tel"
                value={draft.basics.phone ?? ''}
                onChange={(event) => setBasics({ phone: event.target.value || undefined })}
              />
            </Field>
            <Field label="Situs / domain">
              <input
                className={inputClass}
                value={draft.basics.url ?? ''}
                onChange={(event) => setBasics({ url: event.target.value })}
              />
            </Field>
            <Field label="Kota">
              <input
                className={inputClass}
                value={draft.basics.location?.city ?? ''}
                onChange={(event) =>
                  setBasics({
                    location: {
                      city: event.target.value,
                      countryCode: draft.basics.location?.countryCode,
                    },
                  })
                }
              />
            </Field>
            <Field label="Kode negara" hint="Contoh: ID">
              <input
                className={inputClass}
                value={draft.basics.location?.countryCode ?? ''}
                onChange={(event) =>
                  setBasics({
                    location: {
                      city: draft.basics.location?.city,
                      countryCode: event.target.value,
                    },
                  })
                }
              />
            </Field>
            <Field label="Ringkasan" hint="2-4 kalimat. Jadi meta description CV." full>
              <textarea
                className={`${inputClass} min-h-28`}
                value={draft.basics.summary}
                onChange={(event) => setBasics({ summary: event.target.value })}
              />
            </Field>

            <div className="space-y-3 sm:col-span-2">
              <p className="font-mono text-[10px] tracking-wider text-muted uppercase">Profil</p>
              {draft.basics.profiles.map((profile, index) => (
                <div key={index} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
                  <input
                    className={inputClass}
                    placeholder="GitHub"
                    value={profile.network}
                    onChange={(event) => setProfile(index, { network: event.target.value })}
                  />
                  <input
                    className={inputClass}
                    placeholder="https://github.com/..."
                    value={profile.url}
                    onChange={(event) => setProfile(index, { url: event.target.value })}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setBasics({
                        profiles: draft.basics.profiles.filter((_, i) => i !== index),
                      })
                    }
                    className="rounded-md px-2 text-xs text-red-400 hover:bg-red-500/10"
                  >
                    Hapus
                  </button>
                </div>
              ))}
              <AddButton
                label="Tambah profil"
                onClick={() =>
                  setBasics({
                    profiles: [...draft.basics.profiles, { network: '', username: '', url: '' }],
                  })
                }
              />
            </div>
          </Section>

          <Section
            title="Pengalaman kerja"
            description="Urutkan dari yang terbaru. Tanggal pakai format YYYY-MM."
            action={
              <span className="font-mono text-[11px] text-muted">
                {draft.work.length} entri
              </span>
            }
          >
            {draft.work.map((job, index) => (
              <ItemCard
                key={index}
                title={`Pengalaman ${index + 1}`}
                index={index}
                total={draft.work.length}
                onMove={(delta) => setDraft((c) => ({ ...c, work: move(c.work, index, delta) }))}
                onRemove={() =>
                  setDraft((c) => ({ ...c, work: c.work.filter((_, i) => i !== index) }))
                }
              >
                <Field label="Posisi">
                  <input
                    className={inputClass}
                    value={job.position}
                    onChange={(event) => setWork(index, { position: event.target.value })}
                  />
                </Field>
                <Field label="Perusahaan">
                  <input
                    className={inputClass}
                    value={job.name}
                    onChange={(event) => setWork(index, { name: event.target.value })}
                  />
                </Field>
                <Field label="Mulai" hint="YYYY-MM">
                  <input
                    className={inputClass}
                    value={job.startDate}
                    onChange={(event) => setWork(index, { startDate: event.target.value })}
                  />
                </Field>
                <Field label="Selesai" hint="Kosongkan jika masih bekerja">
                  <input
                    className={inputClass}
                    value={job.endDate ?? ''}
                    onChange={(event) => setWork(index, { endDate: event.target.value || undefined })}
                  />
                </Field>
                <Field label="Ringkasan peran" full>
                  <textarea
                    className={`${inputClass} min-h-20`}
                    value={job.summary ?? ''}
                    onChange={(event) => setWork(index, { summary: event.target.value })}
                  />
                </Field>
                <Field label="Pencapaian" hint="Satu baris = satu bullet. Utamakan angka." full>
                  <textarea
                    className={`${inputClass} min-h-24`}
                    value={job.highlights.join('\n')}
                    onChange={(event) =>
                      setWork(index, { highlights: event.target.value.split('\n') })
                    }
                  />
                </Field>
              </ItemCard>
            ))}
            <AddButton
              label="Tambah pengalaman"
              onClick={() =>
                setDraft((c) => ({
                  ...c,
                  work: [
                    ...c.work,
                    {
                      name: '',
                      position: '',
                      startDate: '',
                      endDate: undefined,
                      summary: '',
                      highlights: [],
                    },
                  ],
                }))
              }
            />
          </Section>

          <Section title="Pendidikan" description="Cukup yang relevan; tidak perlu semua.">
            {draft.education.map((item, index) => (
              <ItemCard
                key={index}
                title={`Pendidikan ${index + 1}`}
                index={index}
                total={draft.education.length}
                onMove={(delta) =>
                  setDraft((c) => ({ ...c, education: move(c.education, index, delta) }))
                }
                onRemove={() =>
                  setDraft((c) => ({ ...c, education: c.education.filter((_, i) => i !== index) }))
                }
              >
                <Field label="Institusi">
                  <input
                    className={inputClass}
                    value={item.institution}
                    onChange={(event) => setEducation(index, { institution: event.target.value })}
                  />
                </Field>
                <Field label="Program studi">
                  <input
                    className={inputClass}
                    value={item.area}
                    onChange={(event) => setEducation(index, { area: event.target.value })}
                  />
                </Field>
                <Field label="Jenjang">
                  <input
                    className={inputClass}
                    value={item.studyType ?? ''}
                    onChange={(event) =>
                      setEducation(index, { studyType: event.target.value || undefined })
                    }
                  />
                </Field>
                <Field label="Nilai / IPK" hint="Opsional">
                  <input
                    className={inputClass}
                    value={item.score ?? ''}
                    onChange={(event) =>
                      setEducation(index, { score: event.target.value || undefined })
                    }
                  />
                </Field>
                <Field label="Mulai" hint="YYYY-MM">
                  <input
                    className={inputClass}
                    value={item.startDate ?? ''}
                    onChange={(event) =>
                      setEducation(index, { startDate: event.target.value || undefined })
                    }
                  />
                </Field>
                <Field label="Selesai" hint="YYYY-MM">
                  <input
                    className={inputClass}
                    value={item.endDate ?? ''}
                    onChange={(event) =>
                      setEducation(index, { endDate: event.target.value || undefined })
                    }
                  />
                </Field>
              </ItemCard>
            ))}
            <AddButton
              label="Tambah pendidikan"
              onClick={() =>
                setDraft((c) => ({
                  ...c,
                  education: [
                    ...c.education,
                    { institution: '', area: '', studyType: '', startDate: undefined, endDate: undefined },
                  ],
                }))
              }
            />
          </Section>

          <Section
            title="Keahlian"
            description="Kelompokkan per kategori. Satu baris = satu kata kunci."
          >
            {draft.skills.map((group, index) => (
              <ItemCard
                key={index}
                title={`Kelompok ${index + 1}`}
                index={index}
                total={draft.skills.length}
                onMove={(delta) => setDraft((c) => ({ ...c, skills: move(c.skills, index, delta) }))}
                onRemove={() =>
                  setDraft((c) => ({ ...c, skills: c.skills.filter((_, i) => i !== index) }))
                }
              >
                <Field label="Nama kelompok">
                  <input
                    className={inputClass}
                    value={group.name}
                    onChange={(event) => setSkill(index, { name: event.target.value })}
                  />
                </Field>
                <Field label="Tingkat" hint="Opsional">
                  <input
                    className={inputClass}
                    value={group.level ?? ''}
                    onChange={(event) =>
                      setSkill(index, { level: event.target.value || undefined })
                    }
                  />
                </Field>
                <Field label="Kata kunci" hint="Satu per baris" full>
                  <textarea
                    className={`${inputClass} min-h-24`}
                    value={group.keywords.join('\n')}
                    onChange={(event) =>
                      setSkill(index, { keywords: event.target.value.split('\n') })
                    }
                  />
                </Field>
              </ItemCard>
            ))}
            <AddButton
              label="Tambah kelompok keahlian"
              onClick={() => setDraft((c) => ({ ...c, skills: [...c.skills, { name: '', keywords: [] }] }))}
            />
          </Section>

          <Section title="Sertifikasi" description="Yang relevan dengan posisi yang dituju.">
            {draft.certificates.map((item, index) => (
              <ItemCard
                key={index}
                title={`Sertifikat ${index + 1}`}
                index={index}
                total={draft.certificates.length}
                onMove={(delta) =>
                  setDraft((c) => ({ ...c, certificates: move(c.certificates, index, delta) }))
                }
                onRemove={() =>
                  setDraft((c) => ({
                    ...c,
                    certificates: c.certificates.filter((_, i) => i !== index),
                  }))
                }
              >
                <Field label="Nama sertifikat">
                  <input
                    className={inputClass}
                    value={item.name}
                    onChange={(event) => setCertificate(index, { name: event.target.value })}
                  />
                </Field>
                <Field label="Penerbit">
                  <input
                    className={inputClass}
                    value={item.issuer ?? ''}
                    onChange={(event) =>
                      setCertificate(index, { issuer: event.target.value || undefined })
                    }
                  />
                </Field>
                <Field label="Tanggal" hint="YYYY-MM">
                  <input
                    className={inputClass}
                    value={item.date ?? ''}
                    onChange={(event) =>
                      setCertificate(index, { date: event.target.value || undefined })
                    }
                  />
                </Field>
                <Field label="Tautan" hint="Opsional">
                  <input
                    className={inputClass}
                    value={item.url ?? ''}
                    onChange={(event) =>
                      setCertificate(index, { url: event.target.value || undefined })
                    }
                  />
                </Field>
              </ItemCard>
            ))}
            <AddButton
              label="Tambah sertifikat"
              onClick={() =>
                setDraft((c) => ({
                  ...c,
                  certificates: [...c.certificates, { name: '', issuer: '', date: undefined }],
                }))
              }
            />
          </Section>

          <Section title="Bahasa" description="Bahasa yang benar-benar dipakai untuk bekerja.">
            {draft.languages.map((item, index) => (
              <div key={index} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
                <input
                  className={inputClass}
                  placeholder="Indonesia"
                  value={item.language}
                  onChange={(event) => setLanguage(index, { language: event.target.value })}
                />
                <input
                  className={inputClass}
                  placeholder="Bahasa ibu"
                  value={item.fluency ?? ''}
                  onChange={(event) =>
                    setLanguage(index, { fluency: event.target.value || undefined })
                  }
                />
                <button
                  type="button"
                  onClick={() =>
                    setDraft((c) => ({ ...c, languages: c.languages.filter((_, i) => i !== index) }))
                  }
                  className="rounded-md px-2 text-xs text-red-400 hover:bg-red-500/10"
                >
                  Hapus
                </button>
              </div>
            ))}
            <AddButton
              label="Tambah bahasa"
              onClick={() =>
                setDraft((c) => ({ ...c, languages: [...c.languages, { language: '' }] }))
              }
            />
          </Section>

          <section className="rounded-xl border border-line bg-elev p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold">JSON</h2>
                <p className="mt-1 text-sm text-muted">Hasil akhir yang akan disimpan.</p>
              </div>
              <button
                type="button"
                onClick={() => setShowJson((value) => !value)}
                className="btn-ghost py-2 text-sm"
              >
                {showJson ? 'Sembunyikan' : 'Tampilkan'}
              </button>
            </div>
            {showJson && (
              <pre className="mt-4 max-h-96 overflow-auto rounded-lg border border-line bg-bg p-4 text-xs leading-relaxed">
                {JSON.stringify(tidy(draft), null, 2)}
              </pre>
            )}
          </section>

          <p className="pb-6 text-xs leading-relaxed text-muted">
            Catatan: di <span className="font-mono">npm run dev</span> tombol simpan menulis
            langsung ke <span className="font-mono">src/content/resume.json</span>. Di build
            produksi tidak ada endpoint tulis, jadi file diunduh lalu ditempel manual. Draf juga
            tersimpan di browser ini agar tidak hilang saat refresh.
          </p>
        </div>
      </div>
    </>
  )
}
