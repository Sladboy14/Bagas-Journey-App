import { Seo } from '@/components/Seo'
import { getResume } from '@/lib/storage'
import { projects } from '@/content/projects'
import { formatRange } from '@/lib/format'

export default function CvPage() {
  const resume = getResume()
  const { basics } = resume
  const contact = [basics.email, basics.url, basics.location?.city].filter(Boolean).join(' · ')

  return (
    <>
      <Seo
        title={`CV — ${basics.name}`}
        description={`CV ${basics.name}, ${basics.label}. ${basics.summary}`}
        path="/cv"
      />

      <div className="print-reset mx-auto max-w-3xl px-6 py-12">
        <div className="no-print mb-10 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-elev p-5">
          <div>
            <h1 className="text-lg font-semibold">CV siap cetak</h1>
            <p className="mt-1 text-sm text-muted">
              Klik cetak, lalu pilih &quot;Simpan sebagai PDF&quot;. Ukuran A4, 1–2 halaman.
            </p>
          </div>
          <button type="button" onClick={() => window.print()} className="btn-primary">
            Cetak / Simpan PDF
          </button>
        </div>

        <article className="text-[0.95rem] leading-relaxed">
          <header className="border-b border-line pb-5">
            <h2 className="text-2xl font-semibold tracking-tight">{basics.name}</h2>
            <p className="text-muted">{basics.label}</p>
            <p className="mt-2 font-mono text-xs text-muted">{contact}</p>
            <p className="mt-1 font-mono text-xs text-muted">
              {basics.profiles.map((profile) => profile.network).join(' · ')}
            </p>
          </header>

          <section className="mt-6 print-break-avoid">
            <h3 className="font-mono text-[11px] tracking-[0.18em] text-accent uppercase">
              Ringkasan
            </h3>
            <p className="mt-2 text-muted">{basics.summary}</p>
          </section>

          <section className="mt-6">
            <h3 className="font-mono text-[11px] tracking-[0.18em] text-accent uppercase">
              Pengalaman
            </h3>
            <ul className="mt-3 space-y-4">
              {resume.work.map((job) => (
                <li key={`${job.name}-${job.startDate}`} className="print-break-avoid">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <p className="font-medium">
                      {job.position} · {job.name}
                    </p>
                    <p className="font-mono text-xs text-muted">
                      {formatRange(job.startDate, job.endDate)}
                    </p>
                  </div>
                  {job.summary && <p className="mt-1 text-sm text-muted">{job.summary}</p>}
                  <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm">
                    {job.highlights.map((highlight) => (
                      <li key={highlight}>{highlight}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-6">
            <h3 className="font-mono text-[11px] tracking-[0.18em] text-accent uppercase">
              Proyek
            </h3>
            <ul className="mt-3 space-y-3">
              {projects.map((project) => (
                <li key={project.slug} className="print-break-avoid">
                  <p className="font-medium">
                    {project.title} <span className="font-normal text-muted">· {project.year}</span>
                  </p>
                  <p className="text-sm">{project.highlights[0]}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-6 print-break-avoid">
            <h3 className="font-mono text-[11px] tracking-[0.18em] text-accent uppercase">
              Keahlian
            </h3>
            <ul className="mt-2 space-y-1 text-sm">
              {resume.skills.map((group) => (
                <li key={group.name}>
                  <span className="font-medium">{group.name}:</span>{' '}
                  <span className="text-muted">{group.keywords.join(', ')}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-6 print-break-avoid">
            <h3 className="font-mono text-[11px] tracking-[0.18em] text-accent uppercase">
              Pendidikan
            </h3>
            {resume.education.map((item) => (
              <div key={item.institution} className="mt-2 flex flex-wrap items-baseline justify-between gap-x-4 text-sm">
                <p>
                  <span className="font-medium">
                    {item.studyType ? `${item.studyType} ` : ''}
                    {item.area}
                  </span>{' '}
                  · {item.institution}
                </p>
                <p className="font-mono text-xs text-muted">
                  {formatRange(item.startDate, item.endDate)}
                </p>
              </div>
            ))}
          </section>

          {resume.certificates.length > 0 && (
            <section className="mt-6 print-break-avoid">
              <h3 className="font-mono text-[11px] tracking-[0.18em] text-accent uppercase">
                Sertifikasi
              </h3>
              <ul className="mt-2 space-y-1 text-sm">
                {resume.certificates.map((certificate) => (
                  <li key={certificate.name}>
                    {certificate.name}
                    {certificate.issuer ? ` · ${certificate.issuer}` : ''}
                    {certificate.date ? ` · ${certificate.date.slice(0, 4)}` : ''}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="mt-6 print-break-avoid">
            <h3 className="font-mono text-[11px] tracking-[0.18em] text-accent uppercase">
              Bahasa
            </h3>
            <p className="mt-2 text-sm text-muted">
              {resume.languages
                .map((language) => `${language.language} (${language.fluency ?? '-'})`)
                .join(' · ')}
            </p>
          </section>
        </article>
      </div>
    </>
  )
}
