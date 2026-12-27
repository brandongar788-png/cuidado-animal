import { getVaccineStatus, VACCINE_STYLES } from '../utils/vaccines'

/** Etiqueta de color con el estado de vacunación: al día, próxima o vencida. */
export default function VaccineBadge({ animal, className = '' }) {
  const { estado, label } = getVaccineStatus(animal)
  const estilo = VACCINE_STYLES[estado]
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${estilo.badge} ${className}`}
    >
      <span className={`size-1.5 rounded-full ${estilo.dot}`} />
      {estado === 'aldia' ? 'Al día' : label}
    </span>
  )
}
