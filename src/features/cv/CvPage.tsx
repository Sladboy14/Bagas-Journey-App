import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Seo } from '@/components/Seo'
import { projects, resume } from '@/content'
import { formatMonth, formatRangePlain } from '@/lib/format'

// Heading standar berbahasa Indonesia yang dikenali parser ATS.
const sectionTitles = {
  summary: 'Ringkasan Profesional',
  skills: 'Keahlian Utama',
  experience: 'Pengalaman Kerja',
  projects: 'Proyek',
  education: 'Pendidikan',
  certificates: 'Sertifikasi',
  languages: 'Bahasa',
}

function cleanUrl(url?: string): string {
  if (!url) return ''
  return url.replace(/^https?:\/\//, '').replace(/\/+$/, '')
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2>{title}</h2>
      <div className="mt-2">{children}</div>
    </section>
  )
}

export default function CvPage() {
  const { basics } = resume
  const countryNames: Record<string, string> = { ID: 'Indonesia' }
  const country = basics.location?.countryCode
    ? (countryNames[basics.location.countryCode] ?? basics.location.countryCode)
    : ''
  const location = [basics.location?.city, country].filter(Boolean).join(', ')
  const contact = [basics.email, basics.phone, location, cleanUrl(basics.url)].filter(Boolean)
  const profiles = basics.profiles.map((profile) => cleanUrl(profile.url)).filter(Boolean)

  return (
    <>
      <Seo
        title={`${basics.name} - CV - ${basics.label}`}
        description={`CV ${basics.name}, ${basics.label}. Format ATS satu kolom, siap diunggah ke portal lowongan.`}
        path="/cv"
      />

      <div className="print-reset mx-auto w-full max-w-[210mm] px-4 py-8 sm:px-0">
        <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-elev p-5">
          <div>
            <p className="text-lg font-semibold">CV format ATS</p>
            <p className="mt-1 max-w-xl text-sm text-muted">
              Satu kolom, tanpa foto, ikon, atau grafik. Klik cetak lalu pilih &quot;Simpan sebagai
              PDF&quot; (A4). Teks tetap bisa dibaca mesin.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/admin" className="btn-ghost">
              Edit isi CV
            </Link>
            <button type="button" onClick={() => window.print()} className="btn-primary">
              Cetak / Simpan PDF
            </button>
          </div>
        </div>

        <article className="cv-sheet shadow-xl">
          <header>
            <h1>{basics.name}</h1>
            <p className="cv-role">{basics.label}</p>
            <p className="cv-contact">{contact.join('  |  ')}</p>
            {profiles.length > 0 && <p className="cv-contact">{profiles.join('  |  ')}</p>}
          </header>

          <Section title={sectionTitles.summary}>
            <p>{basics.summary}</p>
          </Section>

          <Section title={sectionTitles.skills}>
            {resume.skills.map((group) => (
              <p key={group.name} className="cv-skill">
                <strong>{group.name}:</strong> {group.keywords.join(', ')}
              </p>
            ))}
          </Section>

          <Section title={sectionTitles.experience}>
            {resume.work.map((job) => (
              <div key={`${job.name}-${job.startDate}`} className="cv-item">
                <p className="cv-line">
                  <strong>{job.position}</strong>
                  {' | '}
                  {job.name}
                  {' | '}
                  {formatRangePlain(job.startDate, job.endDate)}
                </p>
                {job.summary && <p>{job.summary}</p>}
                {job.highlights.length > 0 && (
                  <ul>
                    {job.highlights.map((highlight) => (
                      <li key={highlight}>{highlight}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </Section>

          {projects.length > 0 && (
            <Section title={sectionTitles.projects}>
              {projects.map((project) => (
                <div key={project.slug} className="cv-item">
                  <p className="cv-line">
                    <strong>{project.title}</strong>
                    {' | '}
                    {project.year}
                    {' | '}
                    {project.stack.join(', ')}
                  </p>
                  <p>{project.summary}</p>
                  {project.highlights.length > 0 && (
                    <ul>
                      {project.highlights.slice(0, 1).map((highlight) => (
                        <li key={highlight}>{highlight}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </Section>
          )}

          <Section title={sectionTitles.education}>
            {resume.education.map((item) => (
              <p key={item.institution} className="cv-line">
                <strong>
                  {item.studyType ? `${item.studyType} ` : ''}
                  {item.area}
                </strong>
                {' | '}
                {item.institution}
                {' | '}
                {formatRangePlain(item.startDate, item.endDate)}
              </p>
            ))}
          </Section>

          {resume.certificates.length > 0 && (
            <Section title={sectionTitles.certificates}>
              {resume.certificates.map((certificate) => (
                <p key={certificate.name} className="cv-line">
                  {certificate.name}
                  {certificate.issuer ? ` | ${certificate.issuer}` : ''}
                  {certificate.date ? ` | ${formatMonth(certificate.date)}` : ''}
                </p>
              ))}
            </Section>
          )}

          <Section title={sectionTitles.languages}>
            <p>
              {resume.languages
                .map((language) => `${language.language} (${language.fluency ?? '-'})`)
                .join(', ')}
            </p>
          </Section>
        </article>
      </div>
    </>
  )
}
