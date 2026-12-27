import { motion } from 'framer-motion'
import { Plus, Syringe, ChevronRight, CircleCheck, PawPrint, Baby, Fish } from 'lucide-react'
import { SPECIES, getSpecies, getFishStageLabel , getSpeciesDisplayLabel } from '../data/species'
import { getVaccineStatus } from '../utils/vaccines'
import { formatDate } from '../utils/dates'
import { getPregnantAnimals, PREGNANCY_STYLES } from '../utils/pregnancy'
import { getFishInfo, fishHarvestLabel } from '../utils/fish'
import AnimalPhoto from '../components/AnimalPhoto'

// Animación de entrada escalonada
const contenedor = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
}
const item = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 26 } },
}

/** Pantalla de inicio: prioridades de gestación, resumen por especie y alertas de vacunas. */
export default function Dashboard({ animals, onAddAnimal, onOpenAnimal, onGoToCalendar, onFilterSpecies }) {
  // Alertas de vacunas: vencidas primero, luego próximas
  const alertas = animals
    .map((animal) => ({ animal, estado: getVaccineStatus(animal) }))
    .filter(({ estado }) => estado.estado === 'vencida' || estado.estado === 'proxima')
    .sort((a, b) => a.estado.dias - b.estado.dias)

  // Animales gestantes, del parto más cercano al más lejano
  const gestantes = getPregnantAnimals(animals)

  // Los lotes de peces (estanques) se cuentan aparte de los animales individuales
  const estanques = animals.filter((a) => a.especie === 'pez').length
  const otros = animals.length - estanques
  const soloPeces = animals.length > 0 && otros === 0 && estanques > 0
  const especiesPresentes = [...new Set(animals.map((a) => a.especie))]
  const unicaEspecie = especiesPresentes.length === 1 ? getSpecies(especiesPresentes[0]) : null

  const tituloResumen =
    animals.length === 0
      ? 'Sin animales registrados'
      : soloPeces
        ? `Tienes ${estanques} ${estanques === 1 ? 'estanque de peces' : 'estanques de peces'}`
        : unicaEspecie && unicaEspecie.id !== 'otra'
          ? `Tienes ${otros} ${otros === 1 ? unicaEspecie.label.toLowerCase() : unicaEspecie.plural.toLowerCase()}`
          : `Tienes ${otros} ${otros === 1 ? 'animal' : 'animales'}${estanques > 0 ? ' · ' + estanques + (estanques === 1 ? ' estanque' : ' estanques') : ''}`

  // Lotes de peces listos o próximos a cosechar (30 días o menos)
  const cosechas = animals
    .map((animal) => ({ animal, info: getFishInfo(animal) }))
    .filter(({ info }) => info && info.diasRestantes <= 30)
    .sort((a, b) => a.info.diasRestantes - b.info.diasRestantes)

  return (
    <motion.div variants={contenedor} initial="hidden" animate="show" className="flex flex-col gap-6">
      {/* Saludo y botón principal */}
      <motion.section
        variants={item}
        className="flex flex-col gap-4 rounded-3xl bg-gradient-to-br from-emerald-700 to-emerald-800 p-5 text-white shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-7"
      >
        <div>
          <p className="text-sm text-emerald-100">Bienvenido a tu finca</p>
          <h1 className="text-2xl font-bold sm:text-3xl">{tituloResumen}</h1>
          <p className="mt-1 text-sm text-emerald-100">
            {animals.length === 0
              ? 'Registra tu primer animal o estanque para comenzar'
              : soloPeces
                ? 'Estanques activos en seguimiento de etapa y alimentación 🐟'
                : alertas.length === 0
                  ? 'Todas las vacunas están al día 🎉'
                  : `${alertas.length} ${alertas.length === 1 ? 'vacuna necesita' : 'vacunas necesitan'} tu atención`}
            {gestantes.length > 0 && ` · ${gestantes.length} en gestación`}
          </p>
        </div>
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.96 }}
          type="button"
          onClick={onAddAnimal}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-bold text-emerald-800 shadow-sm"
        >
          <Plus className="size-5" />
          Registrar animal
        </motion.button>
      </motion.section>

      {/* PRIORIDAD: gestación y partos. Va arriba, pero no oculta el resto de la información. */}
      {gestantes.length > 0 && (
        <motion.section variants={item} className="rounded-3xl border border-violet-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-lg font-bold text-stone-900">
              <Baby className="size-5 text-violet-600" /> Prioridad: gestación y partos
            </h2>
            <button
              type="button"
              onClick={onGoToCalendar}
              className="inline-flex items-center gap-1 text-sm font-semibold text-violet-700 hover:underline"
            >
              Ver en calendario <ChevronRight className="size-4" />
            </button>
          </div>
          <ul className="flex flex-col gap-2">
            {gestantes.map(({ animal, gestacion }) => {
              const estilo = PREGNANCY_STYLES[gestacion.estado]
              return (
                <motion.li key={animal.id} layout>
                  <button
                    type="button"
                    onClick={() => onOpenAnimal(animal)}
                    className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition hover:brightness-95 ${estilo.caja}`}
                  >
                    <AnimalPhoto animal={animal} className="size-11 shrink-0 rounded-xl [&>span]:text-2xl" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-stone-900">
                        {animal.nombre}{' '}
                        <span className="font-normal text-stone-500">· {gestacion.hembra}</span>
                      </span>
                      <span className="block text-xs text-stone-500">Parto aproximado: {formatDate(gestacion.fechaParto)}</span>
                      <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-white">
                        <motion.span
                          className={`block h-full rounded-full ${estilo.barra}`}
                          initial={{ width: 0 }}
                          animate={{ width: `${gestacion.progreso}%` }}
                          transition={{ duration: 0.8 }}
                        />
                      </span>
                    </span>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${estilo.badge}`}>
                      {gestacion.label}
                    </span>
                  </button>
                </motion.li>
              )
            })}
          </ul>
          <p className="mt-3 text-xs text-stone-400">Los demás animales siguen abajo con sus vacunas y cuidados.</p>
        </motion.section>
      )}

      {/* Resumen por especie */}
      <section>
        <h2 className="mb-3 text-lg font-bold text-stone-900">Animales por especie</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {SPECIES.map((especie) => {
            const total = animals.filter((a) => a.especie === especie.id).length
            return (
              <motion.button
                key={especie.id}
                variants={item}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => onFilterSpecies(especie.id)}
                className="flex items-center gap-3 rounded-3xl border border-stone-200 bg-white p-4 text-left shadow-sm transition-shadow hover:shadow-md"
              >
                <span className={`grid size-12 shrink-0 place-items-center rounded-2xl text-2xl ${especie.accent}`}>{especie.emoji}</span>
                <span>
                  <motion.span
                    key={total}
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="block text-2xl font-bold text-stone-900"
                  >
                    {total}
                  </motion.span>
                  <span className="text-sm text-stone-500">{especie.plural}</span>
                </span>
              </motion.button>
            )
          })}
        </div>
      </section>

      {/* Cosechas de peces próximas */}
      {cosechas.length > 0 && (
        <motion.section variants={item} className="rounded-3xl border border-cyan-200 bg-white p-5 shadow-sm">
          <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-stone-900">
            <Fish className="size-5 text-cyan-700" /> Cosechas de peces próximas
          </h2>
          <ul className="flex flex-col gap-2">
            {cosechas.map(({ animal, info }) => (
              <li key={animal.id}>
                <button
                  type="button"
                  onClick={() => onOpenAnimal(animal)}
                  className="flex w-full items-center gap-3 rounded-2xl bg-cyan-50 p-3 text-left transition hover:brightness-95"
                >
                  <AnimalPhoto animal={animal} className="size-11 shrink-0 rounded-xl [&>span]:text-2xl" />
                  <span className="flex-1">
                    <span className="block font-semibold text-stone-900">{animal.nombre}</span>
                    <span className="block text-xs text-stone-500">
                      {getFishStageLabel(info.etapa)} · salida estimada {formatDate(info.fechaSalida)}
                    </span>
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      info.listoParaCosecha ? 'bg-emerald-100 text-emerald-800' : 'bg-cyan-100 text-cyan-800'
                    }`}
                  >
                    {fishHarvestLabel(info)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </motion.section>
      )}

      {/* Alertas de vacunas de todos los animales */}
      <motion.section variants={item} className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-lg font-bold text-stone-900">
            <Syringe className="size-5 text-emerald-700" /> Alertas de vacunas
          </h2>
          <button
            type="button"
            onClick={onGoToCalendar}
            className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:underline"
          >
            Ver calendario <ChevronRight className="size-4" />
          </button>
        </div>

        {alertas.length === 0 ? (
          <div className="flex items-center gap-3 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-800">
            <CircleCheck className="size-5" />
            No hay vacunas vencidas ni próximas en los siguientes días.
          </div>
        ) : (
          <ul className="flex flex-col gap-2">
            {alertas.map(({ animal, estado }) => {
              const vencida = estado.estado === 'vencida'
              return (
                <motion.li key={animal.id} layout>
                  <button
                    type="button"
                    onClick={() => onOpenAnimal(animal)}
                    className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left transition hover:brightness-95 ${
                      vencida ? 'bg-rose-50' : 'bg-amber-50'
                    }`}
                  >
                    <AnimalPhoto animal={animal} className="size-11 shrink-0 rounded-xl [&>span]:text-2xl" />
                    <span className="flex-1">
                      <span className="block font-semibold text-stone-900">
                        {animal.nombre} <span className="font-normal text-stone-500">· {getSpeciesDisplayLabel(animal)}</span>
                      </span>
                      <span className="block text-xs text-stone-500">
                        {animal.vacunas?.nombreVacuna || 'Vacuna'} · {formatDate(animal.vacunas?.proximaVacuna)}
                      </span>
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        vencida ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {estado.label}
                    </span>
                  </button>
                </motion.li>
              )
            })}
          </ul>
        )}
      </motion.section>

      {animals.length === 0 && (
        <div className="flex flex-col items-center gap-2 rounded-3xl border border-dashed border-stone-300 p-8 text-center text-stone-500">
          <PawPrint className="size-8" />
          <p>Todavía no hay animales registrados. ¡Registra el primero!</p>
        </div>
      )}
    </motion.div>
  )
}
