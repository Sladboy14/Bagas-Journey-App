import { Seo } from '@/components/Seo'
import { getResume, getSite } from '@/lib/storage'
import { formatRange } from '@/lib/format'

export default function AboutPage() {
  const resume = getResume()
  const siteData = getSite()
  return (
    <>
      <Seo
        title={`Tentang — ${siteData.name}`}
        description="Latar belakang, pengalaman kerja, pendidikan, dan sertifikasi."
        path="/about"
      />

      <div className="mx-auto max-w-3xl px-6 py-16 sm:py-20">
        <p className="font-mono text-xs tracking-[0.2em] text-accent uppercase">Tentang</p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
          {resume.basics.name}
        </h1>
        <p className="mt-4 leading-relaxed text-muted">{resume.basics.summary}</p>

        <section className="mt-14">
          <h2 className="text-xl font-semibold tracking-tight">Pengalaman</h2>
          <ol className="mt-6">
            {resume.work.map((job) => (
              <li
                key={`${job.name}-${job.startDate}`}
                className="relative border-l border-line pb-10 pl-6 last:pb-0"
              >
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 -left-[5px] size-2.5 rounded-full border-2 border-bg bg-accent"
                />
                <p className="font-mono text-[11px] tracking-wider text-muted uppercase">
                  {formatRange(job.startDate, job.endDate)}
                </p>
                <h3 className="mt-1 text-lg font-semibold">
                  {job.position} · {job.name}
                </h3>
                {job.summary && <p className="mt-2 text-sm text-muted">{job.summary}</p>}
                <ul className="mt-3 space-y-2">
                  {job.highlights.map((highlight) => (
                    <li key={highlight} className="flex gap-3 text-sm leading-relaxed text-muted">
                      <span
                        aria-hidden="true"
                        className="mt-2 size-1.5 shrink-0 rounded-full bg-accent"
                      />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-6">
          <h2 className="text-xl font-semibold tracking-tight">Pendidikan</h2>
          <ul className="mt-6 space-y-4">
            {resume.education.map((item) => (
              <li key={item.institution}>
                <p className="font-mono text-[11px] tracking-wider text-muted uppercase">
                  {formatRange(item.startDate, item.endDate)}
                </p>
                <p className="mt-1 font-medium">
                  {item.studyType ? `${item.studyType} ` : ''}
                  {item.area}
                </p>
                <p className="text-sm text-muted">{item.institution}</p>
              </li>
            ))}
          </ul>
        </section>

        {resume.certificates.length > 0 && (
          <section className="mt-14">
            <h2 className="text-xl font-semibold tracking-tight">Sertifikasi</h2>
            <ul className="mt-6 space-y-3">
              {resume.certificates.map((certificate) => (
                <li key={certificate.name} className="text-sm">
                  <span className="font-medium">{certificate.name}</span>
                  <span className="text-muted">
                    {certificate.issuer ? ` · ${certificate.issuer}` : ''}
                    {certificate.date ? ` · ${certificate.date.slice(0, 4)}` : ''}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mt-14">
          <h2 className="text-xl font-semibold tracking-tight">Bahasa</h2>
          <ul className="mt-6 flex flex-wrap gap-3">
            {resume.languages.map((language) => (
              <li key={language.language} className="chip">
                {language.language}
                {language.fluency ? ` — ${language.fluency}` : ''}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}
