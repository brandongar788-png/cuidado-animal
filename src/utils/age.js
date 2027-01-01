// Edad de los animales: modelo { valor, unidad } con unidad 'meses' o 'anos'.
// Acepta también datos antiguos en texto ("18 meses", "3 años") o número (se toma como meses).

export const UNIDADES_EDAD = ['meses', 'anos']

const LIMITES = {
  meses: { min: 1, max: 600 },
  anos: { min: 0.5, max: 50 },
}

/** Convierte texto con punto o coma decimal a número, o null si no es válido. */
function aNumero(texto) {
  if (typeof texto === 'number') return Number.isFinite(texto) ? texto : null
  if (typeof texto !== 'string') return null
  const limpio = texto.trim().replace(',', '.')
  if (!/^\d+(\.\d+)?$/.test(limpio)) return null
  const n = Number(limpio)
  return Number.isFinite(n) ? n : null
}

function redondear(n) {
  return Math.round(n * 100) / 100
}

function enRango(valor, unidad) {
  const lim = LIMITES[unidad]
  return Boolean(lim) && valor >= lim.min && valor <= lim.max
}

/**
 * Devuelve { valor, unidad } válido o null (sin edad).
 * Acepta { valor, unidad }, texto ("8 meses", "1 año", "3 anos", "18") o número (meses).
 */
export function normalizeAge(raw) {
  if (raw === null || raw === undefined || raw === '') return null

  if (typeof raw === 'object') {
    const unidad = raw.unidad === 'anos' || raw.unidad === 'años' ? 'anos' : raw.unidad === 'meses' || raw.unidad === 'mes' ? 'meses' : null
    const valor = aNumero(raw.valor)
    if (!unidad || valor === null || !enRango(valor, unidad)) return null
    return { valor: redondear(valor), unidad }
  }

  if (typeof raw === 'number') {
    return enRango(raw, 'meses') ? { valor: redondear(raw), unidad: 'meses' } : null
  }

  if (typeof raw === 'string') {
    const t = raw.trim().toLowerCase()
    const m = t.match(/^(\d+(?:[.,]\d+)?)\s*(mes|meses|año|años|ano|anos)?$/)
    if (!m) return null
    const valor = aNumero(m[1])
    const unidad = m[2] && /^(año|años|ano|anos)$/.test(m[2]) ? 'anos' : 'meses'
    if (valor === null || !enRango(valor, unidad)) return null
    return { valor: redondear(valor), unidad }
  }

  return null
}

/** Texto para mostrar: "1 mes", "8 meses", "1 año", "1,5 años", "4 años". Devuelve '' si no hay edad. */
export function formatAge(edad) {
  const e = normalizeAge(edad)
  if (!e) return ''
  const numero = String(e.valor).replace('.', ',')
  if (e.unidad === 'meses') return numero + (e.valor === 1 ? ' mes' : ' meses')
  return numero + (e.valor === 1 ? ' año' : ' años')
}

/**
 * Lee lo que escribió el usuario en el formulario.
 * Devuelve { edad } (null si lo dejó vacío) o { error } si no es válido.
 */
export function parseAgeInput(texto, unidad) {
  const t = typeof texto === 'string' ? texto.trim() : String(texto ?? '').trim()
  if (!t) return { edad: null }
  const u = unidad === 'anos' ? 'anos' : 'meses'
  const valor = aNumero(t)
  if (valor === null) return { error: 'Escribe la edad solo con números (puedes usar coma, ej: 1,5)' }
  if (!enRango(valor, u)) {
    return {
      error:
        u === 'meses'
          ? 'La edad en meses debe estar entre 1 y 600'
          : 'La edad en años debe estar entre 0,5 y 50',
    }
  }
  return { edad: { valor: redondear(valor), unidad: u } }
}

/** Texto para el campo de edición, con coma decimal. */
export function ageToInput(edad) {
  const e = normalizeAge(edad)
  return e ? String(e.valor).replace('.', ',') : ''
}
