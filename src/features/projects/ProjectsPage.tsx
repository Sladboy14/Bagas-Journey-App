import { Link } from 'react-router'
import { Seo } from '@/components/Seo'
import { getProjects } from '@/lib/storage'
import { getSite } from '@/lib/storage'

export default function ProjectsPage() {
  const projects = getProjects()
  const siteData = getSite()
  return (
    <>
      <Seo
              title={`Proyek — ${siteData.name}`}
              description="Daftar proyek yang pernah dikerjakan, lengkap dengan peran, teknologi, dan hasilnya."
              path="/projects"
            />

      <div className="mx-auto max-w-5xl px-6 py-16 sm:py-20">
        <p className="font-mono text-xs tracking-[0.2em] text-accent uppercase">Arsip</p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">Proyek</h1>
        <p className="mt-4 max-w-2xl leading-relaxed text-muted">
          Pilihan pekerjaan yang menunjukkan cara saya berpikir: masalah apa yang ada, apa yang saya
          kerjakan, dan hasil yang bisa diukur.
        </p>

        <ul className="mt-12 space-y-4">
          {projects.map((project) => (
            <li key={project.slug}>
              <Link
                to={`/projects/${project.slug}`}
                className="group grid gap-4 rounded-xl border border-line bg-elev p-6 transition-colors hover:border-accent/60 sm:grid-cols-[1fr_auto] sm:items-center"
              >
                <div>
                  <p className="font-mono text-[11px] tracking-wider text-muted uppercase">
                    {project.year} · {project.role}
                  </p>
                  <h2 className="mt-2 text-xl font-semibold group-hover:text-accent">
                    {project.title}
                  </h2>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
                    {project.summary}
                  </p>
                  <ul className="mt-4 flex flex-wrap gap-1.5">
                    {project.stack.map((item) => (
                      <li key={item} className="chip">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <span
                  aria-hidden="true"
                  className="hidden font-mono text-sm text-muted group-hover:text-accent sm:block"
                >
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
