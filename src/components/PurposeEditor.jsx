import { getPurposesFor, getPigStagesFor } from '../data/species'

/** Permite cambiar el propósito (o la etapa, en cerdos) desde el detalle del animal, según su sexo. */
export default function PurposeEditor({ animal, onUpdate }) {
  const esCerdo = animal.especie === 'cerdo'
  const opciones = esCerdo ? getPigStagesFor(animal.sexo) : getPurposesFor(animal.especie, animal.sexo)
  const valor = esCerdo ? animal.etapa : animal.proposito

  const cambiar = (id) => {
    if (id === valor) return
    onUpdate(animal.id, esCerdo ? { etapa: id } : { proposito: id })
  }

  return (
    <div className="rounded-2xl border border-stone-200 p-3">
      <label htmlFor="detalle-proposito" className="mb-2 block text-sm font-semibold text-stone-700">
        {esCerdo ? 'Etapa' : 'Propósito'}
      </label>
      <select
        id="detalle-proposito"
        value={valor ?? ''}
        onChange={(e) => cambiar(e.target.value)}
        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 outline-none focus:border-emerald-600"
      >
        {opciones.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  )
}
