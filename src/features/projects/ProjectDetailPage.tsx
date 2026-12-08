import { Link, useParams } from 'react-router'
import { Seo } from '@/components/Seo'
import { getProjects } from '@/lib/storage'
import { getSite } from '@/lib/storage'

export default function ProjectDetailPage() {
  const { slug } = useParams()
  const projects = getProjects()
  const project = projects.find((item) => item.slug === slug)
  const siteData = getSite()

  if (!project) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-24">
        <Seo title="Proyek tidak ditemukan" description="Proyek yang dicari tidak tersedia." />
        <p className="font-mono text-xs tracking-[0.2em] text-accent uppercase">404</p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight">Proyek tidak ditemukan</h1>
        <p className="mt-3 text-muted">Mungkin tautannya berubah atau proyeknya sudah dihapus.</p>
        <Link to="/projects" className="btn-ghost mt-8">
          Kembali ke daftar proyek
        </Link>
      </div>
    )
  }

  return (
    <>
      <Seo
              title={`${project.title} — ${siteData.name}`}
              description={project.summary}
              path={`/projects/${project.slug}`}
            />

      <article className="mx-auto max-w-3xl px-6 py-16 sm:py-20">
        <Link to="/projects" className="font-mono text-xs tracking-wider text-muted hover:text-accent">
          ← Semua proyek
        </Link>

        <header className="mt-8 border-b border-line pb-8">
          <p className="font-mono text-[11px] tracking-wider text-accent uppercase">
            {project.year} · {project.role}
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            {project.title}
          </h1>
          <p className="mt-3 text-lg text-muted">{project.subtitle}</p>

          <ul className="mt-6 flex flex-wrap gap-1.5">
            {project.stack.map((item) => (
              <li key={item} className="chip">
                {item}
              </li>
            ))}
          </ul>

          {(project.links.live || project.links.repo) && (
            <div className="mt-6 flex flex-wrap gap-3">
              {project.links.live && (
                <a className="btn-ghost" href={project.links.live} target="_blank" rel="noreferrer">
                  Lihat situs
                </a>
              )}
              {project.links.repo && (
                <a className="btn-ghost" href={project.links.repo} target="_blank" rel="noreferrer">
                  Repositori
                </a>
              )}
            </div>
          )}
        </header>

        <div className="mt-10 space-y-5 leading-relaxed text-muted">
          {project.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        <section className="mt-12 rounded-xl border border-line bg-elev p-6 print-break-avoid">
          <h2 className="font-mono text-[11px] tracking-wider text-accent uppercase">Hasil</h2>
          <ul className="mt-4 space-y-3">
            {project.highlights.map((highlight) => (
              <li key={highlight} className="flex gap-3 text-sm leading-relaxed">
                <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
                <span>{highlight}</span>
              </li>
            ))}
          </ul>
        </section>
      </article>
    </>
  )
}
