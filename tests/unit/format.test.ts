import { describe, expect, it } from 'vitest'
import { cn, formatMonth, formatRange, formatRangePlain } from '@/lib/format'

describe('format utilities', () => {
  it('formats ISO YYYY-MM dates into Indonesian month labels', () => {
    expect(formatMonth('2024-02')).toBe('Feb 2024')
    expect(formatMonth('2024-05')).toBe('Mei 2024')
    expect(formatMonth('2024-08')).toBe('Agu 2024')
    expect(formatMonth('2024-12')).toBe('Des 2024')
    expect(formatMonth(undefined)).toBe('Sekarang')
  })

  it('returns raw value for unexpected date formats', () => {
    expect(formatMonth('2024')).toBe('2024')
    expect(formatMonth('2024-99')).toBe('2024-99')
  })

  it('formats standard and ATS plain date ranges', () => {
    expect(formatRange('2024-02', undefined)).toBe('Feb 2024 — Sekarang')
    expect(formatRangePlain('2023-06', '2024-01')).toBe('Jun 2023 - Jan 2024')
    expect(formatRangePlain('2024-02', undefined)).toBe('Feb 2024 - Sekarang')
  })

  it('joins truthy class names', () => {
    expect(cn('a', false, null, undefined, 'b')).toBe('a b')
  })
})
