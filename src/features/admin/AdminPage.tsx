import { useState } from 'react'
import { Link } from 'react-router'
import { Seo } from '@/components/Seo'
import { getResume, getProjects, getSite, saveResume, saveProjects, saveSite } from '@/lib/storage'
import type { ResumeData, ProjectsData, SiteData } from '@/lib/storage'

type Tab = 'cv' | 'projects' | 'about'

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<Tab>('cv')
  const [resume, setResume] = useState<ResumeData>(getResume())
  const [projects, setProjects] = useState<ProjectsData>(getProjects())
  const [siteData, setSiteData] = useState<SiteData>(getSite())
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    setSaved(false)
    await new Promise((r) => setTimeout(r, 300))
    if (activeTab === 'cv') {
      saveResume(resume)
    } else if (activeTab === 'projects') {
      saveProjects(projects)
    } else {
      saveSite(siteData)
    }
    setSaved(true)
    setSaving(false)
    setTimeout(() => setSaved(false), 2000)
  }

  // CV Editor
  const CvEditor = () => (
    <div className="space-y-6 max-w-3xl">
      <h2 className="text-xl font-semibold">Editor CV</h2>

      <section className="card p-4 space-y-4">
        <h3 className="font-medium text-muted">Dasar</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            value={resume.basics.name}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setResume({ ...resume, basics: { ...resume.basics, name: e.target.value } })}
            className="input"
            placeholder="Nama"
          />
          <input
            value={resume.basics.label}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setResume({ ...resume, basics: { ...resume.basics, label: e.target.value } })}
            className="input"
            placeholder="Label / Jabatan"
          />
          <input
            value={resume.basics.email}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setResume({ ...resume, basics: { ...resume.basics, email: e.target.value } })}
            className="input"
            type="email"
            placeholder="Email"
          />
          <input
            value={resume.basics.url}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setResume({ ...resume, basics: { ...resume.basics, url: e.target.value } })}
            className="input"
            placeholder="Website"
          />
          <input
            value={resume.basics.location?.city ?? ''}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setResume({ ...resume, basics: { ...resume.basics, location: { ...resume.basics.location, city: e.target.value } } })}
            className="input"
            placeholder="Kota"
          />
        </div>
        <textarea
          value={resume.basics.summary}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setResume({ ...resume, basics: { ...resume.basics, summary: e.target.value } })}
          className="input h-24"
          placeholder="Ringkasan"
        />
      </section>

      <section className="card p-4 space-y-4">
        <h3 className="font-medium text-muted">Profil Sosial</h3>
        {resume.basics.profiles.map((profile, i) => (
          <div key={i} className="grid gap-2 sm:grid-cols-3">
            <input
              value={profile.network}
              onChange={(e) => setResume({ ...resume, basics: { ...resume.basics, profiles: resume.basics.profiles.map((p, idx) => idx === i ? { ...p, network: e.target.value } : p) } })}
              className="input"
              placeholder="Platform"
            />
            <input
              value={profile.username}
              onChange={(e) => setResume({ ...resume, basics: { ...resume.basics, profiles: resume.basics.profiles.map((p, idx) => idx === i ? { ...p, username: e.target.value } : p) } })}
              className="input"
              placeholder="Username"
            />
            <input
              value={profile.url}
              onChange={(e) => setResume({ ...resume, basics: { ...resume.basics, profiles: resume.basics.profiles.map((p, idx) => idx === i ? { ...p, url: e.target.value } : p) } })}
              className="input"
              placeholder="URL"
            />
          </div>
        ))}
        <button
          type="button"
          onClick={() => setResume({ ...resume, basics: { ...resume.basics, profiles: [...resume.basics.profiles, { network: '', username: '', url: '' }] } })}
          className="btn-ghost text-xs"
        >
          + Tambah Profil
        </button>
      </section>

      <section className="card p-4 space-y-4">
        <h3 className="font-medium text-muted">Pengalaman Kerja</h3>
        {resume.work.map((job, i) => (
          <div key={i} className="space-y-2 p-3 border border-line rounded-lg">
            <div className="grid gap-2 sm:grid-cols-3">
              <input
                value={job.name}
                onChange={(e) => setResume({ ...resume, work: resume.work.map((j, idx) => idx === i ? { ...j, name: e.target.value } : j) })}
                className="input"
                placeholder="Perusahaan"
              />
              <input
                value={job.position}
                onChange={(e) => setResume({ ...resume, work: resume.work.map((j, idx) => idx === i ? { ...j, position: e.target.value } : j) })}
                className="input"
                placeholder="Posisi"
              />
              <input
                value={job.startDate}
                onChange={(e) => setResume({ ...resume, work: resume.work.map((j, idx) => idx === i ? { ...j, startDate: e.target.value } : j) })}
                className="input"
                type="month"
              />
            </div>
            <input
              value={job.endDate ?? ''}
              onChange={(e) => setResume({ ...resume, work: resume.work.map((j, idx) => idx === i ? { ...j, endDate: e.target.value || undefined } : j) })}
              className="input"
              type="month"
              placeholder="Tanggal berakhir (kosongkan jika masih bekerja)"
            />
            <textarea
              value={job.summary}
              onChange={(e) => setResume({ ...resume, work: resume.work.map((j, idx) => idx === i ? { ...j, summary: e.target.value } : j) })}
              className="input h-20"
              placeholder="Ringkasan pekerjaan"
            />
            <div className="space-y-1">
              <label className="text-xs font-medium">Highlights (satu per baris):</label>
              <textarea
                value={job.highlights.join('\n')}
                onChange={(e) => setResume({ ...resume, work: resume.work.map((j, idx) => idx === i ? { ...j, highlights: e.target.value.split('\n').filter(Boolean) } : j) })}
                className="input h-32"
                placeholder="Highlights dipisahkan dengan enter"
              />
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={() => setResume({ ...resume, work: [...resume.work, { name: '', position: '', startDate: '', summary: '', highlights: [] }] })}
          className="btn-ghost text-xs"
        >
          + Tambah Pengalaman
        </button>
      </section>

      <section className="card p-4 space-y-4">
        <h3 className="font-medium text-muted">Pendidikan</h3>
        {resume.education.map((edu, i) => (
          <div key={i} className="space-y-2 p-3 border border-line rounded-lg">
            <div className="grid gap-2 sm:grid-cols-3">
              <input
                value={edu.institution}
                onChange={(ev: React.ChangeEvent<HTMLInputElement>) => setResume({ ...resume, education: resume.education.map((e, idx) => idx === i ? { ...e, institution: ev.target.value } : e) })}
                className="input"
                placeholder="Institusi"
              />
              <input
                value={edu.area}
                onChange={(ev: React.ChangeEvent<HTMLInputElement>) => setResume({ ...resume, education: resume.education.map((e, idx) => idx === i ? { ...e, area: ev.target.value } : e) })}
                className="input"
                placeholder="Jurusan"
              />
              <input
                value={edu.studyType}
                onChange={(ev: React.ChangeEvent<HTMLInputElement>) => setResume({ ...resume, education: resume.education.map((e, idx) => idx === i ? { ...e, studyType: ev.target.value } : e) })}
                className="input"
                placeholder="Jenjang"
              />
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <input
                value={edu.startDate}
                onChange={(ev: React.ChangeEvent<HTMLInputElement>) => setResume({ ...resume, education: resume.education.map((e, idx) => idx === i ? { ...e, startDate: ev.target.value } : e) })}
                className="input"
                type="month"
              />
              <input
                value={edu.endDate ?? ''}
                onChange={(ev: React.ChangeEvent<HTMLInputElement>) => setResume({ ...resume, education: resume.education.map((e, idx) => idx === i ? { ...e, endDate: ev.target.value || undefined } : e) })}
                className="input"
                type="month"
              />
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={() => setResume({ ...resume, education: [...resume.education, { institution: '', area: '', studyType: '', startDate: '', endDate: '' }] })}
          className="btn-ghost text-xs"
        >
          + Tambah Pendidikan
        </button>
      </section>

      <section className="card p-4 space-y-4">
        <h3 className="font-medium text-muted">Keahlian</h3>
        {resume.skills.map((skill, i) => (
          <div key={i} className="space-y-2 p-3 border border-line rounded-lg">
            <input
              value={skill.name}
              onChange={(e) => setResume({ ...resume, skills: resume.skills.map((s, idx) => idx === i ? { ...s, name: e.target.value } : s) })}
              className="input"
              placeholder="Kategori"
            />
            <input
              value={skill.keywords.join(', ')}
              onChange={(ev: React.ChangeEvent<HTMLInputElement>) => setResume({ ...resume, skills: resume.skills.map((s, idx) => idx === i ? { ...s, keywords: ev.target.value.split(',').map((t) => t.trim()).filter(Boolean) } : s) })}
              className="input"
              placeholder="Kata kunci (dipisahkan koma)"
            />
          </div>
        ))}
        <button
          type="button"
          onClick={() => setResume({ ...resume, skills: [...resume.skills, { name: '', keywords: [] }] })}
          className="btn-ghost text-xs"
        >
          + Tambah Kategori Keahlian
        </button>
      </section>

      <section className="card p-4 space-y-4">
        <h3 className="font-medium text-muted">Sertifikat</h3>
        {resume.certificates.map((cert, i) => (
          <div key={i} className="space-y-2 p-3 border border-line rounded-lg">
            <div className="grid gap-2 sm:grid-cols-3">
              <input
                value={cert.name}
                onChange={(e) => setResume({ ...resume, certificates: resume.certificates.map((c, idx) => idx === i ? { ...c, name: e.target.value } : c) })}
                className="input"
                placeholder="Nama Sertifikat"
              />
              <input
                value={cert.issuer}
                onChange={(e) => setResume({ ...resume, certificates: resume.certificates.map((c, idx) => idx === i ? { ...c, issuer: e.target.value } : c) })}
                className="input"
                placeholder="Penerbit"
              />
              <input
                value={cert.date}
                onChange={(e) => setResume({ ...resume, certificates: resume.certificates.map((c, idx) => idx === i ? { ...c, date: e.target.value } : c) })}
                className="input"
                type="month"
              />
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={() => setResume({ ...resume, certificates: [...resume.certificates, { name: '', issuer: '', date: '' }] })}
          className="btn-ghost text-xs"
        >
          + Tambah Sertifikat
        </button>
      </section>

      <section className="card p-4 space-y-4">
        <h3 className="font-medium text-muted">Bahasa</h3>
        {resume.languages.map((lang, i) => (
          <div key={i} className="grid gap-2 sm:grid-cols-2">
            <input
              value={lang.language}
              onChange={(e) => setResume({ ...resume, languages: resume.languages.map((l, idx) => idx === i ? { ...l, language: e.target.value } : l) })}
              className="input"
              placeholder="Bahasa"
            />
            <input
              value={lang.fluency}
              onChange={(e) => setResume({ ...resume, languages: resume.languages.map((l, idx) => idx === i ? { ...l, fluency: e.target.value } : l) })}
              className="input"
              placeholder="Kelancaran"
            />
          </div>
        ))}
        <button
          type="button"
          onClick={() => setResume({ ...resume, languages: [...resume.languages, { language: '', fluency: '' }] })}
          className="btn-ghost text-xs"
        >
          + Tambah Bahasa
        </button>
      </section>
    </div>
  )

  // Projects Editor
  const ProjectsEditor = () => (
    <div className="space-y-6 max-w-4xl">
      <h2 className="text-xl font-semibold">Editor Proyek</h2>
      {projects.map((project, i) => (
        <div key={i} className="card p-4 space-y-4 border-2 border-accent/20">
          <div className="flex items-center justify-between">
            <h3 className="font-medium">Proyek #{i + 1}</h3>
            <button
              type="button"
              onClick={() => setProjects(projects.filter((_, idx) => idx !== i))}
              className="btn-ghost text-sm text-red-500 hover:text-red-600"
            >
              Hapus
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <input
              value={project.slug}
              onChange={(e) => setProjects(projects.map((p, idx) => idx === i ? { ...p, slug: e.target.value } : p))}
              className="input"
              placeholder="Slug"
            />
            <input
              value={project.title}
              onChange={(e) => setProjects(projects.map((p, idx) => idx === i ? { ...p, title: e.target.value } : p))}
              className="input"
              placeholder="Judul"
            />
            <input
              value={project.year}
              onChange={(e) => setProjects(projects.map((p, idx) => idx === i ? { ...p, year: e.target.value } : p))}
              className="input"
              placeholder="Tahun"
            />
            <input
              value={project.role}
              onChange={(e) => setProjects(projects.map((p, idx) => idx === i ? { ...p, role: e.target.value } : p))}
              className="input"
              placeholder="Peran"
            />
          </div>

          <input
            value={project.subtitle}
            onChange={(e) => setProjects(projects.map((p, idx) => idx === i ? { ...p, subtitle: e.target.value } : p))}
            className="input"
            placeholder="Subjudul"
          />

          <textarea
            value={project.summary}
            onChange={(e) => setProjects(projects.map((p, idx) => idx === i ? { ...p, summary: e.target.value } : p))}
            className="input h-20"
            placeholder="Ringkasan"
          />

          <div className="space-y-1">
            <label className="text-xs font-medium">Tech Stack (dipisahkan koma):</label>
            <input
              value={project.stack.join(', ')}
              onChange={(e) => setProjects(projects.map((p, idx) => idx === i ? { ...p, stack: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) } : p))}
              className="input"
              placeholder="React, TypeScript, dll"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium">Highlights (satu per baris):</label>
            <textarea
              value={project.highlights.join('\n')}
              onChange={(e) => setProjects(projects.map((p, idx) => idx === i ? { ...p, highlights: e.target.value.split('\n').filter(Boolean) } : p))}
              className="input h-24"
              placeholder="Highlight 1\nHighlight 2\n..."
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium">Body / Deskripsi panjang:</label>
            <textarea
              value={project.body.join('\n\n')}
              onChange={(e) => setProjects(projects.map((p, idx) => idx === i ? { ...p, body: e.target.value.split('\n\n').map((p) => p.trim()).filter(Boolean) } : p))}
              className="input h-32"
              placeholder="Paragraf 1\n\nParagraf 2\n\n..."
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <input
              value={project.links.live ?? ''}
              onChange={(e) => setProjects(projects.map((p, idx) => idx === i ? { ...p, links: { ...p.links, live: e.target.value || undefined } } : p))}
              className="input"
              placeholder="Link Live"
            />
            <input
              value={project.links.repo ?? ''}
              onChange={(e) => setProjects(projects.map((p, idx) => idx === i ? { ...p, links: { ...p.links, repo: e.target.value || undefined } } : p))}
              className="input"
              placeholder="Repo GitHub"
            />
          </div>

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={project.featured ?? false}
              onChange={(e) => setProjects(projects.map((p, idx) => idx === i ? { ...p, featured: e.target.checked } : p))}
              className="size-4 accent-accent"
            />
            <span className="text-xs">Proyek unggulan</span>
          </label>
        </div>
      ))}

      <button
        type="button"
        onClick={() => setProjects([...projects, { slug: '', title: '', subtitle: '', year: '', role: '', stack: [], summary: '', highlights: [], body: [], links: {}, featured: false }])}
        className="btn-primary"
      >
        + Tambah Proyek Baru
      </button>
    </div>
  )

  // About / Site Editor
  const AboutEditor = () => (
    <div className="space-y-6 max-w-2xl">
      <h2 className="text-xl font-semibold">Editor Tentang / Situs</h2>

      <section className="card p-4 space-y-4">
        <h3 className="font-medium text-muted">Identitas Situs</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            value={siteData.name}
            onChange={(e) => setSiteData({ ...siteData, name: e.target.value })}
            className="input"
            placeholder="Nama"
          />
          <input
            value={siteData.role}
            onChange={(e) => setSiteData({ ...siteData, role: e.target.value })}
            className="input"
            placeholder="Peran / Jabatan"
          />
          <input
            value={siteData.url}
            onChange={(e) => setSiteData({ ...siteData, url: e.target.value })}
            className="input"
            placeholder="URL Situs"
          />
          <input
            value={siteData.email}
            onChange={(e) => setSiteData({ ...siteData, email: e.target.value })}
            className="input"
            type="email"
            placeholder="Email"
          />
        </div>
        <input
          value={siteData.location}
          onChange={(e) => setSiteData({ ...siteData, location: e.target.value })}
          className="input"
          placeholder="Lokasi"
        />
        <textarea
          value={siteData.description}
          onChange={(e) => setSiteData({ ...siteData, description: e.target.value })}
          className="input h-20"
          placeholder="Deskripsi (SEO)"
        />
      </section>

      <section className="card p-4 space-y-4">
        <h3 className="font-medium text-muted">Media Sosial</h3>
        {siteData.socials.map((social, i) => (
          <div key={i} className="grid gap-2 sm:grid-cols-2">
            <input
              value={social.label}
              onChange={(e) => setSiteData({ ...siteData, socials: siteData.socials.map((s, idx) => idx === i ? { ...s, label: e.target.value } : s) })}
              className="input"
              placeholder="Label"
            />
            <input
              value={social.href}
              onChange={(e) => setSiteData({ ...siteData, socials: siteData.socials.map((s, idx) => idx === i ? { ...s, href: e.target.value } : s) })}
              className="input"
              placeholder="URL"
            />
          </div>
        ))}
        <button
          type="button"
          onClick={() => setSiteData({ ...siteData, socials: [...siteData.socials, { label: '', href: '' }] })}
          className="btn-ghost text-xs"
        >
          + Tambah Sosial Media
        </button>
      </section>
    </div>
  )

  const tabs = [
    { id: 'cv', label: 'CV / Resume' },
    { id: 'projects', label: 'Proyek' },
    { id: 'about', label: 'Tentang' },
  ] as const

  return (
    <>
      <Seo title="Admin Editor" description="Editor untuk CV, Proyek, dan Tentang" path="/admin" />

      <div className="mx-auto max-w-6xl px-6 py-8">
        <div className="flex items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-semibold">Editor Konten</h1>
            <p className="text-muted text-sm">
              Edit CV, Proyek, dan Tentang secara real-time. Perubahan disimpan di browser (localStorage).
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/" className="btn-ghost text-sm">← Kembali ke Situs</Link>
            <button onClick={handleSave} disabled={saving} className="btn-primary">
              {saving ? 'Menyimpan...' : saved ? 'Tersimpan ✓' : 'Simpan Perubahan'}
            </button>
          </div>
        </div>

        <div className="card overflow-hidden">
          <div className="border-b border-line flex gap-1 p-1 bg-elev/50">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                  activeTab === tab.id
                    ? 'bg-accent text-white shadow-sm'
                    : 'text-muted hover:text-fg hover:bg-elev'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-6 overflow-y-auto max-h-[calc(100vh-200px)]">
            {activeTab === 'cv' && <CvEditor />}
            {activeTab === 'projects' && <ProjectsEditor />}
            {activeTab === 'about' && <AboutEditor />}
          </div>
        </div>

        <p className="mt-4 text-sm text-muted text-center">
          Data disimpan di localStorage browser. Untuk kembali ke data asli, hapus localStorage atau buka mode incognito.
        </p>
      </div>
    </>
  )
}