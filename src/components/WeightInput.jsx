import { Minus, Plus } from 'lucide-react'
import { esPesoParcial, parsePeso, redondearPeso } from '../utils/weight'

/**
 * Campo para escribir el peso directamente, con botones − y + para ajustes rápidos.
 * El valor se maneja como texto para que se pueda borrar todo o escribir "12," sin que el campo cambie solo.
 *
 * Props:
 * - value: texto actual
 * - onChange: recibe el nuevo texto
 * - paso: cuánto suman o restan los botones (por defecto 1 kg)
 * - max: peso máximo
 */
export default function WeightInput({ value, onChange, paso = 1, max = 2000, id, placeholder = 'Ej: 450', autoFocus = false }) {
  const ajustar = (delta) => {
    const actual = parsePeso(value) ?? 0
    const nuevo = Math.min(max, Math.max(0, redondearPeso(actual + delta)))
    onChange(String(nuevo).replace('.', ','))
  }

  const escribir = (texto) => {
    // Solo aceptamos números y un separador decimal; lo demás se ignora
    if (esPesoParcial(texto)) onChange(texto)
  }

  const boton =
    'grid size-11 shrink-0 place-items-center rounded-xl border border-stone-300 bg-white text-stone-700 transition hover:bg-stone-100 active:scale-95'

  return (
    <div className="flex items-center gap-2">
      <button type="button" onClick={() => ajustar(-paso)} aria-label="Restar peso" className={boton}>
        <Minus className="size-4" />
      </button>

      <div className="relative flex-1">
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          autoFocus={autoFocus}
          value={value}
          onChange={(e) => escribir(e.target.value)}
          placeholder={placeholder}
          aria-label="Escribir peso directo (kg)"
          className="w-full rounded-xl border border-stone-300 bg-white py-2.5 pl-3 pr-10 text-center text-base font-semibold text-stone-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
        />
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-stone-400">kg</span>
      </div>

      <button type="button" onClick={() => ajustar(paso)} aria-label="Sumar peso" className={boton}>
        <Plus className="size-4" />
      </button>
    </div>
  )
}
