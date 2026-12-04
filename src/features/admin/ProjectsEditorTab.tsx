import type { Dispatch, SetStateAction } from 'react'
import type { Project } from '@/content'
import { AddButton, Field, ItemCard, Section, Toggle, inputClass } from './AdminPrimitives'
import { CV_BUDGET, getItemKey, moveItem, removeAt, splitLines, toSlug, updateAt } from './contentDraft'

export function ProjectsEditorTab({
  projects,
  setProjects,
}: {
  projects: Project[]
  setProjects: Dispatch<SetStateAction<Project[]>>
}) {
  return (
    <Section
      title="Proyek"
      description="Dipakai halaman /projects, halaman detail, beranda, dan seksi Projects di CV. Urutan di sini = urutan tampil."
      action={
        <span className="font-mono text-[11px] text-muted">
          {projects.length} proyek (ideal CV: {CV_BUDGET.maxProjects})
        </span>
      }
    >
      {projects.map((project, index) => {
        const firstHighlightLen = project.highlights[0]?.trim().length ?? 0

        return (
          <ItemCard
            key={getItemKey(project)}
            title={project.title.trim() || `Proyek ${index + 1}`}
            subtitle={project.slug ? `/${project.slug}` : undefined}
            badge={project.featured ? 'Featured' : project.year || undefined}
            index={index}
            total={projects.length}
            defaultCollapsed={index > 0 && Boolean(project.title.trim())}
            onMove={(delta) => setProjects((current) => moveItem(current, index, delta))}
            onRemove={() => setProjects((current) => removeAt(current, index))}
          >
            <Field
              label="Slug"
              hint="Bagian URL: /projects/<slug>. Huruf kecil dan tanda hubung."
              action={
                project.title.trim() ? (
                  <button
                    type="button"
                    onClick={() =>
                      setProjects((current) =>
                        updateAt(current, index, { slug: toSlug(project.title) }),
                      )
                    }
                    className="font-mono text-[10px] text-accent hover:underline"
                  >
                    Dari judul
                  </button>
                ) : undefined
              }
            >
              <input
                className={inputClass}
                value={project.slug}
                onChange={(event) =>
                  setProjects((current) => updateAt(current, index, { slug: event.target.value }))
                }
              />
            </Field>
            <Field label="Tahun" hint="4 digit">
              <input
                className={inputClass}
                value={project.year}
                onChange={(event) =>
                  setProjects((current) => updateAt(current, index, { year: event.target.value }))
                }
              />
            </Field>
            <Field label="Judul">
              <input
                className={inputClass}
                value={project.title}
                onChange={(event) =>
                  setProjects((current) => updateAt(current, index, { title: event.target.value }))
                }
              />
            </Field>
            <Field label="Peran">
              <input
                className={inputClass}
                value={project.role}
                onChange={(event) =>
                  setProjects((current) => updateAt(current, index, { role: event.target.value }))
                }
              />
            </Field>
            <Field label="Subjudul" hint="Satu kalimat di bawah judul halaman detail." full>
              <input
                className={inputClass}
                value={project.subtitle}
                onChange={(event) =>
                  setProjects((current) =>
                    updateAt(current, index, { subtitle: event.target.value }),
                  )
                }
              />
            </Field>
            <Field label="Ringkasan" hint="Dipakai kartu proyek dan seksi Projects di CV." full>
              <textarea
                className={`${inputClass} min-h-24`}
                value={project.summary}
                onChange={(event) =>
                  setProjects((current) => updateAt(current, index, { summary: event.target.value }))
                }
              />
            </Field>
            <Field label="Tech stack" hint="Satu per baris" full>
              <textarea
                className={`${inputClass} min-h-20`}
                value={project.stack.join('\n')}
                onChange={(event) =>
                  setProjects((current) =>
                    updateAt(current, index, { stack: splitLines(event.target.value) }),
                  )
                }
              />
            </Field>
            <Field
              label="Pencapaian"
              hint="Satu baris = satu bullet. CV mencetak bullet pertama."
              counter={firstHighlightLen > 0 ? `bullet 1: ${firstHighlightLen} kar` : undefined}
              counterWarn={firstHighlightLen > CV_BUDGET.highlightMaxChars}
              full
            >
              <textarea
                className={`${inputClass} min-h-24`}
                value={project.highlights.join('\n')}
                onChange={(event) =>
                  setProjects((current) =>
                    updateAt(current, index, { highlights: splitLines(event.target.value) }),
                  )
                }
              />
            </Field>
            <Field label="Isi halaman detail" hint="Satu baris = satu paragraf. Tidak masuk CV/PDF." full>
              <textarea
                className={`${inputClass} min-h-32`}
                value={project.body.join('\n')}
                onChange={(event) =>
                  setProjects((current) =>
                    updateAt(current, index, { body: splitLines(event.target.value) }),
                  )
                }
              />
            </Field>
            <Field label="Tautan live" hint="Opsional">
              <input
                className={inputClass}
                value={project.links.live ?? ''}
                onChange={(event) =>
                  setProjects((current) =>
                    updateAt(current, index, {
                      links: { ...project.links, live: event.target.value || undefined },
                    }),
                  )
                }
              />
            </Field>
            <Field label="Tautan repo" hint="Opsional">
              <input
                className={inputClass}
                value={project.links.repo ?? ''}
                onChange={(event) =>
                  setProjects((current) =>
                    updateAt(current, index, {
                      links: { ...project.links, repo: event.target.value || undefined },
                    }),
                  )
                }
              />
            </Field>
            <div className="sm:col-span-2">
              <Toggle
                label="Tampilkan di beranda (featured)"
                checked={project.featured}
                onChange={(value) =>
                  setProjects((current) => updateAt(current, index, { featured: value }))
                }
              />
            </div>
          </ItemCard>
        )
      })}

      <AddButton
        label="Tambah proyek"
        onClick={() =>
          setProjects((current) => [
            ...current,
            {
              slug: '',
              title: '',
              subtitle: '',
              year: String(new Date().getFullYear()),
              role: '',
              stack: [],
              summary: '',
              highlights: [],
              body: [],
              links: {},
              featured: false,
            },
          ])
        }
      />
    </Section>
  )
}
