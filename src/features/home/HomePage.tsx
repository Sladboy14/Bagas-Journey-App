import { Link } from 'react-router'
import { Seo } from '@/components/Seo'
import { getResume } from '@/lib/storage'
import { getProjects } from '@/lib/storage'

export default function HomePage() {
  const resume = getResume()
  const projects = getProjects()
  const featured = projects.filter((project) => project.featured).slice(0, 2)
  const stats = [
    { label: 'Proyek', value: String(projects.length) },
    { label: 'Pengalaman', value: String(resume.work.length) },
    { label: 'Sertifikat', value: String(resume.certificates.length) },
  ]

  return (
    <>
      <Seo
        title={`${resume.basics.name} — ${resume.basics.label}`}
        description={resume.basics.summary}
      />

      <section className="hero-glow">
        <div className="mx-auto max-w-5xl px-6 pt-20 pb-16 sm:pt-28 sm:pb-24">
          <p className="font-mono text-xs tracking-[0.2em] text-accent uppercase">
            Portofolio &amp; CV
          </p>
          <h1 className="mt-5 max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
            {resume.basics.name}
          </h1>
          <p className="mt-3 text-xl text-muted sm:text-2xl">{resume.basics.label}</p>
          <p className="mt-6 max-w-2xl leading-relaxed text-muted">{resume.basics.summary}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/projects" className="btn-primary">
              Lihat proyek
            </Link>
            <Link to="/cv" className="btn-ghost">
              Baca CV
            </Link>
          </div>

          <dl className="mt-14 grid max-w-lg grid-cols-3 gap-4 border-t border-line pt-6">
            {stats.map((stat) => (
              <div key={stat.label}>
                <dt className="font-mono text-[10px] tracking-wider text-muted uppercase sm:text-[11px]">
                  {stat.label}
                </dt>
                <dd className="mt-1 text-2xl font-semibold">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto max-w-5xl px-6 py-16">
          <div className="flex items-end justify-between gap-6">
            <h2 className="text-2xl font-semibold tracking-tight">Proyek pilihan</h2>
            <Link to="/projects" className="text-sm text-muted hover:text-accent">
              Semua proyek →
            </Link>
          </div>

          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {featured.map((project) => (
              <li key={project.slug}>
                <Link to={`/projects/${project.slug}`} className="card block h-full">
                  <p className="font-mono text-[11px] tracking-wider text-muted uppercase">
                    {project.year} · {project.role}
                  </p>
                  <h3 className="mt-3 text-lg font-semibold">{project.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{project.summary}</p>
                  <ul className="mt-4 flex flex-wrap gap-1.5">
                    {project.stack.slice(0, 4).map((item) => (
                      <li key={item} className="chip">
                        {item}
                      </li>
                    ))}
                  </ul>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto max-w-5xl px-6 py-16">
          <h2 className="text-2xl font-semibold tracking-tight">Keahlian</h2>
          <ul className="mt-8 grid gap-6 sm:grid-cols-3">
            {resume.skills.map((group) => (
              <li key={group.name}>
                <h3 className="font-mono text-[11px] tracking-wider text-accent uppercase">
                  {group.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {group.keywords.join(' · ')}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}
