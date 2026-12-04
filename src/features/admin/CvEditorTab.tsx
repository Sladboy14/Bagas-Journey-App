import type { Dispatch, SetStateAction } from 'react'
import type { Resume } from '@/content'
import { AddButton, Field, ItemCard, Section, inputClass } from './AdminPrimitives'
import { CV_BUDGET, getItemKey, moveItem, removeAt, splitLines, updateAt } from './contentDraft'

function countNonEmpty(items: string[]): number {
  return items.filter((item) => item.trim().length > 0).length
}

function longestLineLength(items: string[]): number {
  return items.reduce((max, item) => Math.max(max, item.trim().length), 0)
}

export function CvEditorTab({
  draft,
  setDraft,
}: {
  draft: Resume
  setDraft: Dispatch<SetStateAction<Resume>>
}) {
  function setBasics(patch: Partial<Resume['basics']>) {
    setDraft((current) => ({ ...current, basics: { ...current.basics, ...patch } }))
  }

  const summaryLength = draft.basics.summary.trim().length

  return (
    <>
      <Section
        title="Identitas"
        description="Dipakai di header CV, beranda, dan meta deskripsi."
      >
        <div className="grid gap-4 sm:grid-cols-2">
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
          <Field
            label="Ringkasan"
            hint="2–4 kalimat. Jadi meta description CV."
            counter={`${summaryLength} / ±${CV_BUDGET.summaryMaxChars} kar`}
            counterWarn={summaryLength > CV_BUDGET.summaryMaxChars}
            full
          >
            <textarea
              className={`${inputClass} min-h-28`}
              value={draft.basics.summary}
              onChange={(event) => setBasics({ summary: event.target.value })}
            />
          </Field>

          <div className="space-y-3 sm:col-span-2">
            <p className="font-mono text-[10px] tracking-wider text-muted uppercase">Profil</p>
            {draft.basics.profiles.map((profile, index) => (
              <div key={getItemKey(profile)} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
                <input
                  className={inputClass}
                  placeholder="GitHub"
                  value={profile.network}
                  onChange={(event) =>
                    setBasics({
                      profiles: updateAt(draft.basics.profiles, index, {
                        network: event.target.value,
                      }),
                    })
                  }
                />
                <input
                  className={inputClass}
                  placeholder="https://github.com/..."
                  value={profile.url}
                  onChange={(event) =>
                    setBasics({
                      profiles: updateAt(draft.basics.profiles, index, { url: event.target.value }),
                    })
                  }
                />
                <button
                  type="button"
                  onClick={() =>
                    setBasics({
                      profiles: removeAt(draft.basics.profiles, index),
                    })
                  }
                  className="rounded-md px-2 text-xs text-red-600 transition-colors hover:bg-red-500/10 dark:text-red-400"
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
        </div>
      </Section>

      <Section
        title="Pengalaman kerja"
        description="Urutkan dari yang terbaru. Tanggal pakai format YYYY-MM."
        action={<span className="font-mono text-[11px] text-muted">{draft.work.length} entri</span>}
      >
        {draft.work.map((job, index) => {
          const bulletCount = countNonEmpty(job.highlights)
          const maxBullet = longestLineLength(job.highlights)
          const overBudget =
            bulletCount > CV_BUDGET.workMaxBullets || maxBullet > CV_BUDGET.highlightMaxChars

          return (
            <ItemCard
              key={getItemKey(job)}
              title={job.position.trim() || `Pengalaman ${index + 1}`}
              subtitle={job.name.trim() || undefined}
              badge={job.startDate ? `${job.startDate} – ${job.endDate ?? 'Sekarang'}` : undefined}
              index={index}
              total={draft.work.length}
              defaultCollapsed={index > 0 && Boolean(job.position.trim() || job.name.trim())}
              onMove={(delta) =>
                setDraft((current) => ({ ...current, work: moveItem(current.work, index, delta) }))
              }
              onRemove={() =>
                setDraft((current) => ({ ...current, work: removeAt(current.work, index) }))
              }
            >
              <Field label="Posisi">
                <input
                  className={inputClass}
                  value={job.position}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      work: updateAt(current.work, index, { position: event.target.value }),
                    }))
                  }
                />
              </Field>
              <Field label="Perusahaan">
                <input
                  className={inputClass}
                  value={job.name}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      work: updateAt(current.work, index, { name: event.target.value }),
                    }))
                  }
                />
              </Field>
              <Field label="Mulai" hint="YYYY-MM">
                <input
                  className={inputClass}
                  value={job.startDate}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      work: updateAt(current.work, index, { startDate: event.target.value }),
                    }))
                  }
                />
              </Field>
              <Field label="Selesai" hint="Kosongkan jika masih bekerja">
                <input
                  className={inputClass}
                  value={job.endDate ?? ''}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      work: updateAt(current.work, index, {
                        endDate: event.target.value || undefined,
                      }),
                    }))
                  }
                />
              </Field>
              <Field label="Ringkasan peran" full>
                <textarea
                  className={`${inputClass} min-h-20`}
                  value={job.summary ?? ''}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      work: updateAt(current.work, index, { summary: event.target.value }),
                    }))
                  }
                />
              </Field>
              <Field
                label="Pencapaian"
                hint={`Satu baris = satu bullet. Disarankan maks ${CV_BUDGET.workMaxBullets} bullet, ±${CV_BUDGET.highlightMaxChars} kar/bullet.`}
                counter={`${bulletCount} bullet · maks ${maxBullet} kar`}
                counterWarn={overBudget}
                full
              >
                <textarea
                  className={`${inputClass} min-h-24`}
                  value={job.highlights.join('\n')}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      work: updateAt(current.work, index, {
                        highlights: splitLines(event.target.value),
                      }),
                    }))
                  }
                />
              </Field>
            </ItemCard>
          )
        })}
        <AddButton
          label="Tambah pengalaman"
          onClick={() =>
            setDraft((current) => ({
              ...current,
              work: [
                ...current.work,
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

      <Section
        title="Pendidikan"
        description="Cukup yang relevan; tidak perlu semua."
        action={
          <span className="font-mono text-[11px] text-muted">{draft.education.length} entri</span>
        }
      >
        {draft.education.map((item, index) => (
          <ItemCard
            key={getItemKey(item)}
            title={item.institution.trim() || `Pendidikan ${index + 1}`}
            subtitle={item.area.trim() || undefined}
            badge={item.studyType?.trim() || undefined}
            index={index}
            total={draft.education.length}
            defaultCollapsed={index > 0 && Boolean(item.institution.trim())}
            onMove={(delta) =>
              setDraft((current) => ({
                ...current,
                education: moveItem(current.education, index, delta),
              }))
            }
            onRemove={() =>
              setDraft((current) => ({
                ...current,
                education: removeAt(current.education, index),
              }))
            }
          >
            <Field label="Institusi">
              <input
                className={inputClass}
                value={item.institution}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    education: updateAt(current.education, index, {
                      institution: event.target.value,
                    }),
                  }))
                }
              />
            </Field>
            <Field label="Program studi">
              <input
                className={inputClass}
                value={item.area}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    education: updateAt(current.education, index, { area: event.target.value }),
                  }))
                }
              />
            </Field>
            <Field label="Jenjang">
              <input
                className={inputClass}
                value={item.studyType ?? ''}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    education: updateAt(current.education, index, {
                      studyType: event.target.value || undefined,
                    }),
                  }))
                }
              />
            </Field>
            <Field label="Nilai / IPK" hint="Opsional">
              <input
                className={inputClass}
                value={item.score ?? ''}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    education: updateAt(current.education, index, {
                      score: event.target.value || undefined,
                    }),
                  }))
                }
              />
            </Field>
            <Field label="Mulai" hint="YYYY-MM">
              <input
                className={inputClass}
                value={item.startDate ?? ''}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    education: updateAt(current.education, index, {
                      startDate: event.target.value || undefined,
                    }),
                  }))
                }
              />
            </Field>
            <Field label="Selesai" hint="YYYY-MM">
              <input
                className={inputClass}
                value={item.endDate ?? ''}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    education: updateAt(current.education, index, {
                      endDate: event.target.value || undefined,
                    }),
                  }))
                }
              />
            </Field>
          </ItemCard>
        ))}
        <AddButton
          label="Tambah pendidikan"
          onClick={() =>
            setDraft((current) => ({
              ...current,
              education: [
                ...current.education,
                { institution: '', area: '', studyType: '', startDate: undefined, endDate: undefined },
              ],
            }))
          }
        />
      </Section>

      <Section
        title="Keahlian"
        description="Kelompokkan per kategori. Satu baris = satu kata kunci."
        action={
          <span className="font-mono text-[11px] text-muted">{draft.skills.length} kelompok</span>
        }
      >
        {draft.skills.map((group, index) => (
          <ItemCard
            key={getItemKey(group)}
            title={group.name.trim() || `Kelompok ${index + 1}`}
            badge={`${countNonEmpty(group.keywords)} item`}
            index={index}
            total={draft.skills.length}
            defaultCollapsed={index > 0 && Boolean(group.name.trim())}
            onMove={(delta) =>
              setDraft((current) => ({
                ...current,
                skills: moveItem(current.skills, index, delta),
              }))
            }
            onRemove={() =>
              setDraft((current) => ({
                ...current,
                skills: removeAt(current.skills, index),
              }))
            }
          >
            <Field label="Nama kelompok">
              <input
                className={inputClass}
                value={group.name}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    skills: updateAt(current.skills, index, { name: event.target.value }),
                  }))
                }
              />
            </Field>
            <Field label="Tingkat" hint="Opsional">
              <input
                className={inputClass}
                value={group.level ?? ''}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    skills: updateAt(current.skills, index, {
                      level: event.target.value || undefined,
                    }),
                  }))
                }
              />
            </Field>
            <Field label="Kata kunci" hint="Satu per baris" full>
              <textarea
                className={`${inputClass} min-h-24`}
                value={group.keywords.join('\n')}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    skills: updateAt(current.skills, index, {
                      keywords: splitLines(event.target.value),
                    }),
                  }))
                }
              />
            </Field>
          </ItemCard>
        ))}
        <AddButton
          label="Tambah kelompok keahlian"
          onClick={() =>
            setDraft((current) => ({
              ...current,
              skills: [...current.skills, { name: '', keywords: [] }],
            }))
          }
        />
      </Section>

      <Section
        title="Sertifikasi"
        description="Yang relevan dengan posisi yang dituju."
        action={
          <span className="font-mono text-[11px] text-muted">
            {draft.certificates.length} sertifikat
          </span>
        }
      >
        {draft.certificates.map((item, index) => (
          <ItemCard
            key={getItemKey(item)}
            title={item.name.trim() || `Sertifikat ${index + 1}`}
            subtitle={item.issuer?.trim() || undefined}
            badge={item.date || undefined}
            index={index}
            total={draft.certificates.length}
            defaultCollapsed={index > 0 && Boolean(item.name.trim())}
            onMove={(delta) =>
              setDraft((current) => ({
                ...current,
                certificates: moveItem(current.certificates, index, delta),
              }))
            }
            onRemove={() =>
              setDraft((current) => ({
                ...current,
                certificates: removeAt(current.certificates, index),
              }))
            }
          >
            <Field label="Nama sertifikat">
              <input
                className={inputClass}
                value={item.name}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    certificates: updateAt(current.certificates, index, {
                      name: event.target.value,
                    }),
                  }))
                }
              />
            </Field>
            <Field label="Penerbit">
              <input
                className={inputClass}
                value={item.issuer ?? ''}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    certificates: updateAt(current.certificates, index, {
                      issuer: event.target.value || undefined,
                    }),
                  }))
                }
              />
            </Field>
            <Field label="Tanggal" hint="YYYY-MM">
              <input
                className={inputClass}
                value={item.date ?? ''}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    certificates: updateAt(current.certificates, index, {
                      date: event.target.value || undefined,
                    }),
                  }))
                }
              />
            </Field>
            <Field label="Tautan" hint="Opsional">
              <input
                className={inputClass}
                value={item.url ?? ''}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    certificates: updateAt(current.certificates, index, {
                      url: event.target.value || undefined,
                    }),
                  }))
                }
              />
            </Field>
          </ItemCard>
        ))}
        <AddButton
          label="Tambah sertifikat"
          onClick={() =>
            setDraft((current) => ({
              ...current,
              certificates: [...current.certificates, { name: '', issuer: '', date: undefined }],
            }))
          }
        />
      </Section>

      <Section title="Bahasa" description="Bahasa yang benar-benar dipakai untuk bekerja.">
        {draft.languages.map((item, index) => (
          <div key={getItemKey(item)} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
            <input
              className={inputClass}
              placeholder="Indonesia"
              value={item.language}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  languages: updateAt(current.languages, index, {
                    language: event.target.value,
                  }),
                }))
              }
            />
            <input
              className={inputClass}
              placeholder="Bahasa ibu"
              value={item.fluency ?? ''}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  languages: updateAt(current.languages, index, {
                    fluency: event.target.value || undefined,
                  }),
                }))
              }
            />
            <button
              type="button"
              onClick={() =>
                setDraft((current) => ({
                  ...current,
                  languages: removeAt(current.languages, index),
                }))
              }
              className="rounded-md px-2 text-xs text-red-600 transition-colors hover:bg-red-500/10 dark:text-red-400"
            >
              Hapus
            </button>
          </div>
        ))}
        <AddButton
          label="Tambah bahasa"
          onClick={() =>
            setDraft((current) => ({
              ...current,
              languages: [...current.languages, { language: '' }],
            }))
          }
        />
      </Section>
    </>
  )
}
