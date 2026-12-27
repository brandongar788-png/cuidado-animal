import { getSexLabel, SEX_STYLES, SEX_SYMBOLS } from '../utils/sex'

/** Etiqueta con el sexo del animal: ♀ Hembra, ♂ Macho o ⚥ Lote mixto. */
export default function SexBadge({ animal, className = '' }) {
  const sexo = animal.sexo ?? ''
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${SEX_STYLES[sexo] ?? SEX_STYLES['']} ${className}`}>
      {SEX_SYMBOLS[sexo] && <span aria-hidden="true">{SEX_SYMBOLS[sexo]}</span>}
      {getSexLabel(animal)}
    </span>
  )
}
