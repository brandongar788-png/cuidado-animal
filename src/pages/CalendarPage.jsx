import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Bell, BellOff, BellRing, CalendarPlus, Smartphone, CircleCheck, Baby, Fish, Syringe } from 'lucide-react'
import AnimalPhoto from '../components/AnimalPhoto'
import { getSpeciesDisplayLabel } from '../data/species'
import { getVaccineStatus } from '../utils/vaccines'
import { daysBetween, formatDate, parseISODate, today } from '../utils/dates'
import { getPregnancyStatus } from '../utils/pregnancy'
import { getFishInfo } from '../utils/fish'
import {
  downloadICS,
  getGoogleCalendarUrl,
  isIOSDevice,
  vaccineToEvent,
  birthToEvent,
  harvestToEvent,
} from '../utils/calendar'
import {
  getNotificationPermission,
  requestNotificationPermission,
  sendNotification,
} from '../utils/notifications'
import { loadFromStorage, saveToStorage } from '../utils/storage'

// Tipos de recordatorio y cómo se ven
const TIPOS = [
  { id: 'todos', label: 'Todos' },
  { id: 'parto', label: 'Partos', icon: Baby },
  { id: 'vacuna', label: 'Vacunas', icon: Syringe },
  { id: 'cosecha', label: 'Cosechas', icon: Fish },
]
const ICONO_TIPO = { parto: Baby, vacuna: Syringe, cosecha: Fish }
const NOMBRE_TIPO = { parto: 'Parto', vacuna: 'Vacuna', cosecha: 'Cosecha' }

/** Etiqueta de tiempo para cualquier fecha: "En 5 días", "Hoy", "Hace 3 días". */
function etiquetaFecha(fecha) {
  const dias = daysBetween(today(), fecha)
  if (dias === null) return ''
  if (dias === 0) return 'Hoy'
  if (dias === 1) return 'Mañana'
  if (dias > 1) return `En ${dias} días`
  return dias === -1 ? 'Hace 1 día' : `Hace ${Math.abs(dias)} días`
}

/** Calendario con partos, vacunas y cosechas de peces, exportables a iPhone o Google. */
export default function CalendarPage({ animals, onOpenAnimal }) {
  const esIOS = useMemo(() => isIOSDevice(), [])
  const [activadas, setActivadas] = useState(() => loadFromStorage('notificaciones', false))
  const [permiso, setPermiso] = useState(() => getNotificationPermission())
  const [mensaje, setMensaje] = useState('')
  const [filtro, setFiltro] = useState('todos')

  // Armamos una sola lista con todos los tipos de recordatorio
  const recordatorios = useMemo(() => {
    const lista = []
    for (const animal of animals) {
      if (parseISODate(animal.vacunas?.proximaVacuna)) {
        const estado = getVaccineStatus(animal)
        lista.push({
          id: `vacuna-${animal.id}`,
          tipo: 'vacuna',
          animal,
          fecha: animal.vacunas.proximaVacuna,
          titulo: `${animal.vacunas.nombreVacuna || 'Vacuna'} · ${animal.nombre}`,
          evento: vaccineToEvent(animal),
          urgente: estado.estado === 'vencida' || estado.estado === 'proxima',
          vencido: estado.estado === 'vencida',
        })
      }
      const gestacion = getPregnancyStatus(animal)
      if (gestacion) {
        lista.push({
          id: `parto-${animal.id}`,
          tipo: 'parto',
          animal,
          fecha: gestacion.fechaParto,
          titulo: `Parto aproximado de ${animal.nombre}`,
          evento: birthToEvent(animal, gestacion),
          urgente: true,
          vencido: gestacion.diasRestantes < 0,
          detalle: gestacion.label,
        })
      }
      const pez = getFishInfo(animal)
      if (pez) {
        lista.push({
          id: `cosecha-${animal.id}`,
          tipo: 'cosecha',
          animal,
          fecha: pez.fechaSalida,
          titulo: `Cosecha estimada: ${animal.nombre}`,
          evento: harvestToEvent(animal, pez),
          urgente: pez.diasRestantes <= 15,
          vencido: pez.diasRestantes < 0,
        })
      }
    }
    return lista.sort((a, b) => a.fecha.localeCompare(b.fecha))
  }, [animals])

  const visibles = recordatorios.filter((r) => filtro === 'todos' || r.tipo === filtro)
  const urgentes = recordatorios.filter((r) => r.urgente)

  const activarNotificaciones = async () => {
    const resultado = await requestNotificationPermission()
    setPermiso(resultado)
    if (resultado === 'granted') {
      setActivadas(true)
      saveToStorage('notificaciones', true)
      setMensaje('Notificaciones activadas ✅')
    } else if (resultado === 'unsupported') {
      setMensaje('Este navegador no permite notificaciones. En iPhone, agrega la app a la pantalla de inicio.')
    } else {
      setMensaje('No se dio permiso para notificaciones. Puedes activarlo en la configuración del navegador.')
    }
  }

  const desactivarNotificaciones = () => {
    setActivadas(false)
    saveToStorage('notificaciones', false)
    setMensaje('Notificaciones desactivadas')
  }

  const probarNotificacion = () => {
    const texto =
      urgentes.length === 0
        ? 'No hay recordatorios urgentes por ahora.'
        : `${urgentes.length} ${urgentes.length === 1 ? 'recordatorio requiere' : 'recordatorios requieren'} tu atención: ` +
          urgentes
            .slice(0, 4)
            .map((r) => r.titulo)
            .join(', ')
    const resultado = sendNotification('Recordatorio de la finca 🐄', { body: texto, tag: 'recordatorio-finca' })
    if (!resultado.ok) setMensaje('Primero activa las notificaciones.')
    else setMensaje('Notificación enviada')
  }

  const agregarAlIPhone = (evento) => {
    if (!downloadICS(evento)) setMensaje('No se pudo crear el archivo de calendario.')
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Calendario</h1>
        <p className="text-sm text-stone-500">Partos, vacunas y cosechas de peces en un solo lugar.</p>
      </div>

      {/* Notificaciones */}
      <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span
              className={`grid size-11 place-items-center rounded-2xl ${
                activadas && permiso === 'granted' ? 'bg-emerald-100 text-emerald-700' : 'bg-stone-100 text-stone-500'
              }`}
            >
              {activadas && permiso === 'granted' ? <BellRing className="size-5" /> : <Bell className="size-5" />}
            </span>
            <div>
              <p className="font-bold text-stone-900">Notificaciones</p>
              <p className="text-xs text-stone-500">
                {permiso === 'unsupported'
                  ? 'No disponibles en este navegador'
                  : activadas && permiso === 'granted'
                    ? 'Activadas'
                    : 'Desactivadas'}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            {activadas && permiso === 'granted' ? (
              <>
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  onClick={probarNotificacion}
                  className="flex-1 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-600"
                >
                  Probar notificación
                </motion.button>
                <button
                  type="button"
                  onClick={desactivarNotificaciones}
                  aria-label="Desactivar notificaciones"
                  className="grid size-10 place-items-center rounded-xl border border-stone-300 text-stone-600 transition hover:bg-stone-100"
                >
                  <BellOff className="size-4" />
                </button>
              </>
            ) : (
              <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={activarNotificaciones}
                disabled={permiso === 'unsupported'}
                className="flex-1 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:bg-stone-300"
              >
                Activar notificaciones
              </motion.button>
            )}
          </div>
        </div>
        {mensaje && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 text-xs text-stone-500">
            {mensaje}
          </motion.p>
        )}
      </section>

      {/* Filtro por tipo de recordatorio */}
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
        {TIPOS.map((t) => {
          const cantidad = t.id === 'todos' ? recordatorios.length : recordatorios.filter((r) => r.tipo === t.id).length
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setFiltro(t.id)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${
                filtro === t.id ? 'bg-emerald-700 text-white' : 'bg-white text-stone-600 ring-1 ring-stone-200 hover:bg-stone-100'
              }`}
            >
              {t.label} <span className="opacity-70">({cantidad})</span>
            </button>
          )
        })}
      </div>

      {/* Lista de recordatorios */}
      {visibles.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-3xl border border-dashed border-stone-300 p-8 text-center text-sm text-stone-500">
          <CircleCheck className="size-8" />
          No hay recordatorios en esta vista.
        </div>
      ) : (
        <ol className="flex flex-col gap-3">
          {visibles.map((r, index) => {
            const fecha = parseISODate(r.fecha)
            const esParto = r.tipo === 'parto'
            const IconoTipo = ICONO_TIPO[r.tipo]
            const colorFecha = esParto
              ? 'bg-violet-100 text-violet-800'
              : r.vencido
                ? 'bg-rose-100 text-rose-800'
                : r.urgente
                  ? 'bg-amber-100 text-amber-800'
                  : r.tipo === 'cosecha'
                    ? 'bg-cyan-100 text-cyan-800'
                    : 'bg-emerald-100 text-emerald-800'

            const botonIPhone = (
              <motion.button
                key="iphone"
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => agregarAlIPhone(r.evento)}
                className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2 text-center text-sm font-semibold leading-tight transition ${
                  esIOS ? 'bg-stone-900 text-white hover:bg-stone-800' : 'border border-stone-300 bg-white text-stone-700 hover:bg-stone-100'
                }`}
              >
                <Smartphone className="size-4" />
                Calendario iPhone (.ics)
              </motion.button>
            )
            const botonGoogle = (
              <motion.a
                key="google"
                whileTap={{ scale: 0.96 }}
                href={getGoogleCalendarUrl(r.evento)}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2 text-center text-sm font-semibold leading-tight transition ${
                  esIOS ? 'border border-stone-300 bg-white text-stone-700 hover:bg-stone-100' : 'bg-emerald-700 text-white hover:bg-emerald-600'
                }`}
              >
                <CalendarPlus className="size-4" />
                Google Calendar
              </motion.a>
            )

            return (
              <motion.li
                key={r.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(index, 8) * 0.04, type: 'spring', stiffness: 300, damping: 26 }}
                className={`flex flex-col gap-3 rounded-3xl border bg-white p-4 shadow-sm sm:flex-row sm:items-center ${
                  esParto ? 'border-violet-300 ring-2 ring-violet-100' : 'border-stone-200'
                }`}
              >
                <div className="flex flex-1 items-center gap-3">
                  <div className={`flex size-14 shrink-0 flex-col items-center justify-center rounded-2xl ${colorFecha}`}>
                    <span className="text-xl font-bold leading-none">{fecha.getDate()}</span>
                    <span className="text-[11px] font-semibold uppercase">
                      {fecha.toLocaleDateString('es-CO', { month: 'short' }).replace('.', '')}
                    </span>
                  </div>
                  <button type="button" onClick={() => onOpenAnimal(r.animal)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                    <AnimalPhoto animal={r.animal} className="hidden size-11 shrink-0 rounded-xl sm:grid [&>span]:text-2xl" />
                    <span className="min-w-0">
                      <span className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            esParto ? 'bg-violet-100 text-violet-800' : r.tipo === 'cosecha' ? 'bg-cyan-100 text-cyan-800' : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          <IconoTipo className="size-3" />
                          {esParto ? 'Prioridad · Parto' : NOMBRE_TIPO[r.tipo]}
                        </span>
                      </span>
                      <span className="mt-0.5 block truncate font-semibold text-stone-900">{r.titulo}</span>
                      <span className="block text-xs text-stone-500">
                        {getSpeciesDisplayLabel(r.animal)} · {formatDate(r.fecha)} ·{' '}
                        <span className={r.vencido ? 'font-semibold text-rose-600' : r.urgente ? 'font-semibold text-amber-600' : ''}>
                          {r.detalle ?? etiquetaFecha(r.fecha)}
                        </span>
                      </span>
                    </span>
                  </button>
                </div>

                {/* En iPhone mostramos primero el calendario de Apple */}
                <div className="grid grid-cols-2 gap-2 sm:w-[22rem] sm:shrink-0">
                  {esIOS ? [botonIPhone, botonGoogle] : [botonGoogle, botonIPhone]}
                </div>
              </motion.li>
            )
          })}
        </ol>
      )}

      <p className="text-xs text-stone-400">Cada recordatorio incluye avisos un día antes y la misma mañana del evento.</p>
    </div>
  )
}
