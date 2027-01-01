import SexSelector from './SexSelector'
import { ajustarPorSexo } from '../data/species'

/** Permite cambiar el sexo del animal desde su detalle. */
export default function SexEditor({ animal, onUpdate, onGestacionApagada }) {
  const cambiar = (sexo) => {
    if (sexo === (animal.sexo ?? '')) return
    const cambios = { sexo }
    // Mantiene el propósito coherente con el sexo (ej: Lechera -> Toro padrote, Toro padrote -> Cría)
    Object.assign(cambios, ajustarPorSexo({ ...animal, sexo }))
    // Si deja de ser hembra se apaga la gestación, pero conservamos la fecha de monta
    // por si el toque fue accidental (se puede deshacer)
    const apagarGestacion = sexo !== 'hembra' && Boolean(animal.gestacion?.activa)
    if (apagarGestacion) {
      cambios.gestacion = { activa: false, fechaMonta: animal.gestacion.fechaMonta ?? '' }
    }
    onUpdate(animal.id, cambios)
    if (apagarGestacion) onGestacionApagada?.(animal.id, animal.gestacion.fechaMonta ?? "", animal)
  }

  return (
    <div className="rounded-2xl border border-stone-200 p-3">
      <p className="mb-2 text-sm font-semibold text-stone-700">Sexo</p>
      <SexSelector especie={animal.especie} value={animal.sexo ?? ''} onChange={cambiar} incluirSinEspecificar />
    </div>
  )
}
