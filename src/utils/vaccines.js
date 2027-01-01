// Lógica del estado de vacunación de un animal.

import { daysBetween, today } from './dates'

// Si la próxima vacuna es en 15 días o menos, la marcamos como "próxima"
export const DIAS_AVISO = 15

/**
 * Devuelve el estado de la vacuna:
 * - 'vencida'  -> la fecha de la próxima vacuna ya pasó
 * - 'proxima'  -> faltan 15 días o menos
 * - 'aldia'    -> falta más tiempo
 * - 'sin'      -> no hay fecha registrada
 */
export function getVaccineStatus(animal) {
  const proxima = animal?.vacunas?.proximaVacuna
  const dias = daysBetween(today(), proxima)
  if (dias === null) return { estado: 'sin', dias: null, label: 'Sin registro' }
  if (dias < 0) {
    const atraso = Math.abs(dias)
    return { estado: 'vencida', dias, label: atraso === 1 ? 'Vencida hace 1 día' : `Vencida hace ${atraso} días` }
  }
  if (dias === 0) return { estado: 'proxima', dias, label: 'Toca hoy' }
  if (dias <= DIAS_AVISO) {
    return { estado: 'proxima', dias, label: dias === 1 ? 'Mañana' : `En ${dias} días` }
  }
  return { estado: 'aldia', dias, label: 'Al día' }
}

// Estilos de cada estado (clases de Tailwind)
export const VACCINE_STYLES = {
  aldia: { badge: 'bg-emerald-100 text-emerald-800', dot: 'bg-emerald-500', texto: 'Al día' },
  proxima: { badge: 'bg-amber-100 text-amber-800', dot: 'bg-amber-500', texto: 'Próxima' },
  vencida: { badge: 'bg-rose-100 text-rose-800', dot: 'bg-rose-500', texto: 'Vencida' },
  sin: { badge: 'bg-stone-100 text-stone-600', dot: 'bg-stone-400', texto: 'Sin registro' },
}
