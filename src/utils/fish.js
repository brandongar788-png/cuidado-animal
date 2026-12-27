// Datos y cálculos de piscicultura.
// Los días de cultivo son aproximados y cambian según temperatura del agua,
// densidad y alimentación. Sirven como guía para planear la cosecha.

import { addDays, daysBetween, parseISODate, today } from './dates'

// Días aproximados desde la siembra hasta la cosecha, y en qué día empieza cada etapa
export const FISH_CYCLES = {
  tilapia: {
    label: 'Tilapia / Mojarra roja',
    diasCultivo: 180,
    etapas: { alevinos: 0, levante: 30, engorde: 90, finalizacion: 150 },
    temperatura: '26 a 30 °C',
  },
  cachama: {
    label: 'Cachama',
    diasCultivo: 195, // entre 180 y 210 días
    etapas: { alevinos: 0, levante: 30, engorde: 100, finalizacion: 160 },
    temperatura: '24 a 30 °C',
  },
  trucha: {
    label: 'Trucha',
    diasCultivo: 240,
    etapas: { alevinos: 0, levante: 60, engorde: 120, finalizacion: 190 },
    temperatura: '10 a 17 °C',
  },
}

export function getFishCycle(tipo) {
  return FISH_CYCLES[tipo] ?? FISH_CYCLES.tilapia
}

/** Etapa según los días transcurridos desde la siembra. */
export function getFishStageForDays(tipo, dias) {
  const { etapas } = getFishCycle(tipo)
  if (dias >= etapas.finalizacion) return 'finalizacion'
  if (dias >= etapas.engorde) return 'engorde'
  if (dias >= etapas.levante) return 'levante'
  return 'alevinos'
}

/**
 * Información del cultivo de un lote de peces:
 * { fechaIngreso, diasCultivo, diasDesdeSiembra, diasRestantes, fechaSalida, etapa, progreso, listoParaCosecha }
 * Devuelve null si no es un pez o no tiene fecha de ingreso válida.
 */
export function getFishInfo(animal, hoy = today()) {
  if (!animal || animal.especie !== 'pez' || !parseISODate(animal.fechaIngreso)) return null
  const ciclo = getFishCycle(animal.proposito)
  const diasDesdeSiembra = Math.max(0, daysBetween(animal.fechaIngreso, hoy))
  const fechaSalida = addDays(animal.fechaIngreso, ciclo.diasCultivo)
  const diasRestantes = daysBetween(hoy, fechaSalida)
  const progreso = Math.max(0, Math.min(100, Math.round((diasDesdeSiembra / ciclo.diasCultivo) * 100)))
  return {
    fechaIngreso: animal.fechaIngreso,
    diasCultivo: ciclo.diasCultivo,
    diasDesdeSiembra,
    diasRestantes,
    fechaSalida,
    etapa: getFishStageForDays(animal.proposito, diasDesdeSiembra),
    progreso,
    listoParaCosecha: diasRestantes <= 0,
    temperatura: ciclo.temperatura,
  }
}

/** Texto corto: "Faltan 45 días", "Cosecha hoy", "Cosecha atrasada 3 días" */
export function fishHarvestLabel(info) {
  if (!info) return ''
  if (info.diasRestantes > 1) return `Faltan ${info.diasRestantes} días para la cosecha`
  if (info.diasRestantes === 1) return 'Cosecha mañana'
  if (info.diasRestantes === 0) return 'Cosecha hoy'
  const atraso = Math.abs(info.diasRestantes)
  return atraso === 1 ? 'Cosecha atrasada 1 día' : `Cosecha atrasada ${atraso} días`
}
