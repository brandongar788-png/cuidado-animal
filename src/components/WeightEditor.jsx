import { useState } from 'react'
import { motion } from 'framer-motion'
import { Scale, Pencil } from 'lucide-react'
import WeightInput from './WeightInput'
import { parsePeso, pesoMaximo, redondearPeso } from '../utils/weight'

/** Muestra el peso del animal y permite cambiarlo escribiéndolo directamente. */
export default function WeightEditor({ animal, onUpdate }) {
  const [editando, setEditando] = useState(false)
  const [texto, setTexto] = useState('')
  const [error, setError] = useState('')
  const maximo = pesoMaximo(animal.especie)

  const abrir = () => {
    // Mostramos el peso actual con coma decimal, como se escribe aquí
    setTexto(String(animal.pesoKg ?? '').replace('.', ','))
    setError('')
    setEditando(true)
  }

  const guardar = () => {
    const peso = parsePeso(texto)
    if (peso === null || peso <= 0 || peso > maximo) {
      setError(`Escribe un peso mayor que 0 y hasta ${maximo} kg`)
      return
    }
    onUpdate(animal.id, { pesoKg: redondearPeso(peso) })
    setEditando(false)
  }

  return (
    <div className="rounded-2xl bg-stone-50 p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-xs text-stone-500">
          <Scale className="size-3.5" /> {animal.especie === 'pez' ? 'Peso del lote' : 'Peso'}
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
        <p className="text-lg font-bold text-stone-900">{animal.pesoKg ? animal.pesoKg + ' kg' : 'Sin peso'}</p>
      ) : (
        <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="mt-2 flex flex-col gap-2">
          <WeightInput value={texto} onChange={setTexto} paso={animal.especie === 'pez' ? 5 : 1} max={maximo} autoFocus />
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
