import { useState } from 'react'
import { motion } from 'framer-motion'
import { Cake, Pencil } from 'lucide-react'
import { ageToInput, formatAge, parseAgeInput } from '../utils/age'

/** Muestra la edad del animal y permite cambiarla o borrarla. */
export default function AgeEditor({ animal, onUpdate }) {
  const [editando, setEditando] = useState(false)
  const [texto, setTexto] = useState('')
  const [unidad, setUnidad] = useState('meses')
  const [error, setError] = useState('')

  const abrir = () => {
    setTexto(ageToInput(animal.edad))
    setUnidad(animal.edad?.unidad === 'anos' ? 'anos' : 'meses')
    setError('')
    setEditando(true)
  }

  const guardar = () => {
    const r = parseAgeInput(texto, unidad)
    if (r.error) {
      setError(r.error)
      return
    }
    onUpdate(animal.id, { edad: r.edad })
    setEditando(false)
  }

  return (
    <div className="rounded-2xl bg-stone-50 p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-xs text-stone-500">
          <Cake className="size-3.5" /> Edad
        </p>
        {!editando && (
          <button
            type="button"
            onClick={abrir}
            className="inline-flex items-center gap-1 rounded-lg px-1.5 py-0.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
          >
            <Pencil className="size-3" /> Cambiar
          </button>
        )}
      </div>

      {!editando ? (
        <p className="text-lg font-bold text-stone-900">{formatAge(animal.edad) || 'Sin registro'}</p>
      ) : (
        <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="mt-2 flex flex-col gap-2">
          <div className="flex gap-2">
            <input
              type="text"
              inputMode="decimal"
              aria-label="Edad"
              value={texto}
              autoFocus
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Ej: 18"
              className="w-full min-w-0 rounded-lg border border-stone-300 bg-white px-2 py-1.5 text-sm outline-none focus:border-emerald-500"
            />
            <select
              aria-label="Unidad de la edad"
              value={unidad}
              onChange={(e) => setUnidad(e.target.value)}
              className="rounded-lg border border-stone-300 bg-white px-2 py-1.5 text-sm outline-none focus:border-emerald-500"
            >
              <option value="meses">Meses</option>
              <option value="anos">Años</option>
            </select>
          </div>
          <p className="text-[11px] text-stone-400">Déjalo vacío para quitar la edad.</p>
          {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setEditando(false)}
              className="flex-1 rounded-lg border border-stone-300 bg-white px-2 py-1.5 text-xs font-semibold text-stone-700"
            >
              Cancelar
            </button>
            <button type="button" onClick={guardar} className="flex-1 rounded-lg bg-emerald-700 px-2 py-1.5 text-xs font-semibold text-white">
              Guardar
            </button>
          </div>
        </motion.div>
      )}
    </div>
  )
}
