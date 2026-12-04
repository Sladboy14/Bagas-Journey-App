const monthNames = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
]

/** '2024-02' -> 'Feb 2024'; kosong -> 'Sekarang'. */
export function formatMonth(value?: string): string {
  if (!value) return 'Sekarang'
  const [year, month] = value.split('-')
  const index = Number(month) - 1
  if (!year || Number.isNaN(index) || !monthNames[index]) return value
  return `${monthNames[index]} ${year}`
}

export function formatRange(start?: string, end?: string): string {
  return `${formatMonth(start)} — ${formatMonth(end)}`
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ')
}

/** Versi ATS: 'Feb 2024 - Sekarang' (hyphen biasa, tanpa karakter khusus). */
export function formatRangePlain(start?: string, end?: string): string {
  return `${formatMonth(start)} - ${formatMonth(end)}`
}
