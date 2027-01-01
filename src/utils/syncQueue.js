// Cola persistente de sincronización sin conexión (localStorage).
// Agrupa múltiples ediciones al mismo animal en una sola operación (la más reciente).

const PREFIX = 'ganaderia:'

function keyCola(userId) {
  return PREFIX + 'cola:' + (userId || 'local')
}

function keyUltimaSync(userId) {
  return PREFIX + 'ultimaSync:' + (userId || 'local')
}

export function loadSyncQueue(userId = 'local') {
  try {
    const raw = localStorage.getItem(keyCola(userId))
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (op) =>
        op &&
        typeof op === 'object' &&
        typeof op.id === 'string' &&
        (op.type === 'upsert' || op.type === 'delete') &&
        typeof op.updatedAt === 'string',
    )
  } catch {
    return []
  }
}

export function saveSyncQueue(userId = 'local', queue = []) {
  try {
    localStorage.setItem(keyCola(userId), JSON.stringify(queue))
    return true
  } catch (err) {
    console.warn('No se pudo guardar la cola de sincronización', err)
    return false
  }
}

/**
 * Encola una operación (upsert o delete) para un animal.
 * Si ya había una operación pendiente para ese mismo animal, la reemplaza con la más reciente.
 */
export function enqueueOperation(userId = 'local', op) {
  if (!op?.id || !op?.type) return loadSyncQueue(userId)
  const ahora = op.updatedAt || new Date().toISOString()
  const actual = loadSyncQueue(userId)
  const filtrada = actual.filter((item) => item.id !== op.id)
  const nueva = [
    ...filtrada,
    {
      id: op.id,
      type: op.type,
      animal: op.type === 'upsert' ? op.animal : { id: op.id },
      updatedAt: ahora,
    },
  ]
  saveSyncQueue(userId, nueva)
  return nueva
}

export function enqueueMany(userId = 'local', ops = []) {
  let cola = loadSyncQueue(userId)
  for (const op of ops) {
    if (!op?.id || !op?.type) continue
    const ahora = op.updatedAt || new Date().toISOString()
    cola = [
      ...cola.filter((item) => item.id !== op.id),
      {
        id: op.id,
        type: op.type,
        animal: op.type === 'upsert' ? op.animal : { id: op.id },
        updatedAt: ahora,
      },
    ]
  }
  saveSyncQueue(userId, cola)
  return cola
}

/**
 * M1: Elimina de la cola ÚNICAMENTE las operaciones que coinciden en id Y updatedAt.
 * Si el usuario volvió a editar un animal mientras la subida estaba en curso,
 * su nueva operación (con updatedAt más reciente) se conserva en la cola.
 */
export function removeQueuedOps(userId = 'local', syncedOps = []) {
  if (!syncedOps.length) return loadSyncQueue(userId)
  const restantes = loadSyncQueue(userId).filter(
    (item) => !syncedOps.some((op) => op.id === item.id && op.updatedAt === item.updatedAt),
  )
  saveSyncQueue(userId, restantes)
  return restantes
}

export function clearSyncQueue(userId = 'local') {
  try {
    localStorage.removeItem(keyCola(userId))
  } catch {
    // ignorar
  }
}

/**
 * A2: Transfiere animales locales y operaciones de cola:local a cola:<userId>,
 * limpiando cola:local para que no queden cambios huérfanos.
 */
export function transferLocalQueueToUser(userId, migratedAnimals = []) {
  if (!userId) return []
  const colaLocal = loadSyncQueue('local')
  const ahora = new Date().toISOString()
  const ops = [
    ...colaLocal,
    ...migratedAnimals.map((a) => ({
      id: a.id,
      type: 'upsert',
      animal: a,
      updatedAt: a.updatedAt || ahora,
    })),
  ]
  const resultante = enqueueMany(userId, ops)
  clearSyncQueue('local')
  return resultante
}

export function getLastSyncTime(userId = 'local') {
  try {
    const val = localStorage.getItem(keyUltimaSync(userId))
    return val && !Number.isNaN(Date.parse(val)) ? val : null
  } catch {
    return null
  }
}

export function setLastSyncTime(userId = 'local', isoString = new Date().toISOString()) {
  try {
    localStorage.setItem(keyUltimaSync(userId), isoString)
  } catch {
    // ignorar
  }
}

/** Formatea una fecha ISO en hora de Colombia (America/Bogota). */
export function formatBogotaTime(isoString) {
  if (!isoString) return ''
  try {
    return new Intl.DateTimeFormat('es-CO', {
      timeZone: 'America/Bogota',
      day: '2-digit',
      month: 'short',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(new Date(isoString))
  } catch {
    return isoString
  }
}
