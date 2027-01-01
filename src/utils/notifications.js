import { loadFromStorage } from './storage'
import { getVaccineStatus } from './vaccines'
import { getPregnantAnimals } from './pregnancy'
// Manejo seguro de las notificaciones del navegador.
// No todos los navegadores las soportan (por ejemplo, iPhone solo si la app se agrega
// a la pantalla de inicio), así que siempre revisamos antes de usarlas.

export function notificationsSupported() {
  return typeof window !== 'undefined' && 'Notification' in window
}

/** Estado actual del permiso: 'granted', 'denied', 'default' o 'unsupported'. */
export function getNotificationPermission() {
  if (!notificationsSupported()) return 'unsupported'
  return Notification.permission
}

/** Pide permiso al usuario. Devuelve el estado resultante. */
export async function requestNotificationPermission() {
  if (!notificationsSupported()) return 'unsupported'
  try {
    return await Notification.requestPermission()
  } catch (error) {
    console.error('No se pudo pedir permiso de notificaciones', error)
    return 'denied'
  }
}

/**
 * Muestra una notificación. Devuelve { ok, motivo }.
 * Si no hay soporte o permiso, no lanza error: simplemente informa el motivo.
 */
export function sendNotification(titulo, opciones = {}) {
  if (!notificationsSupported()) return { ok: false, motivo: 'unsupported' }
  if (Notification.permission !== 'granted') return { ok: false, motivo: Notification.permission }
  try {
    new Notification(String(titulo), {
      body: opciones.body ? String(opciones.body) : undefined,
      icon: opciones.icon,
      tag: opciones.tag,
    })
    return { ok: true }
  } catch (error) {
    // Algunos navegadores móviles solo permiten notificaciones desde un Service Worker
    console.error('No se pudo mostrar la notificación', error)
    return { ok: false, motivo: 'error' }
  }
}

const CLAVE_AVISO_DIARIO = 'ganaderia:avisoDiario'

/**
 * Al abrir la app, si las notificaciones están permitidas, muestra UN resumen al día
 * con las vacunas de hoy o vencidas y los partos en 7 días o menos.
 * Se guarda la fecha del último aviso para no repetirlo en cada recarga.
 */
export function avisarPendientesDelDia(animals, hoyIso) {
  if (!notificationsSupported() || Notification.permission !== 'granted') return false
  // Si el usuario desactivó las notificaciones dentro de la app, no avisamos
  if (loadFromStorage('notificaciones', false) !== true) return false
  try {
    if (localStorage.getItem(CLAVE_AVISO_DIARIO) === hoyIso) return false
  } catch {
    /* si no se puede leer, igual avisamos */
  }
  const vacunas = animals.filter((a) => {
    const e = getVaccineStatus(a).estado
    return e === 'vencida' || (a.vacunas?.proximaVacuna === hoyIso)
  })
  const partos = getPregnantAnimals(animals).filter((g) => g.gestacion.diasRestantes <= 7)
  if (vacunas.length === 0 && partos.length === 0) return false

  const partes = []
  if (vacunas.length) {
    partes.push(vacunas.length + (vacunas.length === 1 ? ' vacuna para hoy o vencida' : ' vacunas para hoy o vencidas') + ': ' + vacunas.slice(0, 3).map((a) => a.nombre).join(', ') + (vacunas.length > 3 ? '…' : ''))
  }
  if (partos.length) {
    partes.push(partos.length + (partos.length === 1 ? ' parto' : ' partos') + ' en 7 días o menos: ' + partos.slice(0, 3).map((g) => g.animal.nombre).join(', ') + (partos.length > 3 ? '…' : ''))
  }
  const r = sendNotification('Cuidado Animal · Pendientes de hoy', { body: partes.join('. '), tag: 'cuidado-animal-diario' })
  if (r.ok) {
    try {
      localStorage.setItem(CLAVE_AVISO_DIARIO, hoyIso)
    } catch {
      /* sin almacenamiento */
    }
  }
  return r.ok
}
