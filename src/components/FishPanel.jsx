import { motion } from 'framer-motion'
import { Fish, CalendarClock } from 'lucide-react'
import { formatDate } from '../utils/dates'
import { getFishInfo, fishHarvestLabel } from '../utils/fish'
import { FISH_STAGES, getFishStageLabel } from '../data/species'

/** Sección de piscicultura en el detalle: siembra, etapa actual y cosecha estimada. */
export default function FishPanel({ animal }) {
  if (animal.especie !== 'pez') return null
  const info = getFishInfo(animal)

  if (!info) {
    return <p className="rounded-2xl bg-cyan-50 p-3 text-sm text-cyan-900">Este lote no tiene fecha de ingreso registrada.</p>
  }

  const indiceActual = FISH_STAGES.findIndex((e) => e.id === info.etapa)

  return (
    <section className="rounded-2xl border border-cyan-200 bg-cyan-50 p-4">
      <h3 className="flex items-center gap-2 text-sm font-bold text-stone-900">
        <Fish className="size-4 text-cyan-700" /> Cultivo de peces
      </h3>
      <div className="mt-3 grid grid-cols-2 gap-2 text-sm text-stone-700">
        <p>
          <span className="block text-xs text-stone-500">Fecha de ingreso</span>
          <strong>{formatDate(info.fechaIngreso)}</strong>
        </p>
        <p>
          <span className="block text-xs text-stone-500">Salida estimada (cosecha)</span>
          <strong>{formatDate(info.fechaSalida)}</strong>
        </p>
        <p>
          <span className="block text-xs text-stone-500">Días de cultivo</span>
          <strong>
            {info.diasDesdeSiembra} de ~{info.diasCultivo}
          </strong>
        </p>
        <p>
          <span className="block text-xs text-stone-500">Etapa actual</span>
          <strong>{getFishStageLabel(info.etapa)}</strong>
        </p>
      </div>

      {/* Etapas del cultivo */}
      <ol className="mt-3 grid grid-cols-4 gap-1">
        {FISH_STAGES.map((etapa, i) => (
          <li key={etapa.id} className="flex flex-col gap-1">
            <span className={`h-2 rounded-full ${i <= indiceActual ? 'bg-cyan-600' : 'bg-white'}`} />
            <span className={`text-center text-[10px] ${i === indiceActual ? 'font-bold text-cyan-800' : 'text-stone-500'}`}>
              {etapa.label}
            </span>
          </li>
        ))}
      </ol>

      <p
        className={`mt-3 flex items-center gap-1.5 text-sm font-semibold ${info.listoParaCosecha ? 'text-emerald-700' : 'text-cyan-800'}`}
      >
        <CalendarClock className="size-4" />
        {fishHarvestLabel(info)}
      </p>
      <p className="mt-1 text-xs text-stone-500">Temperatura ideal del agua: {info.temperatura}. Las fechas son aproximadas.</p>
    </section>
  )
}
