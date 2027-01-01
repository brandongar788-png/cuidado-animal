import { useState } from 'react'
import { Syringe } from 'lucide-react'
import { parseISODate, toISODate, today, addDays } from '../utils/dates'

const inputClass =
  'w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100'

/** Registrar una vacuna aplicada: fecha (hoy por defecto, nunca futura), nombre y nota opcionales. */
export default function VaccineApply({ animal, onUpdate, onAviso }) {
  const [abierto, setAbierto] = useState(false)
  const [fecha, setFecha] = useState(toISODate(today()))
  const [nombre, setNombre] = useState('')
  const [nota, setNota] = useState('')
  const [proxima, setProxima] = useState('')
  const [error, setError] = useState('')
  const [confirmarDuplicada, setConfirmarDuplicada] = useState(false)

  const abrir = () => {
    setFecha(toISODate(today()))
    setNombre(animal.vacunas?.nombreVacuna ?? '')
    setNota('')
    setProxima('')
    setError('')
    setConfirmarDuplicada(false)
    setAbierto(true)
  }

  const guardar = () => {
    const hoy = toISODate(today())
    if (!parseISODate(fecha)) return setError('Escribe la fecha en que se aplicó la vacuna')
    if (fecha > hoy) return setError('La fecha de la vacuna no puede ser futura')
    if (proxima && !parseISODate(proxima)) return setError('La próxima dosis no es una fecha válida')
    if (proxima && proxima <= fecha) return setError('La próxima dosis debe ser después de la fecha aplicada')

    // Si ya hay una vacuna igual (misma fecha y mismo nombre), pedimos confirmación
    const nombreNuevo = nombre.trim().toLowerCase()
    const repetida = (animal.historialVacunas ?? []).some(
      (h) => h.fecha === fecha && (h.nombre ?? '').trim().toLowerCase() === nombreNuevo,
    )
    if (repetida && !confirmarDuplicada) {
      setConfirmarDuplicada(true)
      return
    }

    const v = animal.vacunas ?? {}
    const historial = [...(animal.historialVacunas ?? [])]
    historial.push({ fecha, nombre: nombre.trim().slice(0, 60), nota: nota.trim().slice(0, 200) })

    // La "última vacuna" es la más reciente del historial
    const esLaMasReciente = !v.ultimaVacuna || fecha >= v.ultimaVacuna
    const cambios = {
      historialVacunas: historial,
      vacunas: {
        nombreVacuna: esLaMasReciente ? nombre.trim().slice(0, 60) || v.nombreVacuna || '' : v.nombreVacuna,
        ultimaVacuna: esLaMasReciente ? fecha : v.ultimaVacuna,
        // R3-3: al confirmar un duplicado sin escribir próxima dosis, conservamos la próxima dosis que ya tenía
        proximaVacuna:
          proxima || (repetida && v.proximaVacuna ? v.proximaVacuna : esLaMasReciente ? addDays(fecha, 182) : v.proximaVacuna) || '',
      },
    }
    if (onUpdate(animal.id, cambios) === false) return setError('No se pudo guardar la vacuna.')
    setAbierto(false)
    onAviso?.('Vacuna de ' + animal.nombre + ' registrada ✅')
  }

  if (!abierto) {
    return (
      <button
        type="button"
        onClick={abrir}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-800 ring-1 ring-emerald-200 transition hover:bg-emerald-100"
      >
        <Syringe className="size-4" /> Registrar vacuna aplicada
      </button>
    )
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-emerald-50 p-3">
      <p className="text-sm font-semibold text-emerald-900">Registrar vacuna aplicada</p>
      <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
        <label className="flex flex-col gap-1 text-xs font-medium text-stone-700">
          Fecha de aplicación
          <input type="date" className={inputClass} value={fecha} max={toISODate(today())} onChange={(e) => { setFecha(e.target.value); setConfirmarDuplicada(false) }} />
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-stone-700">
          Próxima dosis (opcional)
          <input type="date" className={inputClass} value={proxima} onChange={(e) => setProxima(e.target.value)} />
        </label>
      </div>
      <label className="flex flex-col gap-1 text-xs font-medium text-stone-700">
        Vacuna (opcional)
        <input className={inputClass} value={nombre} maxLength={60} onChange={(e) => { setNombre(e.target.value); setConfirmarDuplicada(false) }} placeholder="Ej: Fiebre aftosa" />
      </label>
      <label className="flex flex-col gap-1 text-xs font-medium text-stone-700">
        Nota (opcional)
        <input className={inputClass} value={nota} maxLength={200} onChange={(e) => setNota(e.target.value)} placeholder="Ej: Dosis de refuerzo" />
      </label>
      {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
      {confirmarDuplicada && (
        <p role="alert" className="rounded-lg bg-amber-100 px-3 py-2 text-xs font-medium text-amber-900">
          Ya hay una vacuna registrada con esa fecha y ese nombre. Si es otra aplicación, pulsa "Guardar de todos modos".
        </p>
      )}
      <div className="flex gap-2">
        <button type="button" onClick={() => setAbierto(false)} className="flex-1 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-stone-700 ring-1 ring-stone-200">
          Cancelar
        </button>
        <button type="button" onClick={guardar} className="flex-1 rounded-xl bg-emerald-700 px-3 py-2 text-sm font-semibold text-white">
          {confirmarDuplicada ? 'Guardar de todos modos' : 'Guardar vacuna'}
        </button>
      </div>
    </div>
  )
}
