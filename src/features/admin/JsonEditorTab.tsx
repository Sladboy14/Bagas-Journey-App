import { inputClass } from './AdminPrimitives'

export function JsonEditorTab({
  jsonText,
  jsonError,
  onChangeText,
  onReload,
  onFormat,
  onApply,
}: {
  jsonText: string
  jsonError: string | null
  onChangeText: (value: string) => void
  onReload: () => void
  onFormat: () => void
  onApply: () => void
}) {
  return (
    <section className="rounded-xl border border-line bg-elev p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">JSON mentah</h2>
          <p className="mt-1 text-sm text-muted">
            Satu dokumen berisi <span className="font-mono text-xs">resume</span> dan{' '}
            <span className="font-mono text-xs">projects</span>. Cocok untuk tempel massal atau
            memindahkan isi antar mesin.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onReload} className="btn-ghost py-2 text-sm">
            Muat ulang dari form
          </button>
          <button type="button" onClick={onFormat} className="btn-ghost py-2 text-sm">
            Rapikan format
          </button>
          <button type="button" onClick={onApply} className="btn-primary py-2 text-sm">
            Terapkan
          </button>
        </div>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-muted">
        Tab ini memuat ulang isi form setiap kali dibuka. Suntingan yang belum diterapkan akan
        hilang jika berpindah tab; terapkan dulu, lalu simpan ke file.
      </p>

      {jsonError && (
        <pre className="mt-3 max-h-40 overflow-auto rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs whitespace-pre-wrap text-red-700 dark:text-red-300">
          {jsonError}
        </pre>
      )}

      <textarea
        className={`${inputClass} mt-3 min-h-[28rem] font-mono text-xs leading-relaxed`}
        spellCheck={false}
        value={jsonText}
        onChange={(event) => onChangeText(event.target.value)}
      />
    </section>
  )
}
