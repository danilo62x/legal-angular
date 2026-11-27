const LOCALE_MAP: Record<string, string> = {
  'pt-BR': 'pt-BR',
  en: 'en-US',
  es: 'es-ES',
}

/**
 * Format a money value. This is a Brazilian law-firm template — all figures are
 * BRL regardless of the active UI language (only the locale separators change).
 */
export function formatCurrency(value: number, lang = 'pt-BR'): string {
  const locale = LOCALE_MAP[lang] ?? 'pt-BR'
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

/** Compact money for chart axes / KPIs, e.g. R$ 184,3 mil. */
export function formatCompactCurrency(value: number, lang = 'pt-BR'): string {
  const locale = LOCALE_MAP[lang] ?? 'pt-BR'
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'BRL',
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value)
}

/** Locale-aware date (medium). */
export function formatDate(iso: string, lang = 'pt-BR'): string {
  const locale = LOCALE_MAP[lang] ?? 'pt-BR'
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(new Date(iso))
}

/** Locale-aware date + time, e.g. "12 de mai. 14:30". */
export function formatDateTime(iso: string, lang = 'pt-BR'): string {
  const locale = LOCALE_MAP[lang] ?? 'pt-BR'
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso))
}

/** Time only, e.g. "14:30". */
export function formatTime(iso: string, lang = 'pt-BR'): string {
  const locale = LOCALE_MAP[lang] ?? 'pt-BR'
  return new Intl.DateTimeFormat(locale, { timeStyle: 'short' }).format(new Date(iso))
}

/** Short weekday, e.g. "seg". */
export function formatWeekday(iso: string, lang = 'pt-BR'): string {
  const locale = LOCALE_MAP[lang] ?? 'pt-BR'
  return new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(new Date(iso))
}

/** Short month + year label, e.g. "mai/26". */
export function formatMonth(iso: string, lang = 'pt-BR'): string {
  const locale = LOCALE_MAP[lang] ?? 'pt-BR'
  return new Intl.DateTimeFormat(locale, { month: 'short', year: '2-digit' }).format(new Date(iso))
}

/** Days between now (start of day) and an ISO date (negative = overdue / past). */
export function daysUntil(iso: string): number {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(iso)
  target.setHours(0, 0, 0, 0)
  return Math.round((target.getTime() - today.getTime()) / 86400000)
}

/** Tailwind text color class for a delta (green up / red down / muted flat). */
export function deltaColor(value: number): string {
  if (value > 0) return 'text-success-600 dark:text-success-500'
  if (value < 0) return 'text-error-600 dark:text-error-500'
  return 'text-muted'
}
