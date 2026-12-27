// Utilidades de fechas. Trabajamos con textos "AAAA-MM-DD" y hora local
// para evitar desfases de zona horaria.

const MS_POR_DIA = 1000 * 60 * 60 * 24

/** Convierte "AAAA-MM-DD" a un objeto Date local (medianoche). Devuelve null si no es válida. */
export function parseISODate(iso) {
  if (typeof iso !== 'string') return null
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!match) return null
  const [, y, m, d] = match.map(Number)
  const date = new Date(y, m - 1, d)
  // Rechaza fechas imposibles como 2026-02-31
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return null
  return date
}

/** Fecha de hoy a medianoche local. */
export function today() {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}

/** Días desde "fromIso" hasta "toIso" (positivo si toIso es posterior). */
export function daysBetween(fromIso, toIso) {
  const from = typeof fromIso === 'string' ? parseISODate(fromIso) : fromIso
  const to = typeof toIso === 'string' ? parseISODate(toIso) : toIso
  if (!from || !to) return null
  return Math.round((to - from) / MS_POR_DIA)
}

/** Suma (o resta) días a una fecha "AAAA-MM-DD" y devuelve "AAAA-MM-DD". */
export function addDays(iso, days) {
  const date = parseISODate(iso)
  if (!date) return null
  date.setDate(date.getDate() + days)
  return toISODate(date)
}

/** Convierte un Date a "AAAA-MM-DD". */
export function toISODate(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** "2026-12-15" -> "15 dic 2026" */
export function formatDate(iso) {
  const date = parseISODate(iso)
  if (!date) return 'Sin fecha'
  return new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', year: 'numeric' }).format(date)
}

/** Texto amigable: "hoy", "ayer", "hace 5 días", "hace 3 meses"... */
export function timeAgoLabel(iso) {
  const days = daysBetween(iso, today())
  if (days === null) return 'sin registro'
  if (days === 0) return 'hoy'
  if (days === 1) return 'ayer'
  if (days < 0) return `en ${Math.abs(days)} días`
  if (days < 30) return `hace ${days} días`
  const months = Math.floor(days / 30)
  if (months < 12) return months === 1 ? 'hace 1 mes' : `hace ${months} meses`
  const years = Math.floor(days / 365)
  return years === 1 ? 'hace 1 año' : `hace ${years} años`
}
