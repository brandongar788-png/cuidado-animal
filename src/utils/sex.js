// Sexo de los animales: opciones, etiquetas y cómo deducirlo cuando falta.

export const SEXOS_VALIDOS = ['hembra', 'macho', 'mixto']

/** Opciones del selector de sexo según la especie. */
export function getSexOptions(especie) {
  if (especie === 'pez') {
    return [
      { id: 'mixto', label: 'Lote mixto' },
      { id: 'hembra', label: 'Hembras' },
      { id: 'macho', label: 'Machos' },
    ]
  }
  return [
    { id: 'hembra', label: 'Hembra' },
    { id: 'macho', label: 'Macho' },
  ]
}

/** Texto para mostrar el sexo: "Hembra", "Macho", "Lote mixto"... o "Sin especificar". */
export function getSexLabel(animal) {
  const sexo = animal?.sexo
  if (!sexo) return 'Sin especificar'
  return getSexOptions(animal.especie).find((o) => o.id === sexo)?.label ?? 'Sin especificar'
}

// Símbolos para las etiquetas
export const SEX_SYMBOLS = { hembra: '♀', macho: '♂', mixto: '⚥' }

// Estilos de las etiquetas
export const SEX_STYLES = {
  hembra: 'bg-pink-50 text-pink-700',
  macho: 'bg-blue-50 text-blue-700',
  mixto: 'bg-teal-50 text-teal-700',
  '': 'bg-stone-100 text-stone-500',
}

// Nombres comunes que no siguen la regla de terminación
const NOMBRES_HEMBRA = ['lucero', 'estrella', 'flor', 'miel', 'reina', 'princesa', 'luna', 'perla', 'mora']
const NOMBRES_MACHO = ['capitan', 'relampago', 'trueno', 'leon', 'rey', 'principe', 'sol']

/** Quita tildes y pasa a minúsculas para comparar nombres. */
export function normalizarNombre(nombre) {
  return String(nombre ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

/**
 * Intenta deducir el sexo por el nombre.
 * Devuelve 'hembra', 'macho' o '' si no es claro.
 */
export function inferSexFromName(nombre) {
  // Usamos la primera palabra (por si el nombre es "Estanque 1 · Mojarra")
  const palabra = normalizarNombre(nombre).split(/\s+/)[0] ?? ''
  if (!palabra) return ''
  if (NOMBRES_HEMBRA.includes(palabra)) return 'hembra'
  if (NOMBRES_MACHO.includes(palabra)) return 'macho'
  if (palabra.endsWith('a')) return 'hembra'
  if (palabra.endsWith('o')) return 'macho'
  return ''
}
