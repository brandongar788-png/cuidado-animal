import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Wheat, Pill, Lightbulb, Droplets, TrendingUp, Scale, Dog, Fish, Percent, Clock, Package } from 'lucide-react'
import { SPECIES, PIG_STAGES, FISH_STAGES, getPurposesFor, getPigStagesFor, getSpecies, getPurposeLabel, getFishStageLabel , getSpeciesDisplayLabel } from '../data/species'
import { findFeedingGuide, DOG_FOOD_NEEDS } from '../data/feedingGuides'
import { getFishInfo } from '../utils/fish'
import { getPregnancyStatus } from '../utils/pregnancy'
import AnimalPhoto from '../components/AnimalPhoto'
import WeightInput from '../components/WeightInput'
import { parsePeso, pesoMaximo } from '../utils/weight'

const selectClass =
  'w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100'

/** Sugiere la necesidad de comida del perro según su propósito. */
function sugerirNecesidadPerro(animal) {
  if (animal?.proposito === 'pastoreo') return 'activo'
  return 'hogar'
}

/** Guía de alimentación por animal, especie, propósito, etapa o necesidad. */
export default function FeedingPage({ animals, selectedAnimalId, onSelectAnimalId }) {
  const [modo, setModo] = useState('animal')
  const [especie, setEspecie] = useState('vaca')
  const [proposito, setProposito] = useState('lechera')
  const [etapaCerdoManual, setEtapaCerdoManual] = useState('engorde')
  const [etapaPezManual, setEtapaPezManual] = useState('engorde')
  const [necesidadPerro, setNecesidadPerro] = useState('hogar')
  // Si el usuario eligió una necesidad a mano para un perro, la recordamos por animal
  const [necesidadManual, setNecesidadManual] = useState({})

  const animal = animals.find((a) => a.id === selectedAnimalId) ?? animals[0] ?? null

  // Datos según el modo elegido
  const especieActual = modo === 'animal' ? animal?.especie : especie
  const propositoActual = modo === 'animal' ? animal?.proposito : proposito
  // Peso escrito a mano para calcular el consumo. Si está vacío se usa el peso guardado del animal.
  const [pesoTexto, setPesoTexto] = useState('')
  const pesoEscrito = parsePeso(pesoTexto)
  const pesoGuardado = modo === 'animal' ? animal?.pesoKg : null
  const peso = pesoEscrito && pesoEscrito > 0 ? pesoEscrito : pesoGuardado

  // Etapa: en modo animal se toma del animal (en peces se calcula desde la fecha de siembra)
  let etapa = null
  if (especieActual === 'cerdo') {
    etapa = modo === 'animal' ? (animal?.etapa ?? (animal?.proposito === 'cria' ? 'reproductora' : 'engorde')) : etapaCerdoManual
    // Si la cerda está gestante, usamos la guía de reproductora
    if (modo === 'animal' && animal && getPregnancyStatus(animal)) etapa = 'reproductora'
  }
  if (especieActual === 'pez') {
    etapa = modo === 'animal' ? (getFishInfo(animal)?.etapa ?? 'engorde') : etapaPezManual
  }

  const guia = especieActual ? findFeedingGuide(especieActual, propositoActual, etapa) : null

  const cambiarEspecie = (nueva) => {
    setEspecie(nueva)
    setProposito(getPurposesFor(nueva, '')[0]?.id ?? '')
  }

  const elegirAnimal = (a) => {
    onSelectAnimalId(a.id)
  }

  // En "Mis animales" la necesidad sale del propósito del perro (pastoreo = activo), venga de donde venga;
  // si el usuario eligió otra a mano para ese perro, se respeta. En "Elegir especie" se usa la elegida.
  const necesidadMostrada =
    modo === 'animal' && animal
      ? (necesidadManual[animal.id] ?? sugerirNecesidadPerro(animal))
      : necesidadPerro
  const cambiarNecesidad = (id) => {
    if (modo === 'animal' && animal) setNecesidadManual((prev) => ({ ...prev, [animal.id]: id }))
    else setNecesidadPerro(id)
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Alimentación</h1>
        <p className="text-sm text-stone-500">Recomendaciones según la especie, el propósito, la etapa y el peso.</p>
      </div>

      {/* Selector de modo */}
      <div className="flex rounded-2xl bg-stone-200/70 p-1">
        {[
          { id: 'animal', label: 'Mis animales' },
          { id: 'manual', label: 'Elegir especie' },
        ].map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setModo(m.id)}
            className={`relative flex-1 rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${
              modo === m.id ? 'text-emerald-800' : 'text-stone-600'
            }`}
          >
            {modo === m.id && (
              <motion.span
                layoutId="modo-alimentacion"
                className="absolute inset-0 rounded-xl bg-white shadow-sm"
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              />
            )}
            <span className="relative">{m.label}</span>
          </button>
        ))}
      </div>

      {modo === 'animal' ? (
        animals.length === 0 ? (
          <p className="rounded-2xl bg-white p-4 text-sm text-stone-500 ring-1 ring-stone-200">
            Todavía no tienes animales registrados. Usa “Elegir especie”.
          </p>
        ) : (
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
            {animals.map((a) => {
              const activo = a.id === animal?.id
              return (
                <motion.button
                  key={a.id}
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  onClick={() => elegirAnimal(a)}
                  className={`flex shrink-0 items-center gap-2 rounded-2xl py-1.5 pl-1.5 pr-4 text-sm font-medium transition ${
                    activo ? 'bg-emerald-700 text-white shadow-sm' : 'bg-white text-stone-700 ring-1 ring-stone-200'
                  }`}
                >
                  <AnimalPhoto animal={a} className="size-9 rounded-xl [&>span]:text-xl" />
                  <span className="text-left">
                    <span className="block leading-tight">{a.nombre}</span>
                    <span className={`block text-xs ${activo ? 'text-emerald-100' : 'text-stone-400'}`}>
                      {getSpeciesDisplayLabel(a)} · {getPurposeLabel(a.especie, a.proposito)}
                    </span>
                  </span>
                </motion.button>
              )
            })}
          </div>
        )
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1.5 text-sm font-medium text-stone-700">
            Especie
            <select className={selectClass} value={especie} onChange={(e) => cambiarEspecie(e.target.value)}>
              {SPECIES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.emoji} {s.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium text-stone-700">
            {especie === 'pez' ? 'Tipo de pez' : especie === 'caballo' ? 'Tipo / uso' : 'Propósito'}
            <select className={selectClass} value={proposito} onChange={(e) => setProposito(e.target.value)}>
              {[...getPurposesFor(especie, 'hembra'), ...getPurposesFor(especie, 'macho').filter((m) => !getPurposesFor(especie, 'hembra').some((h) => h.id === m.id))].map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}

      {/* Selector de etapa: cerdos */}
      {especieActual === 'cerdo' && (
        <SelectorEtapas
          titulo="Etapa del cerdo"
          opciones={[...PIG_STAGES, ...getPigStagesFor('macho').filter((e) => e.id === 'verraco')].map((e) => ({ id: e.id, label: e.label }))}
          valor={etapa}
          onChange={(v) => {
            // En modo animal solo cambiamos la vista; no modificamos el animal guardado
            if (modo === 'manual') setEtapaCerdoManual(v)
          }}
          soloLectura={modo === 'animal'}
          nota={modo === 'animal' ? 'Se toma de la ficha del cerdo.' : ''}
          color="pink"
        />
      )}

      {/* Selector de etapa: peces */}
      {especieActual === 'pez' && (
        <SelectorEtapas
          titulo="Etapa del pez"
          opciones={FISH_STAGES}
          valor={modo === 'manual' ? etapaPezManual : etapa}
          onChange={setEtapaPezManual}
          soloLectura={modo === 'animal'}
          nota={modo === 'animal' ? 'Se calcula con la fecha de ingreso.' : ''}
          color="cyan"
        />
      )}

      {/* Peso directo para calcular la ración */}
      <div className="rounded-2xl border border-stone-200 bg-white p-4">
        <label className="mb-2 block text-sm font-medium text-stone-700">
          Escribir peso directo (kg){' '}
          <span className="font-normal text-stone-400">
            {pesoGuardado ? `· si lo dejas vacío se usa el peso guardado: ${pesoGuardado} kg` : '· opcional, para calcular el consumo'}
          </span>
        </label>
        <WeightInput
          value={pesoTexto}
          onChange={setPesoTexto}
          paso={especieActual === 'pez' ? 5 : 1}
          max={pesoMaximo(especieActual)}
          placeholder={pesoGuardado ? String(pesoGuardado).replace('.', ',') : 'Ej: 450,5'}
        />
      </div>

      {/* Guía */}
      <AnimatePresence mode="wait">
        {guia ? (
          <motion.div
            key={`${guia.id}-${modo}-${animal?.id ?? ''}-${etapa ?? ''}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="flex flex-col gap-4"
          >
            <GuideView guia={guia} peso={peso} animal={modo === 'animal' ? animal : null} proposito={propositoActual} etapa={etapa} />
            {especieActual === 'perro' && (
              <DogBrands necesidad={necesidadMostrada} onChange={cambiarNecesidad} />
            )}
          </motion.div>
        ) : (
          <motion.p
            key="vacio"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-3xl border border-dashed border-stone-300 p-8 text-center text-sm text-stone-500"
          >
            Elige un animal para ver su guía de alimentación.
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

function SelectorEtapas({ titulo, opciones, valor, onChange, soloLectura, nota, color }) {
  const activoClase = color === 'cyan' ? 'bg-cyan-600 text-white' : 'bg-pink-600 text-white'
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-medium text-stone-700">
        {titulo} {nota && <span className="font-normal text-stone-400">· {nota}</span>}
      </p>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
        {opciones.map((o) => (
          <button
            key={o.id}
            type="button"
            disabled={soloLectura}
            onClick={() => onChange(o.id)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition disabled:cursor-default ${
              valor === o.id ? activoClase : 'bg-white text-stone-600 ring-1 ring-stone-200 hover:bg-stone-100'
            } ${soloLectura && valor !== o.id ? 'opacity-60' : ''}`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}

function GuideView({ guia, peso, animal, proposito, etapa }) {
  const especie = getSpecies(guia.especie)
  const consumo =
    peso && guia.consumoPctPeso
      ? {
          min: ((peso * guia.consumoPctPeso.min) / 100).toFixed(1),
          max: ((peso * guia.consumoPctPeso.max) / 100).toFixed(1),
        }
      : null
  const esPez = guia.especie === 'pez'
  const etapaPez = esPez ? getFishStageLabel(etapa) : ''

  return (
    <>
      <section className="rounded-3xl bg-gradient-to-br from-emerald-700 to-emerald-800 p-5 text-white shadow-sm">
        <p className="text-sm text-emerald-100">
          {animal ? `Plan para ${animal.nombre}` : 'Plan general'} · {especie.label}
          {!esPez && ` · ${getPurposeLabel(guia.especie, proposito)}`}
          {animal?.raza ? ` · ${animal.raza}` : ''}
        </p>
        <h2 className="text-xl font-bold">{guia.titulo}</h2>
        <p className="mt-2 text-sm leading-relaxed text-emerald-50">{guia.resumen}</p>
        {consumo && (
          <div className="mt-4 flex items-center gap-3 rounded-2xl bg-white/15 p-3">
            <Scale className="size-6 shrink-0" />
            <div>
              <p className="text-xs text-emerald-100">Consumo diario estimado para {peso} kg</p>
              <p className="text-lg font-bold">
                {consumo.min} a {consumo.max} kg al día
              </p>
            </div>
          </div>
        )}
        {animal?.especie === 'pez' && (
          <p className="mt-3 text-xs text-emerald-100">Etapa actual: {etapaPez}</p>
        )}
      </section>

      {/* Datos técnicos de peces */}
      {esPez && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <DatoPez icon={Percent} label="Proteína" valor={guia.proteina} />
          <DatoPez icon={Package} label="Tamaño del pellet" valor={guia.pellet} />
          <DatoPez icon={Clock} label="Frecuencia" valor={guia.frecuencia} />
          <DatoPez icon={Fish} label="Ración diaria" valor={guia.racion} />
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {guia.racionDiaria?.length > 0 && (
        <InfoCard icon={Wheat} title="Ración diaria sugerida" tone="emerald">
          <ul className="flex flex-col divide-y divide-stone-100">
            {guia.racionDiaria.map((r) => (
              <li key={r.alimento} className="flex flex-col gap-0.5 py-2 first:pt-0 last:pb-0">
                <span className="text-sm font-semibold text-stone-800">{r.alimento}</span>
                <span className="text-sm text-stone-500">{r.cantidad}</span>
              </li>
            ))}
          </ul>
        </InfoCard>
        )}

        {guia.suplementos?.length > 0 && (
          <InfoCard icon={Pill} title="Suplementos" tone="amber">
            <BulletList items={guia.suplementos} />
          </InfoCard>
        )}

        {guia.paraMejorar && (
          <InfoCard icon={TrendingUp} title={guia.paraMejorar.titulo} tone="emerald">
            <BulletList items={guia.paraMejorar.tips} />
          </InfoCard>
        )}

        <InfoCard icon={Droplets} title="Agua y cuidados" tone="sky">
          <BulletList items={guia.consejos} />
        </InfoCard>
      </div>

      <p className="text-xs text-stone-400">
        * Valores de referencia. Confírmalos con un médico veterinario o zootecnista de tu zona.
      </p>
    </>
  )
}

function DatoPez({ icon: Icon, label, valor }) {
  return (
    <div className="rounded-2xl border border-cyan-100 bg-white p-3 shadow-sm">
      <p className="flex items-center gap-1.5 text-xs text-stone-500">
        <Icon className="size-3.5 text-cyan-700" /> {label}
      </p>
      <p className="mt-1 text-sm font-bold text-stone-900">{valor}</p>
    </div>
  )
}

/** Marcas de comida recomendadas para perros según su necesidad. */
function DogBrands({ necesidad, onChange }) {
  const actual = DOG_FOOD_NEEDS.find((n) => n.id === necesidad) ?? DOG_FOOD_NEEDS[0]
  return (
    <section className="rounded-3xl border border-sky-200 bg-white p-5 shadow-sm">
      <h3 className="flex items-center gap-2 font-bold text-stone-900">
        <span className="grid size-8 place-items-center rounded-xl bg-sky-100 text-sky-700">
          <Dog className="size-4" />
        </span>
        Marcas de comida recomendadas
      </h3>
      <p className="mt-1 text-sm text-stone-500">Elige qué necesita tu perro para ver marcas sugeridas.</p>

      <div className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1">
        {DOG_FOOD_NEEDS.map((n) => (
          <button
            key={n.id}
            type="button"
            onClick={() => onChange(n.id)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              n.id === actual.id ? 'bg-sky-600 text-white' : 'bg-white text-stone-600 ring-1 ring-stone-200 hover:bg-stone-100'
            }`}
          >
            {n.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={actual.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-3">
          <p className="mb-3 text-sm text-stone-600">{actual.descripcion}</p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {actual.marcas.map((m, i) => (
              <motion.li
                key={m.marca + m.linea}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="rounded-2xl bg-sky-50 p-3"
              >
                <p className="text-sm font-bold text-stone-900">
                  {m.marca} <span className="font-medium text-sky-700">· {m.linea}</span>
                </p>
                <p className="text-xs text-stone-500">{m.nota}</p>
              </motion.li>
            ))}
          </ul>
        </motion.div>
      </AnimatePresence>
      <p className="mt-3 text-xs text-stone-400">
        Recomendaciones orientativas. Revisa la tabla de porciones del empaque y consulta al veterinario si hay problemas de salud.
      </p>
    </section>
  )
}

const TONOS = {
  emerald: 'bg-emerald-100 text-emerald-700',
  amber: 'bg-amber-100 text-amber-700',
  sky: 'bg-sky-100 text-sky-700',
}

function InfoCard({ icon: Icon, title, tone, children }) {
  return (
    <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
      <h3 className="mb-3 flex items-center gap-2 font-bold text-stone-900">
        <span className={`grid size-8 place-items-center rounded-xl ${TONOS[tone]}`}>
          <Icon className="size-4" />
        </span>
        {title}
      </h3>
      {children}
    </section>
  )
}

function BulletList({ items }) {
  return (
    <ul className="flex flex-col gap-2">
      {items.map((texto) => (
        <li key={texto} className="flex gap-2 text-sm text-stone-600">
          <Lightbulb className="mt-0.5 size-3.5 shrink-0 text-emerald-500" />
          {texto}
        </li>
      ))}
    </ul>
  )
}
