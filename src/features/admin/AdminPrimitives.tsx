import { useState } from 'react'
import type { ReactNode } from 'react'

export type Notice = { kind: 'ok' | 'error' | 'info'; text: string }

export const inputClass =
  'w-full rounded-lg border border-line bg-bg px-3 py-2 text-base text-fg outline-none transition-colors focus:border-accent sm:text-sm'

export function Field({
  label,
  hint,
  counter,
  counterWarn,
  full,
  action,
  children,
}: {
  label: string
  hint?: string
  counter?: string
  counterWarn?: boolean
  full?: boolean
  action?: ReactNode
  children: ReactNode
}) {
  return (
    <label className={full ? 'block sm:col-span-2' : 'block'}>
      <span className="mb-1 flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] tracking-wider text-muted uppercase">{label}</span>
        <span className="flex items-center gap-2">
          {action}
          {counter && (
            <span
              className={
                counterWarn
                  ? 'font-mono text-[10px] text-amber-700 dark:text-amber-300'
                  : 'font-mono text-[10px] text-muted'
              }
            >
              {counter}
            </span>
          )}
        </span>
      </span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  )
}

export function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (value: boolean) => void
}) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-4 accent-[var(--accent)]"
      />
      {label}
    </label>
  )
}

export function ItemCard({
  title,
  subtitle,
  badge,
  index,
  total,
  defaultCollapsed = false,
  onMove,
  onRemove,
  children,
}: {
  title: string
  subtitle?: string
  badge?: string
  index: number
  total: number
  defaultCollapsed?: boolean
  onMove: (delta: number) => void
  onRemove: () => void
  children: ReactNode
}) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed)

  return (
    <div className="rounded-lg border border-line bg-bg p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setCollapsed((current) => !current)}
          aria-expanded={!collapsed}
          className="flex min-w-0 flex-1 items-center gap-2 text-left"
        >
          <span
            aria-hidden="true"
            className="inline-flex size-5 shrink-0 items-center justify-center rounded border border-line font-mono text-[11px] text-muted"
          >
            {collapsed ? '+' : '−'}
          </span>
          <span className="truncate text-sm font-medium text-fg">{title}</span>
          {subtitle && <span className="hidden truncate text-xs text-muted sm:inline">{subtitle}</span>}
          {badge && <span className="chip shrink-0 py-0.5 text-[10px]">{badge}</span>}
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onMove(-1)}
            disabled={index === 0}
            aria-label="Naikkan"
            title="Naikkan urutan"
            className="inline-flex size-8 items-center justify-center rounded-md border border-line text-sm text-muted transition-colors hover:border-accent hover:text-accent disabled:opacity-30"
          >
            ↑
          </button>
          <button
            type="button"
            onClick={() => onMove(1)}
            disabled={index === total - 1}
            aria-label="Turunkan"
            title="Turunkan urutan"
            className="inline-flex size-8 items-center justify-center rounded-md border border-line text-sm text-muted transition-colors hover:border-accent hover:text-accent disabled:opacity-30"
          >
            ↓
          </button>
          <button
            type="button"
            onClick={onRemove}
            className="ml-1 rounded-md px-2 py-1 text-xs text-red-600 transition-colors hover:bg-red-500/10 dark:text-red-400"
          >
            Hapus
          </button>
        </div>
      </div>

      {!collapsed && <div className="mt-4 grid gap-4 border-t border-line/70 pt-4 sm:grid-cols-2">{children}</div>}
    </div>
  )
}

export function Section({
  title,
  description,
  children,
  action,
}: {
  title: string
  description: string
  children: ReactNode
  action?: ReactNode
}) {
  return (
    <section className="rounded-xl border border-line bg-elev p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">{title}</h2>
          <p className="mt-1 text-sm text-muted">{description}</p>
        </div>
        {action}
      </div>
      <div className="mt-5 space-y-4">{children}</div>
    </section>
  )
}

export function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="btn-ghost w-full py-2 text-sm">
      + {label}
    </button>
  )
}

export function NoticeBanner({ notice }: { notice: Notice }) {
  const tone =
    notice.kind === 'error'
      ? 'border-red-500/40 bg-red-500/10 text-red-700 dark:text-red-300'
      : notice.kind === 'ok'
        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
        : 'border-line bg-elev text-muted'

  return (
    <p
      role={notice.kind === 'error' ? 'alert' : 'status'}
      aria-live="polite"
      className={`mt-4 rounded-lg border px-4 py-3 text-sm ${tone}`}
    >
      {notice.text}
    </p>
  )
}

export function ValidationSummary({ issues }: { issues: string[] }) {
  if (issues.length === 0) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="mt-4 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-200"
    >
      <p className="font-medium">{issues.length} isian belum valid:</p>
      <ul className="mt-1 list-disc space-y-0.5 pl-5">
        {issues.slice(0, 8).map((issue) => (
          <li key={issue} className="font-mono text-xs">
            {issue}
          </li>
        ))}
      </ul>
    </div>
  )
}
