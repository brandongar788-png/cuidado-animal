import { getSexOptions } from '../utils/sex'

/** Selector de sexo en forma de botones (Hembra / Macho, o las opciones de lote para peces). */
export default function SexSelector({ especie, value, onChange, incluirSinEspecificar = false }) {
  const opciones = [...getSexOptions(especie)]
  if (incluirSinEspecificar) opciones.push({ id: '', label: 'Sin especificar' })

  return (
    <div className="flex rounded-xl bg-stone-100 p-1" role="radiogroup" aria-label="Sexo">
      {opciones.map((o) => {
        const activo = (value ?? '') === o.id
        return (
          <button
            key={o.id || 'sin'}
            type="button"
            role="radio"
            aria-checked={activo}
            onClick={() => onChange(o.id)}
            className={`flex-1 rounded-lg px-2 py-2 text-sm font-semibold transition ${
              activo
                ? o.id === 'hembra'
                  ? 'bg-pink-500 text-white shadow-sm'
                  : o.id === 'macho'
                    ? 'bg-blue-500 text-white shadow-sm'
                    : 'bg-emerald-700 text-white shadow-sm'
                : 'text-stone-600 hover:bg-white'
            }`}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}
