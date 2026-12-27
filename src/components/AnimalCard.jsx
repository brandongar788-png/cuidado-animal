import { motion } from 'framer-motion'
import { Scale, Fish } from 'lucide-react'
import AnimalPhoto from './AnimalPhoto'
import VaccineBadge from './VaccineBadge'
import SexBadge from './SexBadge'
import PregnancyBadge from './PregnancyBadge'
import { getSpecies, getPurposeLabel, getPigStageAny, getFishStageLabel , getSpeciesDisplayLabel } from '../data/species'
import { getPregnancyStatus } from '../utils/pregnancy'
import { getFishInfo } from '../utils/fish'
import { formatAge } from '../utils/age'

/** Tarjeta resumida de un animal. Al hacer clic se abre su detalle. */
export default function AnimalCard({ animal, onClick }) {
  const especie = getSpecies(animal.especie)
  const gestante = Boolean(getPregnancyStatus(animal))
  const pez = getFishInfo(animal)
  const etapaCerdo = animal.especie === 'cerdo' ? getPigStageAny(animal.etapa) : null

  return (
    <motion.button
      type="button"
      onClick={() => onClick?.(animal)}
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 300, damping: 26 }}
      className={`group flex w-full flex-col overflow-hidden rounded-3xl border bg-white text-left shadow-sm transition-shadow hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
        gestante ? 'border-violet-300 ring-2 ring-violet-100' : 'border-stone-200'
      }`}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        <AnimalPhoto animal={animal} className="h-full w-full transition-transform duration-500 group-hover:scale-105" />
        <VaccineBadge animal={animal} className="absolute right-3 top-3 shadow-sm" />
        {gestante && <PregnancyBadge animal={animal} className="absolute bottom-3 left-3 shadow-sm" />}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-lg font-bold text-stone-900">{animal.nombre}</h3>
          <span className="inline-flex items-center gap-1 text-sm text-stone-500">
            <Scale className="size-4" />
            {animal.pesoKg ? animal.pesoKg + ' kg' : 'Sin peso'}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${especie.accent}`}>
            {especie.emoji} {getSpeciesDisplayLabel(animal)}
          </span>
          <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-600">
            {getPurposeLabel(animal.especie, animal.proposito)}
          </span>
          <SexBadge animal={animal} />
          {animal.chapeta && (
            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800">Arete: {animal.chapeta}</span>
          )}
          {formatAge(animal.edad) && (
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800">Edad: {formatAge(animal.edad)}</span>
          )}
          {animal.raza && (
            <span className="rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-medium text-violet-700">
              {animal.especie === 'pez' ? 'Variedad' : 'Raza'}: {animal.raza}
            </span>
          )}
          {etapaCerdo && (
            <span className="rounded-full bg-pink-50 px-2.5 py-0.5 text-xs font-medium text-pink-700">{etapaCerdo.label}</span>
          )}
        </div>
        {pez && (
          <p className="flex items-center gap-1.5 text-xs text-cyan-700">
            <Fish className="size-3.5" />
            {getFishStageLabel(pez.etapa)} ·{' '}
            {pez.listoParaCosecha ? 'listo para cosechar' : `cosecha en ${pez.diasRestantes} días`}
          </p>
        )}
      </div>
    </motion.button>
  )
}
