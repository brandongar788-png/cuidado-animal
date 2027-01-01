// Motor de sincronización offline-first con Supabase.
// - Sube la cola pendiente (upsert / borrado suave deleted = true) usando removeQueuedOps (id + updatedAt).
// - Descarga y mezcla contra la lista local VIVA (nunca un snapshot viejo) sin pisar cambios pendientes.
// - Detecta animales locales del usuario que aún no existen en la nube y los sube antes de reportar "Sincronizado".

import { supabase } from './supabaseClient'
import {
  enqueueMany,
  loadSyncQueue,
  removeQueuedOps,
  setLastSyncTime,
} from '../utils/syncQueue'
import { normalizeAnimal, normalizeAnimals } from '../utils/storage'

function tiempoMs(valor) {
  if (!valor) return 0
  const ms = Date.parse(valor)
  return Number.isNaN(ms) ? 0 : ms
}

function esOnline() {
  return typeof navigator === 'undefined' ? true : navigator.onLine
}

/**
 * Envía a Supabase todas las operaciones pendientes del usuario.
 * Si alguna falla, queda en la cola para reintento; las exitosas se retiran solo si
 * su (id, updatedAt) no cambió mientras viajaba la petición (M1).
 */
export async function flushSyncQueue(userId, client = supabase) {
  if (!client || !userId) {
    return { ok: false, notConfigured: true, synced: 0, remaining: loadSyncQueue(userId).length }
  }
  if (!esOnline()) {
    return { ok: false, offline: true, synced: 0, remaining: loadSyncQueue(userId).length }
  }

  const cola = loadSyncQueue(userId)
  if (cola.length === 0) {
    return { ok: true, synced: 0, remaining: 0 }
  }

  const exitosas = []
  let ultimoError = null

  for (const op of cola) {
    try {
      const fila =
        op.type === 'delete'
          ? {
              id: op.id,
              user_id: userId,
              datos: { id: op.id },
              updated_at: op.updatedAt,
              deleted: true,
            }
          : {
              id: op.id,
              user_id: userId,
              datos: { ...op.animal, updatedAt: op.updatedAt },
              updated_at: op.updatedAt,
              deleted: false,
              // Edad opcional también en su propia columna; si la tabla aún no la tiene, se reintenta sin ella
              edad: op.animal?.edad ?? null,
            }

      let { error } = await client
        .from('animales')
        .upsert(fila, { onConflict: 'user_id,id' })

      // Compatibilidad: tablas creadas antes de agregar la columna "edad"
      if (error && 'edad' in fila && /edad/i.test(error.message || '') && /(column|columna|schema cache)/i.test(error.message || '')) {
        const { edad, ...sinEdad } = fila
        ;({ error } = await client.from('animales').upsert(sinEdad, { onConflict: 'user_id,id' }))
      }

      if (error) {
        ultimoError = error.message || 'Error al sincronizar'
      } else {
        exitosas.push({ id: op.id, updatedAt: op.updatedAt })
      }
    } catch (err) {
      ultimoError = err?.message || 'Sin conexión durante la sincronización'
    }
  }

  const restantes = removeQueuedOps(userId, exitosas)
  return {
    ok: !ultimoError && restantes.length === 0,
    synced: exitosas.length,
    remaining: restantes.length,
    error: ultimoError,
  }
}

/**
 * Descarga todos los animales del usuario en Supabase y los mezcla con la lista local VIVA
 * usando Last-Write-Wins por updatedAt.
 * - Acepta un array o una función getter () => animalsRef.current para evitar condiciones de carrera (M1).
 * - Nunca sobrescribe animales que sigan en la cola local pendiente.
 * - Devuelve también unpushedAnimals: animales locales que aún no están en la nube o son más recientes (A2).
 */
export async function pullAndMergeRemote(userId, localAnimalsOrGetter = [], client = supabase) {
  const leerLocales = () =>
    typeof localAnimalsOrGetter === 'function' ? localAnimalsOrGetter() : localAnimalsOrGetter

  if (!client || !userId) {
    return { ok: false, notConfigured: true, animals: leerLocales(), unpushedAnimals: [] }
  }
  if (!esOnline()) {
    return { ok: false, offline: true, animals: leerLocales(), unpushedAnimals: [] }
  }

  try {
    const { data, error } = await client
      .from('animales')
      .select('*')
      .eq('user_id', userId)

    if (error) {
      return { ok: false, error: error.message || 'No se pudo leer la nube', animals: leerLocales(), unpushedAnimals: [] }
    }

    // Leer estado local y cola VIVOS después del await (M1)
    const liveLocal = leerLocales()
    const pendientes = new Set(loadSyncQueue(userId).map((op) => op.id))
    const porIdLocal = new Map(liveLocal.map((a) => [a.id, a]))
    const porIdRemoto = new Map((data ?? []).map((r) => [r.id, r]))
    const todosIds = new Set([...porIdLocal.keys(), ...porIdRemoto.keys()])

    const resultado = []
    const unpushedAnimals = []

    for (const id of todosIds) {
      const local = porIdLocal.get(id)
      const remoto = porIdRemoto.get(id)

      // Si hay un cambio local pendiente en la cola, NUNCA lo pisamos con lo remoto
      if (pendientes.has(id)) {
        if (local) resultado.push(local)
        continue
      }

      if (remoto && !local) {
        if (remoto.deleted) continue
        const normalizado = normalizeAnimal({ ...(remoto.datos ?? {}), ...(remoto.edad && !remoto.datos?.edad ? { edad: remoto.edad } : {}), id: remoto.id, updatedAt: remoto.updated_at })
        if (normalizado) resultado.push(normalizado)
        continue
      }

      if (local && !remoto) {
        // A2: existe en el almacenamiento de esta cuenta pero todavía no se ha subido a la nube
        resultado.push(local)
        unpushedAnimals.push(local)
        continue
      }

      // Existe en ambos: gana el updatedAt más reciente
      const msLocal = tiempoMs(local.updatedAt)
      const msRemoto = tiempoMs(remoto.updated_at || remoto.datos?.updatedAt)

      if (remoto.deleted) {
        if (msLocal > msRemoto) {
          resultado.push(local)
          unpushedAnimals.push(local)
        }
        continue
      }

      if (msRemoto > msLocal) {
        const normalizado = normalizeAnimal({ ...(remoto.datos ?? {}), id: remoto.id, updatedAt: remoto.updated_at })
        resultado.push(normalizado ?? local)
      } else if (msLocal > msRemoto) {
        resultado.push(local)
        unpushedAnimals.push(local)
      } else {
        resultado.push(local)
      }
    }

    return { ok: true, animals: normalizeAnimals(resultado), unpushedAnimals }
  } catch (err) {
    return {
      ok: false,
      error: err?.message || 'Error de conexión al descargar datos',
      animals: leerLocales(),
      unpushedAnimals: [],
    }
  }
}

/**
 * Ejecuta una sincronización completa:
 * 1. Sube primero la cola local pendiente.
 * 2. Descarga y mezcla cambios remotos contra el estado local vivo (M1).
 * 3. Si quedaron animales locales de esta cuenta sin subir, los encola y sube antes de cerrar (A2).
 * 4. Solo marca última sincronización si todo salió bien y la cola viva quedó en 0.
 */
export async function syncNow(userId, localAnimalsOrGetter, client = supabase) {
  const leerLocales = () =>
    typeof localAnimalsOrGetter === 'function' ? localAnimalsOrGetter() : localAnimalsOrGetter

  const subida1 = await flushSyncQueue(userId, client)
  if (subida1.offline || subida1.notConfigured) {
    return { ...subida1, animals: leerLocales(), hadNewPending: false }
  }

  const bajada = await pullAndMergeRemote(userId, leerLocales, client)
  let totalSynced = subida1.synced
  let ultimoError = subida1.error || bajada.error || null

  // A2: si hay animales en el espacio de esta cuenta que aún no estaban en la nube, subirlos ahora
  if (bajada.ok && bajada.unpushedAnimals.length > 0) {
    const ahora = new Date().toISOString()
    enqueueMany(
      userId,
      bajada.unpushedAnimals.map((a) => ({
        id: a.id,
        type: 'upsert',
        animal: a,
        updatedAt: a.updatedAt || ahora,
      })),
    )
    const subida2 = await flushSyncQueue(userId, client)
    totalSynced += subida2.synced
    if (subida2.error) ultimoError = subida2.error
  }

  const remaining = loadSyncQueue(userId).length
  const ok = !ultimoError && bajada.ok && remaining === 0

  if (ok) {
    setLastSyncTime(userId, new Date().toISOString())
  }

  return {
    ok,
    synced: totalSynced,
    remaining,
    // Si no hubo error de red pero aún hay elementos en cola, es porque el usuario editó durante el sync (M1)
    hadNewPending: !ultimoError && bajada.ok && remaining > 0,
    animals: bajada.animals,
    error: ultimoError,
  }
}
