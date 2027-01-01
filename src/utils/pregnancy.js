// Control de gestación (preñez) y fechas aproximadas de parto.
// Los días de gestación son promedios: el parto real puede adelantarse o atrasarse unos días.

import { addDays, daysBetween, parseISODate, today, toISODate } from './dates'

// Días promedio de gestación
export const GESTATION_DAYS = {
  vaca: 283,
  yegua: 340,
  burra: 365,
  cerda: 114,
  perra: 63,
  cabra: 150,
  oveja: 147,
}

// Si faltan 14 días o menos para el parto, lo marcamos como "inminente"
export const DIAS_PARTO_INMINENTE = 14

/** ¿Esta especie puede quedar gestante? (los peces no se manejan así) */
export function canBePregnant(especie) {
  return ['vaca', 'caballo', 'cerdo', 'cabra', 'oveja', 'perro'].includes(especie)
}

/** Las mulas normalmente son estériles. */
export function isSterile(animal) {
  return animal?.especie === 'caballo' && animal?.proposito === 'mula'
}

/** Días de gestación y nombre de la hembra según el animal. */
export function getGestationInfo(animal) {
  if (!animal || !canBePregnant(animal.especie) || isSterile(animal)) return null
  if (animal.especie === 'vaca') return { dias: GESTATION_DAYS.vaca, hembra: 'Vaca' }
  if (animal.especie === 'cerdo') return { dias: GESTATION_DAYS.cerda, hembra: 'Cerda' }
  if (animal.especie === 'perro') return { dias: GESTATION_DAYS.perra, hembra: 'Perra' }
  if (animal.especie === 'cabra') return { dias: GESTATION_DAYS.cabra, hembra: 'Cabra' }
  if (animal.especie === 'oveja') return { dias: GESTATION_DAYS.oveja, hembra: 'Oveja' }
  if (animal.proposito === 'burro') return { dias: GESTATION_DAYS.burra, hembra: 'Burra' }
  return { dias: GESTATION_DAYS.yegua, hembra: 'Yegua' }
}

export function isPregnant(animal) {
  return Boolean(animal?.gestacion?.activa && parseISODate(animal.gestacion.fechaMonta) && getGestationInfo(animal))
}

/**
 * Calcula el estado de la gestación:
 * { diasGestacion, fechaMonta, fechaParto, diasRestantes, diasTranscurridos, progreso, estado, label }
 * estado: 'seguimiento' | 'inminente' | 'esperado' (la fecha ya llegó o pasó)
 * Devuelve null si el animal no está gestante.
 */
export function getPregnancyStatus(animal, hoy = today()) {
  if (!isPregnant(animal)) return null
  const info = getGestationInfo(animal)
  const fechaMonta = animal.gestacion.fechaMonta
  const fechaParto = addDays(fechaMonta, info.dias)
  const diasRestantes = daysBetween(hoy, fechaParto)
  const diasTranscurridos = Math.max(0, daysBetween(fechaMonta, hoy))
  const progreso = Math.max(0, Math.min(100, Math.round((diasTranscurridos / info.dias) * 100)))

  let estado = 'seguimiento'
  let label
  if (diasRestantes <= 0) {
    estado = 'esperado'
    label = diasRestantes === 0 ? 'Parto esperado hoy' : 'Fecha de parto cumplida'
  } else if (diasRestantes <= DIAS_PARTO_INMINENTE) {
    estado = 'inminente'
    label = diasRestantes === 1 ? 'Parto mañana' : `Parto en ${diasRestantes} días`
  } else {
    label = `Parto en ${diasRestantes} días`
  }

  return {
    hembra: info.hembra,
    diasGestacion: info.dias,
    fechaMonta,
    fechaParto,
    diasRestantes,
    diasTranscurridos,
    progreso,
    estado,
    label,
  }
}

// Estilos por estado de gestación
export const PREGNANCY_STYLES = {
  seguimiento: { badge: 'bg-violet-100 text-violet-800', barra: 'bg-violet-500', caja: 'bg-violet-50 border-violet-200' },
  inminente: { badge: 'bg-fuchsia-100 text-fuchsia-800', barra: 'bg-fuchsia-500', caja: 'bg-fuchsia-50 border-fuchsia-200' },
  esperado: { badge: 'bg-rose-100 text-rose-800', barra: 'bg-rose-500', caja: 'bg-rose-50 border-rose-200' },
}

/**
 * Ordena la lista poniendo primero los animales gestantes (el parto más cercano primero).
 * Los demás conservan su orden original, así ninguno desaparece.
 */
export function sortByPregnancyPriority(animals) {
  const gestantes = []
  const resto = []
  for (const animal of animals) {
    const estado = getPregnancyStatus(animal)
    if (estado) gestantes.push({ animal, dias: estado.diasRestantes })
    else resto.push(animal)
  }
  gestantes.sort((a, b) => a.dias - b.dias)
  return [...gestantes.map((g) => g.animal), ...resto]
}

/** Lista de animales gestantes con su estado, del parto más cercano al más lejano. */
export function getPregnantAnimals(animals) {
  return animals
    .map((animal) => ({ animal, gestacion: getPregnancyStatus(animal) }))
    .filter((item) => item.gestacion)
    .sort((a, b) => a.gestacion.diasRestantes - b.gestacion.diasRestantes)
}

/**
 * Máximo de días hacia atrás aceptado para la fecha de monta:
 * - vacas: 320 días
 * - otras especies: duración de la gestación + 45 días
 */
export function maxDiasMonta(animal) {
  if (animal?.especie === 'vaca') return 320
  const info = getGestationInfo(animal ?? {})
  return (info?.dias ?? 283) + 45
}

/** Devuelve un mensaje de error si la fecha de monta no es válida, o '' si está bien. */
export function errorFechaMonta(fechaMonta, animal) {
  if (!parseISODate(fechaMonta)) return 'Escribe la fecha de la monta o servicio'
  const hoy = toISODate(today())
  if (fechaMonta > hoy) return 'La fecha de monta no puede ser futura'
  const maximo = maxDiasMonta(animal)
  if (daysBetween(fechaMonta, today()) > maximo) {
    return 'La fecha de monta es demasiado antigua (más de ' + maximo + ' días). Revisa la fecha.'
  }
  return ''
}
