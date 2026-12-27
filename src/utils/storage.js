// Guardado local en el navegador (localStorage).
// Aísla los animales por cuenta (ganaderia:animales:<uid>) para evitar mezclas entre usuarios.

import { SPECIES, PURPOSES, ALL_PIG_STAGE_IDS, ajustarPorSexo } from '../data/species'
import { parseISODate } from './dates'
import { mockAnimals } from '../data/mockAnimals'
import { SEXOS_VALIDOS, inferSexFromName, normalizarNombre } from './sex'
import { canBePregnant, errorFechaMonta } from './pregnancy'
import { normalizeAge } from './age'

const PREFIX = 'ganaderia:'

/** Clave relativa de animales para una cuenta (o 'animales' cuando está sin sesión). */
export function getAnimalsKey(userId = null) {
  return userId ? 'animales:' + userId : 'animales'
}

/** Clave completa en localStorage (con prefijo) para escuchar cambios entre pestañas. */
export function getFullAnimalsStorageKey(userId = null) {
  return PREFIX + getAnimalsKey(userId)
}

/** Lee un valor guardado. Si no existe o está dañado, devuelve el valor por defecto. */
export function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    if (raw === null) return fallback
    return JSON.parse(raw)
  } catch (error) {
    console.warn('No se pudo leer del almacenamiento local', error)
    return fallback
  }
}

/** Guarda un valor. Devuelve true si se guardó bien. */
export function saveToStorage(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
    return true
  } catch (error) {
    console.warn('No se pudo guardar en el almacenamiento local', error)
    return false
  }
}

export function removeFromStorage(key) {
  try {
    localStorage.removeItem(PREFIX + key)
  } catch (error) {
    console.warn('No se pudo borrar del almacenamiento local', error)
  }
}

// ---------- Normalización de animales guardados ----------

const texto = (valor, max = 500) => (typeof valor === 'string' ? valor.slice(0, max) : '')
const fecha = (valor) => (parseISODate(valor) ? valor : '')

// La foto solo puede ser una imagen guardada como Data URL (así la crea el formulario)
function fotoSegura(valor) {
  return typeof valor === 'string' && /^data:image\/(jpeg|png|webp);base64,/.test(valor) ? valor : ''
}

/** Devuelve un animal con todos los campos esperados, o null si no es válido. */
export function normalizeAnimal(raw) {
  if (!raw || typeof raw !== 'object' || typeof raw.id !== 'string' || typeof raw.nombre !== 'string') return null
  if (!raw.nombre.trim()) return null
  // R5-2: una especie escrita que no está en la lista (ej: "bufalo", "conejo") no se descarta:
  // se guarda como "otra" y el nombre original queda en especiePersonalizada.
  let especieEntrada = raw.especie
  let personalizadaDesconocida = ''
  if (typeof raw.especie === 'string' && raw.especie.trim() && !SPECIES.some((sp) => sp.id === raw.especie.trim())) {
    personalizadaDesconocida = raw.especie.trim().slice(0, 40)
    especieEntrada = 'otra'
  }
  if (!SPECIES.some((sp) => sp.id === especieEntrada)) {
    return null
  }

  const especie = especieEntrada
  const propositos = PURPOSES[especie] ?? []
  const proposito = propositos.some((p) => p.id === raw.proposito) ? raw.proposito : (propositos[0]?.id ?? '')
  const peso = Number(raw.pesoKg)
  const vacunas = raw.vacunas && typeof raw.vacunas === 'object' ? raw.vacunas : {}
  const gestacion = raw.gestacion && typeof raw.gestacion === 'object' ? raw.gestacion : {}

  const animal = {
    id: raw.id,
    nombre: raw.nombre.trim().slice(0, 60),
    especie,
    proposito,
    pesoKg: Number.isFinite(peso) && peso > 0 ? peso : null,
    fotoUrl: fotoSegura(raw.fotoUrl),
    vacunas: {
      nombreVacuna: texto(vacunas.nombreVacuna, 60),
      ultimaVacuna: fecha(vacunas.ultimaVacuna),
      proximaVacuna: fecha(vacunas.proximaVacuna),
    },
    gestacion: {
      activa: gestacion.activa === true && Boolean(fecha(gestacion.fechaMonta)),
      fechaMonta: fecha(gestacion.fechaMonta),
    },
    notas: texto(raw.notas),
  }

  if (especie === 'otra') {
    animal.especiePersonalizada = personalizadaDesconocida || texto(raw.especiePersonalizada, 40).trim()
  }

  animal.raza = texto(raw.raza, 40)

  // Edad opcional: { valor, unidad } o null si no se registró
  animal.edad = normalizeAge(raw.edad)

  // Sexo: si ya está guardado y es válido se respeta; si falta, se deduce
  animal.sexo = SEXOS_VALIDOS.includes(raw.sexo) || raw.sexo === '' ? raw.sexo : deducirSexo(animal, raw)

  // B1: Un macho o una especie que no gesta no puede estar gestante ni tener revisión de gestación
  const elegibleGestacion = canBePregnant(especie) && animal.sexo !== 'macho'
  if (!elegibleGestacion) {
    animal.gestacion = {
      activa: false,
      fechaMonta: animal.sexo === 'macho' && canBePregnant(especie) ? animal.gestacion.fechaMonta : '',
    }
  } else if (animal.gestacion.activa && errorFechaMonta(animal.gestacion.fechaMonta, animal)) {
    animal.gestacion = { activa: false, fechaMonta: animal.gestacion.fechaMonta, revisionRequerida: true }
  } else if (gestacion.revisionRequerida === true && !animal.gestacion.activa) {
    animal.gestacion.revisionRequerida = true
  }

  if (especie === 'cerdo') {
    animal.etapa = ALL_PIG_STAGE_IDS.includes(raw.etapa) ? raw.etapa : raw.proposito === 'cria' ? 'reproductora' : 'engorde'
  }
  if (especie === 'pez') animal.fechaIngreso = fecha(raw.fechaIngreso)
  if (typeof raw.creadoEn === 'string') animal.creadoEn = raw.creadoEn
  if (typeof raw.updatedAt === 'string' && !Number.isNaN(Date.parse(raw.updatedAt))) animal.updatedAt = raw.updatedAt

  // Arete / chapeta (SINIGAN / ICA), opcional
  animal.chapeta = especie === 'pez' ? '' : texto(raw.chapeta, 30).trim()

  // Historial de vacunas aplicadas
  const historial = Array.isArray(raw.historialVacunas) ? raw.historialVacunas : []
  animal.historialVacunas = historial
    .filter((h) => h && typeof h === 'object' && fecha(h.fecha))
    .map((h) => ({ fecha: h.fecha, nombre: texto(h.nombre, 60).trim(), nota: texto(h.nota, 200).trim() }))
    .sort((a, b) => b.fecha.localeCompare(a.fecha))
  if (animal.vacunas.ultimaVacuna && !animal.historialVacunas.some((h) => h.fecha === animal.vacunas.ultimaVacuna)) {
    animal.historialVacunas.push({ fecha: animal.vacunas.ultimaVacuna, nombre: animal.vacunas.nombreVacuna, nota: '' })
    animal.historialVacunas.sort((a, b) => b.fecha.localeCompare(a.fecha))
  }

  if (typeof raw.esEjemplo === 'boolean') animal.esEjemplo = raw.esEjemplo

  // Corrige propósitos que no coinciden con el sexo
  Object.assign(animal, ajustarPorSexo(animal))

  return animal
}

function buscarEjemplo(animal) {
  return (
    mockAnimals.find((m) => m.id === animal.id && normalizarNombre(m.nombre) === normalizarNombre(animal.nombre)) ??
    mockAnimals.find((m) => normalizarNombre(m.nombre) === normalizarNombre(animal.nombre)) ??
    null
  )
}

function deducirSexo(animal, raw) {
  const ejemplo = buscarEjemplo(animal)
  if (ejemplo?.sexo) return ejemplo.sexo
  if (animal.especie === 'pez') return 'mixto'
  if (animal.gestacion?.activa) return 'hembra'
  if ((animal.especie === 'vaca' || animal.especie === 'cabra') && animal.proposito === 'lechera') return 'hembra'
  if (animal.especie === 'ave' && animal.proposito === 'ponedora') return 'hembra'
  if (animal.especie === 'ave' && animal.proposito === 'gallo') return 'macho'
  if (animal.especie === 'cerdo' && (animal.etapa === 'reproductora' || raw?.etapa === 'cerda_gestante')) return 'hembra'
  return inferSexFromName(animal.nombre)
}

function completarRaza(animal) {
  if (animal.raza) return animal
  const ejemplo = buscarEjemplo(animal)
  return ejemplo?.raza ? { ...animal, raza: ejemplo.raza } : animal
}

function marcarEjemplo(animal) {
  if (typeof animal.esEjemplo === 'boolean') return animal
  const ejemplo = buscarEjemplo(animal)
  if (ejemplo && ejemplo.especie === animal.especie) {
    return { ...animal, esEjemplo: true }
  }
  return animal
}

export function normalizeAnimals(list) {
  return normalizeAnimalsDetailed(list).animales
}

export function normalizeAnimalsDetailed(list) {
  if (!Array.isArray(list)) return { animales: [], omitidos: [] }
  const usados = new Set()
  const animales = []
  const omitidos = []

  for (const raw of list) {
    const animal = normalizeAnimal(raw)
    if (!animal) {
      omitidos.push({
        nombre: typeof raw?.nombre === 'string' && raw.nombre.trim() ? raw.nombre.trim() : 'Sin nombre',
        especie: typeof raw?.especie === 'string' && raw.especie ? raw.especie : 'desconocida',
        motivo: !raw || typeof raw !== 'object'
          ? 'registro dañado'
          : typeof raw.nombre !== 'string' || !raw.nombre.trim()
            ? 'sin nombre'
            : !SPECIES.some((sp) => sp.id === raw.especie)
              ? 'especie "' + raw.especie + '" no reconocida'
              : 'datos incompletos',
      })
      continue
    }

    let id = animal.id
    while (usados.has(id)) id = nuevoId()
    usados.add(id)
    animales.push(marcarEjemplo(completarRaza(id === animal.id ? animal : { ...animal, id })))
  }

  return { animales, omitidos }
}

/** Genera un ID único. */
export function nuevoId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return 'a-' + Date.now() + '-' + Math.random().toString(36).slice(2, 10)
}

export const CLAVE_ANIMALES = PREFIX + 'animales'
export const CLAVE_NOMBRE_FINCA = 'nombreFinca'

/**
 * Lee los animales del almacenamiento para una cuenta (userId) o modo local (userId = null).
 * Cuando hay cuenta (userId), si no existe clave aún devuelve [] (nunca ejemplos ni datos de otra cuenta).
 */
export function loadAnimalsState(fallback = [], userId = null) {
  const storageKey = getFullAnimalsStorageKey(userId)
  const effectiveFallback = userId ? [] : fallback

  let raw
  try {
    raw = localStorage.getItem(storageKey)
  } catch (error) {
    console.warn('No se pudo leer del almacenamiento local', error)
    return { estado: 'ok', animales: normalizeAnimals(effectiveFallback) }
  }

  if (raw === null) {
    return { estado: 'vacio', animales: normalizeAnimals(effectiveFallback) }
  }

  try {
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) throw new Error('Los datos guardados no son una lista')
    const { animales, omitidos } = normalizeAnimalsDetailed(parsed)

    let backupOmitidos = null
    if (omitidos.length > 0) {
      backupOmitidos = PREFIX + 'omitidos:' + Date.now()
      try {
        localStorage.setItem(backupOmitidos, raw)
      } catch {
        // Sin espacio para copia
      }
    }

    return {
      estado: 'ok',
      animales,
      omitidos: omitidos.length > 0 ? { lista: omitidos, raw, backupKey: backupOmitidos } : null,
    }
  } catch (error) {
    console.warn('Los datos guardados están dañados; se conservarán sin sobrescribir', error)
    const backupKey = PREFIX + 'respaldo_danado:' + Date.now()
    try {
      localStorage.setItem(backupKey, raw)
    } catch {
      // Sin espacio para copia
    }
    return { estado: 'corrupto', animales: [], raw, backupKey }
  }
}

/** Guarda la lista de animales en el espacio de la cuenta (o modo local si userId es null). */
export function saveAnimals(animals, userId = null) {
  return saveToStorage(getAnimalsKey(userId), animals)
}

export function loadFarmName() {
  const guardado = loadFromStorage(CLAVE_NOMBRE_FINCA, '')
  return typeof guardado === 'string' && guardado.trim() ? guardado.trim().slice(0, 60) : 'Mi finca'
}

export function saveFarmName(nombre) {
  const limpio = typeof nombre === 'string' ? nombre.trim().slice(0, 60) : ''
  return saveToStorage(CLAVE_NOMBRE_FINCA, limpio || 'Mi finca')
}

/** Lee y normaliza un respaldo JSON. */
export function leerRespaldo(textoJson) {
  let datos
  try {
    datos = JSON.parse(textoJson)
  } catch {
    return { ok: false, error: 'El archivo no es un JSON válido.' }
  }
  const lista = Array.isArray(datos) ? datos : Array.isArray(datos?.animales) ? datos.animales : null
  if (!lista) return { ok: false, error: 'El archivo no tiene la lista de animales de un respaldo.' }
  const animales = normalizeAnimals(lista)
  if (lista.length > 0 && animales.length === 0) return { ok: false, error: 'Ningún registro del archivo es un animal válido.' }
  return { ok: true, animales, descartados: lista.length - animales.length }
}

