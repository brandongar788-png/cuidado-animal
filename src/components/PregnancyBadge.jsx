import { Baby } from 'lucide-react'
import { getPregnancyStatus, PREGNANCY_STYLES } from '../utils/pregnancy'

/** Etiqueta de prioridad para animales gestantes: "Prioridad · Parto en 13 días". */
export default function PregnancyBadge({ animal, className = '' }) {
  const estado = getPregnancyStatus(animal)
  if (!estado) return null
  const estilo = PREGNANCY_STYLES[estado.estado]
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${estilo.badge} ${className}`}>
      <Baby className="size-3.5" />
      Prioridad · {estado.label}
    </span>
  )
}
