import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, Baby, Check } from 'lucide-react'
import { formatDate, toISODate, today } from '../utils/dates'
import { canBePregnant, getGestationInfo, getPregnancyStatus, isSterile, PREGNANCY_STYLES, errorFechaMonta } from '../utils/pregnancy'

/**
 * Sección de gestación dentro del detalle del animal.
 * Permite marcar o quitar la gestación, cambiar la fecha de monta
 * y revisar fechas antiguas o inválidas que quedaron marcadas para revisión.
 */
export default function PregnancyPanel({ animal, onUpdate }) {
  const activa = Boolean(animal.gestacion?.activa)
  const revisionRequerida = Boolean(animal.gestacion?.revisionRequerida && !activa)
  const [editando, setEditando] = useState(false)
  const [fechaMonta, setFechaMonta] = useState(animal.gestacion?.fechaMonta ?? '')
  const [error, setError] = useState('')

  // Si cambia el animal o su gestación, sincronizamos el formulario
  useEffect(() => {
    setEditando(false)
    setFechaMonta(animal.gestacion?.fechaMonta ?? '')
    setError('')
  }, [animal.id, animal.gestacion?.fechaMonta, animal.gestacion?.activa, animal.gestacion?.revisionRequerida])

  if (!canBePregnant(animal.especie)) return null

  if (isSterile(animal)) {
    return (
      <p className="rounded-2xl bg-stone-50 p-3 text-xs text-stone-500">
        Las mulas normalmente son estériles, por eso no se registra gestación.
      </p>
    )
  }

  const estado = getPregnancyStatus(animal)
  const info = getGestationInfo(animal)
  const estilo = estado ? PREGNANCY_STYLES[estado.estado] : null

  const guardar = () => {
    // No puede ser futura ni demasiado antigua (vacas: 320 días; otras: gestación + 45 días)
    const errorMonta = errorFechaMonta(fechaMonta, animal)
    if (errorMonta) return setError(errorMonta)
    onUpdate(animal.id, { gestacion: { activa: true, fechaMonta, revisionRequerida: false } })
    setEditando(false)
  }

  const terminar = () => onUpdate(animal.id, { gestacion: { activa: false, fechaMonta: '', revisionRequerida: false } })

  const descartarRevision = () =>
    onUpdate(animal.id, { gestacion: { activa: false, fechaMonta: '', revisionRequerida: false } })

  return (
    <section
      className={`rounded-2xl border p-4 ${
        estado ? estilo.caja : revisionRequerida ? 'border-amber-300 bg-amber-50/70' : 'border-stone-200 bg-stone-50'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-sm font-bold text-stone-900">
          <Baby className="size-4 text-violet-600" /> Gestación
        </h3>
        {estado && (
          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${estilo.badge}`}>Prioridad · {estado.label}</span>
        )}
        {revisionRequerida && (
          <span className="rounded-full bg-amber-200 px-2.5 py-1 text-xs font-semibold text-amber-950">Revisar fecha</span>
        )}
      </div>

      {/* Aviso si la fecha de monta guardada/importada es antigua o futura (R3-1) */}
      {revisionRequerida && !editando && (
        <div role="alert" className="mt-3 flex flex-col gap-2 rounded-xl border border-amber-200 bg-white/90 p-3 text-xs text-amber-950">
          <p className="flex items-start gap-2 font-semibold">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" />
            <span>
              La fecha de monta guardada ({animal.gestacion?.fechaMonta ? formatDate(animal.gestacion.fechaMonta) : 'sin fecha'}) requiere revisión.
            </span>
          </p>
          <p className="text-stone-600">
            Se desactivó la gestación porque esa fecha está fuera del rango normal para {info?.hembra.toLowerCase()}. Puedes corregirla o descartar este aviso.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => setEditando(true)}
              className="rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-500"
            >
              Registrar fecha válida
            </button>
            <button
              type="button"
              onClick={descartarRevision}
              className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 ring-1 ring-stone-200 hover:bg-stone-50"
            >
              Descartar revisión
            </button>
          </div>
        </div>
      )}

      {estado && (
        <div className="mt-3 flex flex-col gap-2 text-sm text-stone-700">
          <div className="grid grid-cols-2 gap-2">
            <p>
              <span className="block text-xs text-stone-500">Fecha de monta</span>
              <strong>{formatDate(estado.fechaMonta)}</strong>
            </p>
            <p>
              <span className="block text-xs text-stone-500">Parto aproximado</span>
              <strong>{formatDate(estado.fechaParto)}</strong>
            </p>
          </div>
          {/* Barra de progreso de la gestación */}
          <div>
            <div className="mb-1 flex justify-between text-xs text-stone-500">
              <span>
                Día {estado.diasTranscurridos} de {estado.diasGestacion}
              </span>
              <span>{estado.progreso}%</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-white">
              <motion.div
                className={`h-full rounded-full ${estilo.barra}`}
                initial={{ width: 0 }}
                animate={{ width: `${estado.progreso}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
              />
            </div>
          </div>
          {estado.estado === 'esperado' && (
            <p className="text-xs text-rose-700">
              La fecha aproximada ya llegó. Cuando nazca la cría, marca la gestación como terminada.
            </p>
          )}
        </div>
      )}

      {!activa && !editando && !revisionRequerida && (
        <p className="mt-2 text-sm text-stone-500">
          No está marcada como gestante. Gestación aproximada de {info?.hembra.toLowerCase()}: {info?.dias} días.
        </p>
      )}

      {editando && (
        <div className="mt-3 flex flex-col gap-2">
          <label className="text-xs font-medium text-stone-600">Fecha de la monta o servicio</label>
          <input
            type="date"
            max={toISODate(today())}
            value={fechaMonta}
            onChange={(e) => setFechaMonta(e.target.value)}
            className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-violet-500"
          />
          {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setEditando(false)}
              className="flex-1 rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-semibold text-stone-700"
            >
              Cancelar
            </button>
            <button type="button" onClick={guardar} className="flex-1 rounded-xl bg-violet-600 px-3 py-2 text-sm font-semibold text-white">
              Guardar
            </button>
          </div>
        </div>
      )}

      {!editando && !revisionRequerida && (
        <div className="mt-3 flex flex-wrap gap-2">
          {!activa ? (
            <button
              type="button"
              onClick={() => setEditando(true)}
              className="rounded-xl bg-violet-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-violet-500"
            >
              Marcar como gestante
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setEditando(true)}
                className="rounded-xl border border-violet-300 bg-white px-3 py-2 text-sm font-semibold text-violet-700"
              >
                Cambiar fecha
              </button>
              <button
                type="button"
                onClick={terminar}
                className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-3 py-2 text-sm font-semibold text-white"
              >
                <Check className="size-4" /> Gestación terminada
              </button>
            </>
          )}
        </div>
      )}
    </section>
  )
}
