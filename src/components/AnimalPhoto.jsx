import { getSpecies, getAnimalEmoji } from '../data/species'

/** Muestra la foto del animal o, si no tiene, el emoji de su especie. */
export default function AnimalPhoto({ animal, className = '' }) {
  const especie = getSpecies(animal.especie)

  if (animal.fotoUrl) {
    return <img src={animal.fotoUrl} alt={`Foto de ${animal.nombre}`} className={`object-cover ${className}`} loading="lazy" />
  }

  return (
    <div
      role="img"
      aria-label={`${especie.label} sin foto`}
      className={`grid place-items-center bg-gradient-to-br from-stone-100 to-emerald-50 ${className}`}
    >
      <span className="text-5xl drop-shadow-sm">{getAnimalEmoji(animal)}</span>
    </div>
  )
}
