import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Layout from './components/Layout'
import AddAnimalModal from './components/AddAnimalModal'
import RecoveryBanner, { descargarTexto } from './components/RecoveryBanner'
import SyncStatusBadge from './components/SyncStatusBadge'
import AuthModal from './components/AuthModal'
import Dashboard from './pages/Dashboard'
import AnimalsPage from './pages/AnimalsPage'
import FeedingPage from './pages/FeedingPage'
import CalendarPage from './pages/CalendarPage'
import { mockAnimals } from './data/mockAnimals'
import {
  loadAnimalsState,
  saveAnimals,
  normalizeAnimal,
  normalizeAnimals,
  nuevoId,
  getFullAnimalsStorageKey,
} from './utils/storage'
import { avisarPendientesDelDia } from './utils/notifications'
import { toISODate, today } from './utils/dates'
import { isSupabaseConfigured, oauthRetornoInicial, supabase } from './services/supabaseClient'
import {
  limpiarProveedorOAuthPendiente,
  limpiarUrlOAuth,
  leerProveedorOAuthPendiente,
  nombreProveedor,
  perfilDesdeUsuario,
  traducirErrorOAuth,
} from './utils/oauth'
import {
  enqueueMany,
  enqueueOperation,
  getLastSyncTime,
  loadSyncQueue,
  transferLocalQueueToUser,
} from './utils/syncQueue'
import { syncNow } from './services/cloudSync'

const ERROR_GUARDADO =
  'No se pudo guardar: el almacenamiento del navegador está lleno o bloqueado. Libera espacio o usa una foto más liviana. ⚠️'

const BACKOFF_MS = [5000, 15000, 45000, 120000]

export default function App() {
  // Cargamos los animales locales (modo sin sesión inicialmente).
  const [carga] = useState(() => loadAnimalsState(mockAnimals, null))
  const [animals, setAnimals] = useState(carga.animales)
  const [omitidos, setOmitidos] = useState(carga.omitidos ?? null)
  const [deshacerGestacion, setDeshacerGestacion] = useState(null)
  const [corrupto, setCorrupto] = useState(
    carga.estado === 'corrupto' ? { raw: carga.raw, backupKey: carga.backupKey } : null,
  )
  const corruptoRef = useRef(Boolean(corrupto))
  corruptoRef.current = Boolean(corrupto)

  // Estado de red, cuenta de Supabase y cola de sincronización sin conexión
  const [online, setOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine))
  // Confirmación breve al volver a tener internet (solo si antes estuvo sin conexión)
  const [conexionRecuperada, setConexionRecuperada] = useState(false)
  const estuvoSinConexionRef = useRef(typeof navigator !== 'undefined' && !navigator.onLine)
  const onlineRef = useRef(online)
  onlineRef.current = online
  const [user, setUser] = useState(null)
  const userRef = useRef(null)
  userRef.current = user
  const [authAbierto, setAuthAbierto] = useState(() => Boolean(oauthRetornoInicial?.error))
  const [oauthError, setOauthError] = useState(() =>
    oauthRetornoInicial?.error ? traducirErrorOAuth(oauthRetornoInicial.mensaje) : '',
  )
  const oauthRetornoRef = useRef(oauthRetornoInicial)
  const [syncing, setSyncing] = useState(false)
  const syncingRef = useRef(false)
  const [pendingCount, setPendingCount] = useState(() => loadSyncQueue('local').length)
  const [lastSyncAt, setLastSyncAt] = useState(() => getLastSyncTime('local'))
  const [syncError, setSyncError] = useState('')

  // A1/A2: aviso para migrar animales locales creados antes de iniciar sesión
  const [migracionPendiente, setMigracionPendiente] = useState(null) // { uid, animales }
  const migracionDescartadaRef = useRef(new Set())

  // M2: reintento automático con backoff exponencial ante errores transitorios
  const retryTimerRef = useRef(null)
  const retryAttemptRef = useRef(0)

  const [page, setPage] = useState('inicio')
  const [modalAbierto, setModalAbierto] = useState(false)
  const [animalEditando, setAnimalEditando] = useState(null)
  const [animalSeleccionadoId, setAnimalSeleccionadoId] = useState(null)
  const [filtro, setFiltro] = useState('todos')
  const [animalAlimentacionId, setAnimalAlimentacionId] = useState(null)
  const [aviso, setAviso] = useState(null)

  useEffect(() => {
    if (!conexionRecuperada) return
    const t = setTimeout(() => setConexionRecuperada(false), 4000)
    return () => clearTimeout(t)
  }, [conexionRecuperada])

  const animalsRef = useRef(animals)
  animalsRef.current = animals

  const animalSeleccionado = animals.find((a) => a.id === animalSeleccionadoId) ?? null

  const mostrarAviso = useCallback((texto, tipo = 'ok') => setAviso({ texto, tipo }), [])

  const cancelarReintento = useCallback(() => {
    if (retryTimerRef.current) {
      clearTimeout(retryTimerRef.current)
      retryTimerRef.current = null
    }
    retryAttemptRef.current = 0
  }, [])

  const refrescarEstadoCola = useCallback((uid) => {
    const clave = uid || 'local'
    setPendingCount(loadSyncQueue(clave).length)
    setLastSyncAt(getLastSyncTime(clave))
  }, [])

  // Sincronización con Supabase: sube cola pendiente, mezcla cambios remotos contra estado VIVO (M1)
  // y reintenta con backoff exponencial si falla de forma transitoria (M2)
  const ejecutarSync = useCallback(
    async (uidParam, mostrarToast = false) => {
      const uid = uidParam ?? userRef.current?.id
      if (!uid || !isSupabaseConfigured || !supabase) return
      if (!onlineRef.current || syncingRef.current || corruptoRef.current) return

      syncingRef.current = true
      setSyncing(true)
      setSyncError('')
      let programarSeguimiento = false
      let programarBackoff = false

      try {
        // M1: pasamos un getter () => animalsRef.current para mezclar siempre contra el estado más reciente
        const res = await syncNow(uid, () => animalsRef.current, supabase)

        // Si el usuario cambió de cuenta o cerró sesión mientras sincronizaba, descartamos el resultado
        if (userRef.current?.id !== uid) return

        if (res.animals && (res.ok || res.hadNewPending)) {
          if (saveAnimals(res.animals, uid)) {
            animalsRef.current = res.animals
            setAnimals(res.animals)
          }
        }
        refrescarEstadoCola(uid)

        if (res.error) {
          setSyncError(res.error)
          if (mostrarToast) mostrarAviso('Sincronización incompleta: ' + res.error, 'error')
          if (res.remaining > 0 && onlineRef.current) programarBackoff = true
        } else if (res.hadNewPending) {
          // M1: llegaron ediciones nuevas mientras sincronizábamos; lanzamos un seguimiento inmediato
          programarSeguimiento = true
        } else {
          cancelarReintento()
          if (mostrarToast) {
            mostrarAviso(
              res.synced > 0
                ? 'Sincronizado ✅ (' + res.synced + (res.synced === 1 ? ' cambio subido' : ' cambios subidos') + ')'
                : 'Todo está sincronizado ✅',
            )
          }
        }
      } finally {
        syncingRef.current = false
        setSyncing(false)
      }

      if (programarSeguimiento && userRef.current?.id === uid && onlineRef.current) {
        setTimeout(() => ejecutarSync(uid, false), 100)
      } else if (programarBackoff && userRef.current?.id === uid && onlineRef.current) {
        const idx = Math.min(retryAttemptRef.current, BACKOFF_MS.length - 1)
        const espera = BACKOFF_MS[idx]
        retryAttemptRef.current = idx + 1
        if (retryTimerRef.current) clearTimeout(retryTimerRef.current)
        retryTimerRef.current = setTimeout(() => {
          retryTimerRef.current = null
          if (userRef.current?.id === uid && onlineRef.current) {
            ejecutarSync(uid, false)
          }
        }, espera)
      }
    },
    [cancelarReintento, mostrarAviso, refrescarEstadoCola],
  )

  // A1: Cambia el espacio de datos activo de forma estrictamente aislada por cuenta
  const activarEspacioUsuario = useCallback(
    (usuario) => {
      cancelarReintento()
      const uidAnterior = userRef.current?.id ?? null
      const uidNuevo = usuario?.id ?? null
      userRef.current = usuario
      setUser(usuario)

      if (uidNuevo === uidAnterior && uidNuevo !== null) {
        refrescarEstadoCola(uidNuevo)
        return
      }

      setAnimalSeleccionadoId(null)
      setAnimalEditando(null)
      setDeshacerGestacion(null)
      setSyncError('')

      if (uidNuevo) {
        // Cargar SOLO los animales propios de esta cuenta (vacío [] si nunca inició sesión aquí)
        const estadoCuenta = loadAnimalsState([], uidNuevo)
        const esCorrupto = estadoCuenta.estado === 'corrupto'
        corruptoRef.current = esCorrupto
        setCorrupto(esCorrupto ? { raw: estadoCuenta.raw, backupKey: estadoCuenta.backupKey } : null)
        setOmitidos(estadoCuenta.omitidos ?? null)
        animalsRef.current = estadoCuenta.animales
        setAnimals(estadoCuenta.animales)
        refrescarEstadoCola(uidNuevo)

        // A1/A2: detectar si hay animales reales guardados en modo local antes de iniciar sesión
        if (!migracionDescartadaRef.current.has(uidNuevo)) {
          const estadoLocal = loadAnimalsState([], null)
          const realesLocales = (estadoLocal.animales ?? []).filter((a) => a.esEjemplo !== true)
          const colaLocal = loadSyncQueue('local')
          const yaEnCuenta = new Set(estadoCuenta.animales.map((a) => a.id))
          const nuevosParaSubir = realesLocales.filter((a) => !yaEnCuenta.has(a.id))
          if (nuevosParaSubir.length > 0 || colaLocal.length > 0) {
            setMigracionPendiente({ uid: uidNuevo, animales: realesLocales })
          } else {
            setMigracionPendiente(null)
          }
        }

        if (onlineRef.current && isSupabaseConfigured) {
          ejecutarSync(uidNuevo, false)
        }
      } else {
        // Volver al espacio local sin sesión (nunca dejar datos de la cuenta anterior)
        setMigracionPendiente(null)
        const estadoLocal = loadAnimalsState(mockAnimals, null)
        const esCorrupto = estadoLocal.estado === 'corrupto'
        corruptoRef.current = esCorrupto
        setCorrupto(esCorrupto ? { raw: estadoLocal.raw, backupKey: estadoLocal.backupKey } : null)
        setOmitidos(estadoLocal.omitidos ?? null)
        animalsRef.current = estadoLocal.animales
        setAnimals(estadoLocal.animales)
        refrescarEstadoCola('local')
      }
    },
    [cancelarReintento, ejecutarSync, refrescarEstadoCola],
  )

  // A2: Subir a la cuenta los animales locales creados antes de iniciar sesión
  const subirLocalesACuenta = useCallback(() => {
    const uid = userRef.current?.id
    if (!uid || !migracionPendiente) return
    const ahora = new Date().toISOString()
    const porId = new Map(animalsRef.current.map((a) => [a.id, a]))
    const paraSubir = []

    for (const local of migracionPendiente.animales) {
      const conFecha = { ...local, esEjemplo: false, updatedAt: local.updatedAt || ahora }
      const existente = porId.get(conFecha.id)
      if (!existente || Date.parse(conFecha.updatedAt) >= Date.parse(existente.updatedAt || 0)) {
        porId.set(conFecha.id, conFecha)
        paraSubir.push(conFecha)
      }
    }

    const combinados = normalizeAnimals([...porId.values()])
    if (!saveAnimals(combinados, uid)) {
      mostrarAviso(ERROR_GUARDADO, 'error')
      return
    }
    animalsRef.current = combinados
    setAnimals(combinados)

    const cola = transferLocalQueueToUser(uid, paraSubir)
    setPendingCount(cola.length)

    // B-a: quitamos del espacio local sin sesión los animales que ya se subieron a esta cuenta,
    // para que otra cuenta en el mismo dispositivo no reciba la oferta de subirlos.
    const idsMigrados = new Set(migracionPendiente.animales.map((a) => a.id))
    const estadoLocal = loadAnimalsState([], null)
    if (estadoLocal.estado !== 'corrupto') {
      const restantesLocales = (estadoLocal.animales ?? []).filter((a) => !idsMigrados.has(a.id))
      saveAnimals(restantesLocales, null)
    }

    setMigracionPendiente(null)
    migracionDescartadaRef.current.add(uid)

    if (onlineRef.current && isSupabaseConfigured) {
      ejecutarSync(uid, true)
    } else {
      mostrarAviso('Guardados en tu cuenta. Se subirán en cuanto vuelva la señal.')
    }
  }, [ejecutarSync, migracionPendiente, mostrarAviso])

  const descartarMigracionLocal = useCallback(() => {
    if (migracionPendiente?.uid) {
      migracionDescartadaRef.current.add(migracionPendiente.uid)
    }
    setMigracionPendiente(null)
  }, [migracionPendiente])

  // Encola cambios para sincronizar (cuando hay sesión iniciada o cuando estamos sin señal)
  const encolarOperacion = useCallback(
    (op) => {
      const uid = userRef.current?.id
      if (!uid && onlineRef.current) return
      const clave = uid || 'local'
      const cola = enqueueOperation(clave, op)
      setPendingCount(cola.length)
      if (uid && onlineRef.current && isSupabaseConfigured) {
        ejecutarSync(uid, false)
      }
    },
    [ejecutarSync],
  )

  const confirmarCambio = (siguiente) => {
    if (corruptoRef.current) {
      mostrarAviso('Primero recupera o reinicia los datos dañados (aviso de arriba).', 'error')
      return false
    }
    const uid = userRef.current?.id ?? null
    if (!saveAnimals(siguiente, uid)) {
      mostrarAviso(ERROR_GUARDADO, 'error')
      return false
    }
    animalsRef.current = siguiente
    setAnimals(siguiente)
    return true
  }

  // En la primera visita local (sin datos) guardamos los ejemplos para que queden fijos.
  useEffect(() => {
    if (carga.estado === 'vacio' && !userRef.current) saveAnimals(carga.animales, null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Limpieza del timer de reintento al desmontar
  useEffect(() => () => cancelarReintento(), [cancelarReintento])

  // Escucha cambios de conexión (online / offline) y visibilidad de pestaña (M2)
  useEffect(() => {
    const alConectar = () => {
      onlineRef.current = true
      setOnline(true)
      if (estuvoSinConexionRef.current) {
        estuvoSinConexionRef.current = false
        setConexionRecuperada(true)
      }
      cancelarReintento()
      if (userRef.current?.id && isSupabaseConfigured) {
        ejecutarSync(userRef.current.id, false)
      }
    }
    const alDesconectar = () => {
      onlineRef.current = false
      setOnline(false)
      estuvoSinConexionRef.current = true
      setConexionRecuperada(false)
      cancelarReintento()
    }
    const alVolverVisible = () => {
      if (document.visibilityState === 'visible' && onlineRef.current && userRef.current?.id && isSupabaseConfigured) {
        ejecutarSync(userRef.current.id, false)
      }
    }
    window.addEventListener('online', alConectar)
    window.addEventListener('offline', alDesconectar)
    document.addEventListener('visibilitychange', alVolverVisible)
    return () => {
      window.removeEventListener('online', alConectar)
      window.removeEventListener('offline', alDesconectar)
      document.removeEventListener('visibilitychange', alVolverVisible)
    }
  }, [cancelarReintento, ejecutarSync])

  // Retorno OAuth: si el proveedor o Supabase devolvieron un error, se muestra en español y se limpia la URL.
  useEffect(() => {
    const retorno = oauthRetornoRef.current
    if (!retorno?.error) return
    setOauthError(traducirErrorOAuth(retorno.mensaje))
    setAuthAbierto(true)
    limpiarUrlOAuth()
    limpiarProveedorOAuthPendiente()
  }, [])

  // Sesión de Supabase (aislada por cuenta — A1)
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      if (oauthRetornoRef.current?.exitoPendiente) {
        setOauthError('La nube aún no está configurada en este dispositivo.')
        setAuthAbierto(true)
        limpiarUrlOAuth()
      }
      return
    }
    let activo = true
    let esperaOauth = null

    const alTenerSesionOAuth = (usuario) => {
      const retorno = oauthRetornoRef.current
      if (!retorno?.exitoPendiente || !usuario) return
      const perfil = perfilDesdeUsuario(usuario)
      const proveedor = leerProveedorOAuthPendiente() || perfil.proveedor
      mostrarAviso('Sesión iniciada con ' + nombreProveedor(proveedor) + '. Sincronizando tu finca…')
      limpiarUrlOAuth()
      limpiarProveedorOAuthPendiente()
      oauthRetornoRef.current = null
      setOauthError('')
      setAuthAbierto(false)
    }

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!activo) return
        if (error && oauthRetornoRef.current?.exitoPendiente) {
          const texto = traducirErrorOAuth(error.message)
          setOauthError(texto)
          setAuthAbierto(true)
          limpiarUrlOAuth()
          limpiarProveedorOAuthPendiente()
          return
        }
        const usuario = data?.session?.user ?? null
        if (usuario) {
          activarEspacioUsuario(usuario)
          alTenerSesionOAuth(usuario)
          return
        }
        if (!oauthRetornoRef.current?.exitoPendiente) return

        // El intercambio PKCE a veces termina un instante después de getSession.
        esperaOauth = window.setTimeout(() => {
          if (!activo || !oauthRetornoRef.current?.exitoPendiente) return
          supabase.auth.getSession().then(({ data: data2, error: error2 }) => {
            if (!activo || !oauthRetornoRef.current?.exitoPendiente) return
            const usuario2 = data2?.session?.user ?? null
            if (usuario2) {
              activarEspacioUsuario(usuario2)
              alTenerSesionOAuth(usuario2)
              return
            }
            const texto = traducirErrorOAuth(error2?.message || 'Unable to exchange external code')
            setOauthError(texto)
            setAuthAbierto(true)
            limpiarUrlOAuth()
            limpiarProveedorOAuthPendiente()
          })
        }, 1200)
      })
      .catch((err) => {
        if (!activo) return
        if (oauthRetornoRef.current?.exitoPendiente) {
          const texto = traducirErrorOAuth(err?.message)
          setOauthError(texto)
          setAuthAbierto(true)
          limpiarUrlOAuth()
        }
      })

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (!activo) return
      const usuario = session?.user ?? null
      activarEspacioUsuario(usuario)
      if (event === 'SIGNED_IN' || event === 'INITIAL_SESSION' || event === 'TOKEN_REFRESHED') {
        alTenerSesionOAuth(usuario)
      }
    })

    return () => {
      activo = false
      if (esperaOauth) window.clearTimeout(esperaOauth)
      sub?.subscription?.unsubscribe()
    }
  }, [activarEspacioUsuario, mostrarAviso])

  // A1: Sincronización entre pestañas limitada a la clave de la cuenta activa
  useEffect(() => {
    const alCambiar = (e) => {
      const claveActiva = getFullAnimalsStorageKey(userRef.current?.id ?? null)
      if (e.key !== claveActiva && e.key !== null) return
      if (e.newValue === null) {
        animalsRef.current = []
        setAnimals([])
        return
      }
      try {
        const datos = JSON.parse(e.newValue)
        if (!Array.isArray(datos)) return
        const lista = normalizeAnimals(datos)
        animalsRef.current = lista
        setAnimals(lista)
        setCorrupto(null)
      } catch {
        /* la otra pestaña guardó algo ilegible: no tocamos lo que hay en pantalla */
      }
    }
    window.addEventListener('storage', alCambiar)
    return () => window.removeEventListener('storage', alCambiar)
  }, [])

  // Notificación real del navegador (una vez al día) con vacunas y partos pendientes
  useEffect(() => {
    if (carga.estado === 'corrupto') return
    avisarPendientesDelDia(carga.animales, toISODate(today()))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!aviso) return
    const t = setTimeout(() => setAviso(null), 5000)
    return () => clearTimeout(t)
  }, [aviso])

  const irArriba = () => window.scrollTo({ top: 0, behavior: 'smooth' })

  const navegar = (nuevaPagina) => {
    setPage(nuevaPagina)
    irArriba()
  }

  const agregarAnimal = (animal) => {
    const ahora = new Date().toISOString()
    const nuevo = normalizeAnimal({ ...animal, id: animal.id || nuevoId(), esEjemplo: false, updatedAt: ahora })
    if (!nuevo) {
      mostrarAviso('No se pudo registrar: revisa los datos del animal.', 'error')
      return false
    }
    if (animalsRef.current.some((a) => a.id === nuevo.id)) nuevo.id = nuevoId()
    if (!confirmarCambio([nuevo, ...animalsRef.current])) return false
    encolarOperacion({ id: nuevo.id, type: 'upsert', animal: nuevo, updatedAt: ahora })
    setModalAbierto(false)
    mostrarAviso(nuevo.nombre + ' quedó registrado ✅')
    return true
  }

  const guardarEdicion = (animal) => {
    const anterior = animalsRef.current.find((a) => a.id === animalEditando?.id)
    if (!anterior) return false
    const ahora = new Date().toISOString()
    const editado = normalizeAnimal({ ...anterior, ...animal, id: anterior.id, esEjemplo: false, updatedAt: ahora })
    if (!editado) return false
    if (!confirmarCambio(animalsRef.current.map((a) => (a.id === anterior.id ? editado : a)))) return false
    encolarOperacion({ id: editado.id, type: 'upsert', animal: editado, updatedAt: ahora })

    if (anterior.gestacion?.activa && editado.sexo !== 'hembra') {
      setDeshacerGestacion({
        id: anterior.id,
        fechaMonta: anterior.gestacion.fechaMonta ?? '',
        antes: anterior,
      })
    }

    setAnimalEditando(null)
    mostrarAviso('Ficha de ' + editado.nombre + ' actualizada ✅')
    return true
  }

  const actualizarAnimal = (id, cambios) => {
    const actual = animalsRef.current.find((a) => a.id === id)
    if (!actual) return false
    const ahora = new Date().toISOString()
    const esEjemplo = 'esEjemplo' in cambios ? cambios.esEjemplo : false
    const actualizado = normalizeAnimal({ ...actual, ...cambios, esEjemplo, updatedAt: ahora }) ?? actual
    if (!confirmarCambio(animalsRef.current.map((a) => (a.id === id ? actualizado : a)))) return false
    encolarOperacion({ id: actualizado.id, type: 'upsert', animal: actualizado, updatedAt: ahora })
    return true
  }

  const eliminarAnimal = (id) => {
    const eliminado = animalsRef.current.find((a) => a.id === id)
    if (!confirmarCambio(animalsRef.current.filter((a) => a.id !== id))) return false
    const ahora = new Date().toISOString()
    encolarOperacion({ id, type: 'delete', animal: eliminado ?? { id }, updatedAt: ahora })
    if (animalAlimentacionId === id) setAnimalAlimentacionId(null)
    return true
  }

  const reemplazarAnimales = (lista, mensaje) => {
    const ahora = new Date().toISOString()
    const anteriores = animalsRef.current
    const uid = userRef.current?.id ?? null
    const normalizada = normalizeAnimals(lista).map((a) => ({ ...a, updatedAt: a.updatedAt || ahora }))
    if (corruptoRef.current) {
      if (!saveAnimals(normalizada, uid)) {
        mostrarAviso(ERROR_GUARDADO, 'error')
        return false
      }
      corruptoRef.current = false
      setCorrupto(null)
      animalsRef.current = normalizada
      setAnimals(normalizada)
    } else if (!confirmarCambio(normalizada)) {
      return false
    }

    if (uid || !onlineRef.current) {
      const clave = uid || 'local'
      const nuevosIds = new Set(normalizada.map((a) => a.id))
      const ops = [
        ...normalizada.map((a) => ({ id: a.id, type: 'upsert', animal: a, updatedAt: a.updatedAt || ahora })),
        ...anteriores
          .filter((a) => !nuevosIds.has(a.id))
          .map((a) => ({ id: a.id, type: 'delete', animal: a, updatedAt: ahora })),
      ]
      const cola = enqueueMany(clave, ops)
      setPendingCount(cola.length)
      if (uid && onlineRef.current && isSupabaseConfigured) ejecutarSync(uid, false)
    }

    setAnimalSeleccionadoId(null)
    if (mensaje) mostrarAviso(mensaje)
    return true
  }

  // B5 + A1: cierre de sesión local (no desconecta otros dispositivos) y cambio inmediato al espacio local
  const cerrarSesion = async () => {
    if (supabase) {
      try {
        await supabase.auth.signOut({ scope: 'local' })
      } catch {
        /* si falla la red igual cerramos la vista local de sesión */
      }
    }
    activarEspacioUsuario(null)
    setAuthAbierto(false)
    mostrarAviso('Sesión cerrada. Sigues trabajando en modo local.')
  }

  const abrirAnimal = (animal) => {
    setAnimalSeleccionadoId(animal.id)
    setPage('animales')
  }

  const filtrarPorEspecie = (especie) => {
    setFiltro(especie)
    navegar('animales')
  }

  const verAlimentacion = (animal) => {
    setAnimalAlimentacionId(animal.id)
    navegar('alimentacion')
  }

  const badgeConexion = (
    <SyncStatusBadge
      online={online}
      syncing={syncing}
      user={user}
      isConfigured={isSupabaseConfigured}
      pendingCount={pendingCount}
      migracionPendiente={Boolean(migracionPendiente && user)}
      onClick={() => setAuthAbierto(true)}
    />
  )

  const cantidadOmitidos = omitidos?.lista?.length ?? omitidos?.cantidad ?? 0

  return (
    <Layout
      currentPage={page}
      onNavigate={navegar}
      statusBadge={badgeConexion}
      online={online}
      conexionRecuperada={conexionRecuperada}
      onCerrarRecuperada={() => setConexionRecuperada(false)}
      pendientesNube={user && isSupabaseConfigured ? pendingCount : 0}
    >
      {/* A1/A2: Aviso explícito para subir animales locales guardados antes de iniciar sesión */}
      {migracionPendiente && user && (
        <div
          role="region"
          aria-label="Animales locales pendientes de subir"
          className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950 shadow-sm"
        >
          <p className="flex-1 font-medium">
            Tienes {migracionPendiente.animales.length}{' '}
            {migracionPendiente.animales.length === 1 ? 'animal guardado' : 'animales guardados'} en este dispositivo antes de iniciar sesión. {migracionPendiente.animales.length === 1 ? '¿Quieres subirlo a tu nube?' : '¿Quieres subirlos a tu nube?'}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={subirLocalesACuenta}
              className="rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-600"
            >
              Subir a mi cuenta
            </button>
            <button
              type="button"
              onClick={descartarMigracionLocal}
              className="rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 ring-1 ring-stone-200 transition hover:bg-stone-50"
            >
              Dejar solo en este dispositivo
            </button>
          </div>
        </div>
      )}

      {!corrupto && omitidos && (
        <div role="status" className="mb-5 flex flex-wrap items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          <span className="flex-1">
            Se omitieron {cantidadOmitidos} {cantidadOmitidos === 1 ? 'registro no válido' : 'registros no válidos'} al cargar tus datos.
            {omitidos.backupKey ? ' Guardamos una copia de los datos anteriores (' + omitidos.backupKey + ').' : ''}
          </span>
          {omitidos.backupKey && (
            <button
              type="button"
              onClick={() => descargarTexto(omitidos.backupKey + '.txt', omitidos.raw ?? carga.raw ?? '', 'text/plain')}
              className="rounded-lg bg-white px-3 py-1.5 font-semibold text-stone-700 ring-1 ring-stone-200"
            >
              Descargar copia
            </button>
          )}
          <button type="button" onClick={() => setOmitidos(null)} className="rounded-lg px-3 py-1.5 font-medium text-amber-900 hover:bg-amber-100">
            Entendido
          </button>
        </div>
      )}

      {corrupto && (
        <RecoveryBanner
          raw={corrupto.raw}
          backupKey={corrupto.backupKey}
          onEmpezarLimpio={() => reemplazarAnimales([], 'Empezaste con la finca vacía. Los datos dañados quedaron en la copia de seguridad.')}
          onCargarEjemplos={() => reemplazarAnimales(mockAnimals, 'Se cargaron los animales de ejemplo.')}
        />
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={page}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          {page === 'inicio' && (
            <Dashboard
              animals={animals}
              onAddAnimal={() => setModalAbierto(true)}
              onOpenAnimal={abrirAnimal}
              onGoToCalendar={() => navegar('calendario')}
              onFilterSpecies={filtrarPorEspecie}
            />
          )}
          {page === 'animales' && (
            <AnimalsPage
              animals={animals}
              onAddAnimal={() => setModalAbierto(true)}
              onDeleteAnimal={eliminarAnimal}
              onUpdateAnimal={actualizarAnimal}
              onEditAnimal={(a) => setAnimalEditando(a)}
              selectedAnimal={animalSeleccionado}
              onSelectAnimal={(a) => setAnimalSeleccionadoId(a ? a.id : null)}
              filtro={filtro}
              onFiltroChange={setFiltro}
              onSeeFeeding={verAlimentacion}
              onAviso={mostrarAviso}
              onGestacionApagada={(id, fechaMonta, antes) => setDeshacerGestacion({ id, fechaMonta, antes })}
            />
          )}
          {page === 'alimentacion' && (
            <FeedingPage animals={animals} selectedAnimalId={animalAlimentacionId} onSelectAnimalId={setAnimalAlimentacionId} />
          )}
          {page === 'calendario' && <CalendarPage animals={animals} onOpenAnimal={abrirAnimal} />}
        </motion.div>
      </AnimatePresence>

      {/* Registrar animal nuevo */}
      <AddAnimalModal open={modalAbierto} onClose={() => setModalAbierto(false)} onSave={agregarAnimal} animales={animals} />

      {/* Editar la ficha de un animal existente */}
      <AddAnimalModal
        open={Boolean(animalEditando)}
        animal={animalEditando}
        onClose={() => setAnimalEditando(null)}
        onSave={guardarEdicion}
        animales={animals}
      />

      {/* Ventana de Cuenta y sincronización en la nube */}
      <AuthModal
        open={authAbierto}
        onClose={() => setAuthAbierto(false)}
        user={user}
        online={online}
        syncing={syncing}
        pendingCount={pendingCount}
        lastSyncAt={lastSyncAt}
        syncError={syncError}
        onSyncNow={() => ejecutarSync(user?.id, true)}
        onSignOut={cerrarSesion}
        onAviso={mostrarAviso}
        oauthError={oauthError}
      />

      {/* Deshacer: gestación apagada al cambiar el sexo */}
      {deshacerGestacion && (
        <div role="status" className="fixed inset-x-4 bottom-40 z-[60] mx-auto flex max-w-sm items-center gap-2 rounded-2xl bg-violet-800 px-4 py-3 text-sm font-medium text-white shadow-lg md:bottom-20">
          <span className="flex-1">Se apagó la gestación al cambiar el sexo. La fecha de monta se conservó.</span>
          <button
            type="button"
            onClick={() => {
              const d = deshacerGestacion
              setDeshacerGestacion(null)
              actualizarAnimal(d.id, {
                sexo: 'hembra',
                ...(d.antes ? { proposito: d.antes.proposito, ...(d.antes.etapa ? { etapa: d.antes.etapa } : {}), esEjemplo: d.antes.esEjemplo } : {}),
                gestacion: { activa: true, fechaMonta: d.fechaMonta },
              })
            }}
            className="rounded-lg bg-white px-3 py-1.5 font-semibold text-violet-800"
          >
            Deshacer
          </button>
          <button type="button" aria-label="Cerrar aviso" onClick={() => setDeshacerGestacion(null)} className="px-1 text-violet-200">✕</button>
        </div>
      )}

      {/* Aviso flotante */}
      <AnimatePresence>
        {aviso && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            role="status"
            className={
              'fixed inset-x-4 bottom-24 z-[60] mx-auto max-w-sm rounded-2xl px-4 py-3 text-center text-sm font-medium text-white shadow-lg md:bottom-6 ' +
              (aviso.tipo === 'error' ? 'bg-rose-700' : 'bg-stone-900')
            }
          >
            {aviso.texto}
          </motion.div>
        )}
      </AnimatePresence>
    </Layout>
  )
}
