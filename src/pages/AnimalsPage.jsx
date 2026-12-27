import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Plus, Search, Syringe, Pencil, Tag, Wheat, Trash2, StickyNote, PawPrint } from 'lucide-react'
import AnimalCard from '../components/AnimalCard'
import AnimalPhoto from '../components/AnimalPhoto'
import VaccineBadge from '../components/VaccineBadge'
import PregnancyBadge from '../components/PregnancyBadge'
import PregnancyPanel from '../components/PregnancyPanel'
import FishPanel from '../components/FishPanel'
import Modal from '../components/Modal'
import WeightEditor from '../components/WeightEditor'
import AgeEditor from '../components/AgeEditor'
import SexBadge from '../components/SexBadge'
import SexEditor from '../components/SexEditor'
import PurposeEditor from '../components/PurposeEditor'
import VaccineApply from '../components/VaccineApply'
import { Trash2 as IconoPapelera } from 'lucide-react'
import { addDays } from '../utils/dates'
import { SPECIES, getSpecies, getSpeciesDisplayLabel, getPurposeLabel, getPigStageAny, getSearchWords } from '../data/species'
import { formatDate, timeAgoLabel } from '../utils/dates'
import { getVaccineStatus } from '../utils/vaccines'
import { getPregnantAnimals, sortByPregnancyPriority, canBePregnant } from '../utils/pregnancy'
import { getSexLabel } from '../utils/sex'

/** Listado de animales con filtros, buscador y detalle de cada uno. */
export default function AnimalsPage({
  animals,
  onAddAnimal,
  onDeleteAnimal,
  onUpdateAnimal,
  selectedAnimal,
  onSelectAnimal,
  filtro,
  onFiltroChange,
  onSeeFeeding,
  onEditAnimal,
  onAviso,
  onGestacionApagada,
}) {
  const [busqueda, setBusqueda] = useState('')
  const [confirmarBorrado, setConfirmarBorrado] = useState(false)

  const texto = busqueda.trim().toLowerCase()
  const filtrados = animals.filter(
    (a) =>
      (filtro === 'todos' || a.especie === filtro) &&
      (!texto ||
        a.nombre.toLowerCase().includes(texto) ||
        (a.raza ?? '').toLowerCase().includes(texto) ||
        getSexLabel(a).toLowerCase().includes(texto) ||
        // También busca por propósito: "padrote", "toro", "reproductor", "verraco", "padrillo"
        getSearchWords(a).includes(texto) ||
        // También por arete / chapeta
        (a.chapeta ?? '').toLowerCase().includes(texto)),
  )
  // Los gestantes van primero (el parto más cercano arriba); los demás conservan su orden
  const visibles = sortByPregnancyPriority(filtrados)
  const gestantesVisibles = getPregnantAnimals(filtrados).length

  const cerrarDetalle = () => {
    setConfirmarBorrado(false)
    onSelectAnimal(null)
  }

  const filtros = [{ id: 'todos', label: 'Todos', emoji: '🐾' }, ...SPECIES]

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Animales</h1>
          <p className="text-sm text-stone-500">
            {animals.length} registrados
            {gestantesVisibles > 0 && ` · ${gestantesVisibles} en gestación (van primero)`}
          </p>
        </div>
        <motion.button
          whileTap={{ scale: 0.96 }}
          type="button"
          onClick={onAddAnimal}
          className="inline-flex items-center gap-2 rounded-2xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-600"
        >
          <Plus className="size-4" />
          <span className="hidden sm:inline">Registrar animal</span>
          <span className="sm:hidden">Nuevo</span>
        </motion.button>
      </div>

      {/* Buscador */}
      <label className="relative block">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-stone-400" />
        <input
          type="search"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar por nombre, arete, raza, sexo o propósito..."
          className="w-full rounded-2xl border border-stone-200 bg-white py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
        />
      </label>

      {/* Filtros por especie */}
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0" role="tablist">
        {filtros.map((f) => {
          const activo = filtro === f.id
          return (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={activo}
              onClick={() => onFiltroChange(f.id)}
              className={`relative shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                activo ? 'text-white' : 'bg-white text-stone-600 ring-1 ring-stone-200 hover:bg-stone-100'
              }`}
            >
              {activo && (
                <motion.span
                  layoutId="filtro-activo"
                  className="absolute inset-0 rounded-full bg-emerald-700"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                />
              )}
              <span className="relative">
                {f.emoji} {f.plural ?? f.label}
              </span>
            </button>
          )
        })}
      </div>

      {/* Cuadrícula de animales */}
      {visibles.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-stone-300 p-8 text-center text-sm text-stone-500">
          No encontramos animales con ese filtro.
        </p>
      ) : (
        <motion.div layout className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {visibles.map((animal) => (
              <AnimalCard key={animal.id} animal={animal} onClick={onSelectAnimal} />
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Detalle del animal */}
      <Modal open={Boolean(selectedAnimal)} onClose={cerrarDetalle} title={selectedAnimal?.nombre ?? ''}>
        {selectedAnimal && (
          <AnimalDetail
            animal={selectedAnimal}
            onUpdate={onUpdateAnimal}
            confirmarBorrado={confirmarBorrado}
            setConfirmarBorrado={setConfirmarBorrado}
            onDelete={() => {
              onDeleteAnimal(selectedAnimal.id)
              cerrarDetalle()
            }}
            onEdit={() => onEditAnimal?.(selectedAnimal)}
            onAviso={onAviso}
            onGestacionApagada={onGestacionApagada}
            onSeeFeeding={() => {
              cerrarDetalle()
              onSeeFeeding(selectedAnimal)
            }}
          />
        )}
      </Modal>
    </div>
  )
}

function AnimalDetail({ animal, onUpdate, confirmarBorrado, setConfirmarBorrado, onDelete, onSeeFeeding, onEdit, onAviso, onGestacionApagada }) {
  const especie = getSpecies(animal.especie)
  const estado = getVaccineStatus(animal)
  const v = animal.vacunas ?? {}
  const etapaCerdo = animal.especie === 'cerdo' ? getPigStageAny(animal.etapa) : null

  return (
    <div className="flex flex-col gap-4">
      <div className="relative overflow-hidden rounded-2xl">
        <AnimalPhoto animal={animal} className="aspect-[16/10] w-full [&>span]:text-7xl" />
        <VaccineBadge animal={animal} className="absolute right-3 top-3 shadow-sm" />
        <PregnancyBadge animal={animal} className="absolute bottom-3 left-3 shadow-sm" />
      </div>

      <div className="flex flex-wrap gap-1.5">
        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${especie.accent}`}>
          {especie.emoji} {getSpeciesDisplayLabel(animal)}
        </span>
        <span className="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-600">
          {getPurposeLabel(animal.especie, animal.proposito)}
        </span>
        <SexBadge animal={animal} className="py-1" />
        {animal.raza && (
          <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-2.5 py-1 text-xs font-medium text-violet-700">
            <PawPrint className="size-3" /> {animal.especie === 'pez' ? 'Variedad' : 'Raza'}: {animal.raza}
          </span>
        )}
        {animal.chapeta && (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800">
            <Tag className="size-3" /> Arete: {animal.chapeta}
          </span>
        )}
        {animal.gestacion?.revisionRequerida && !animal.gestacion?.activa && canBePregnant(animal.especie) && animal.sexo !== 'macho' && (
          <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-900">
            Revisar fecha de monta
          </span>
        )}
        {etapaCerdo && (
          <span className="rounded-full bg-pink-50 px-2.5 py-1 text-xs font-medium text-pink-700">
            {etapaCerdo.label} · {etapaCerdo.rango}
          </span>
        )}
      </div>

      {/* Editar todos los datos de la ficha */}
      <button
        type="button"
        onClick={onEdit}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-emerald-800 ring-1 ring-emerald-200 transition hover:bg-emerald-50"
      >
        <Pencil className="size-4" /> Editar ficha
      </button>

      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
        {/* Peso: se puede cambiar escribiéndolo directamente */}
        <WeightEditor animal={animal} onUpdate={onUpdate} />
        <AgeEditor animal={animal} onUpdate={onUpdate} />
        <div className="rounded-2xl bg-stone-50 p-3">
          <p className="flex items-center gap-1.5 text-xs text-stone-500">
            <Syringe className="size-3.5" /> Última vacuna
          </p>
          <p className="text-lg font-bold text-stone-900">{timeAgoLabel(v.ultimaVacuna)}</p>
        </div>
      </div>

      {/* Sexo y propósito: se pueden cambiar aquí; el propósito se ajusta al sexo */}
      <SexEditor animal={animal} onUpdate={onUpdate} onGestacionApagada={onGestacionApagada} />
      <PurposeEditor animal={animal} onUpdate={onUpdate} />

      {/* La gestación solo se muestra si no es macho */}
      {animal.sexo !== 'macho' && <PregnancyPanel animal={animal} onUpdate={onUpdate} />}
      <FishPanel animal={animal} />

      {/* Historial de vacunación */}
      <VaccineApply animal={animal} onUpdate={onUpdate} onAviso={onAviso} />

      <div className="rounded-2xl border border-stone-200 p-4">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-stone-900">
          <Syringe className="size-4 text-emerald-700" /> Historial de vacunación
        </h3>
        <ol className="relative ml-2 flex flex-col gap-4 border-l-2 border-stone-200 pl-5">
          <li className="relative">
            <span className="absolute -left-[27px] top-1 size-3 rounded-full bg-emerald-600 ring-4 ring-white" />
            <p className="text-sm font-semibold text-stone-800">{v.nombreVacuna || 'Sin vacuna registrada'}</p>
            <p className="text-xs text-stone-500">
              {v.ultimaVacuna ? `Aplicada el ${formatDate(v.ultimaVacuna)} (${timeAgoLabel(v.ultimaVacuna)})` : 'Sin fecha'}
            </p>
          </li>
          <li className="relative">
            <span
              className={`absolute -left-[27px] top-1 size-3 rounded-full ring-4 ring-white ${
                estado.estado === 'vencida' ? 'bg-rose-500' : estado.estado === 'proxima' ? 'bg-amber-500' : 'bg-stone-300'
              }`}
            />
            <p className="text-sm font-semibold text-stone-800">Próxima dosis</p>
            <p className="text-xs text-stone-500">
              {v.proximaVacuna ? `${formatDate(v.proximaVacuna)} · ${estado.label}` : 'Sin fecha programada'}
            </p>
          </li>
        </ol>
        {(animal.historialVacunas ?? []).length > 0 && (
          <div className="mt-4 border-t border-stone-100 pt-3">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-stone-500">Vacunas aplicadas</p>
            <ul className="flex flex-col gap-1.5">
              {animal.historialVacunas.map((h, i, arr) => {
                // R3-4: detecta si hay varias entradas con misma fecha y nombre para distinguirlas al borrar
                const clave = h.fecha + '|' + (h.nombre ?? '').trim().toLowerCase()
                const iguales = arr.filter((x) => x.fecha + '|' + (x.nombre ?? '').trim().toLowerCase() === clave)
                const posicionDuplicada =
                  iguales.length > 1
                    ? arr.slice(0, i + 1).filter((x) => x.fecha + '|' + (x.nombre ?? '').trim().toLowerCase() === clave).length
                    : 0
                return (
                  <EntradaHistorial
                    key={h.fecha + '-' + i}
                    entrada={h}
                    posicionDuplicada={posicionDuplicada}
                    onEliminar={() => eliminarVacunaDelHistorial(animal, i, onUpdate)}
                  />
                )
              })}
            </ul>
          </div>
        )}
      </div>

      {animal.notas && (
        <div className="flex gap-2 rounded-2xl bg-amber-50 p-3 text-sm text-stone-700">
          <StickyNote className="mt-0.5 size-4 shrink-0 text-amber-600" />
          <p>{animal.notas}</p>
        </div>
      )}

      <motion.button
        whileTap={{ scale: 0.97 }}
        type="button"
        onClick={onSeeFeeding}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-600"
      >
        <Wheat className="size-4" /> Ver guía de alimentación
      </motion.button>

      {confirmarBorrado ? (
        <div className="flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-sm">
          <span className="flex-1 text-rose-800">¿Eliminar a {animal.nombre}?</span>
          <button
            type="button"
            onClick={() => setConfirmarBorrado(false)}
            className="rounded-lg px-3 py-1.5 font-medium text-stone-600 hover:bg-white"
          >
            No
          </button>
          <button type="button" onClick={onDelete} className="rounded-lg bg-rose-600 px-3 py-1.5 font-semibold text-white hover:bg-rose-500">
            Sí, eliminar
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirmarBorrado(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-stone-500 transition hover:bg-rose-50 hover:text-rose-600"
        >
          <Trash2 className="size-4" /> Eliminar animal
        </button>
      )}
    </div>
  )
}

/**
 * Borra una vacuna del historial (por ejemplo, si se escribió mal).
 * Si se borra la más reciente, "última vacuna" pasa a ser la siguiente más reciente.
 */
function eliminarVacunaDelHistorial(animal, indice, onUpdate) {
  const historial = (animal.historialVacunas ?? []).filter((_, i) => i !== indice)
  const v = animal.vacunas ?? {}
  const borrada = animal.historialVacunas[indice]
  const cambios = { historialVacunas: historial }
  if (borrada && borrada.fecha === v.ultimaVacuna && !historial.some((h) => h.fecha === v.ultimaVacuna)) {
    const nuevaUltima = historial[0] // el historial está ordenado de la más reciente a la más antigua
    cambios.vacunas = {
      ...v,
      ultimaVacuna: nuevaUltima?.fecha ?? '',
      nombreVacuna: nuevaUltima ? nuevaUltima.nombre : '',
      // Si la próxima dosis se había calculado desde la vacuna borrada, se recalcula
      proximaVacuna: v.proximaVacuna === addDays(borrada.fecha, 182) ? (nuevaUltima ? addDays(nuevaUltima.fecha, 182) : '') : v.proximaVacuna,
    }
  }
  onUpdate(animal.id, cambios)
}

/** Una vacuna del historial con botón para borrarla (con confirmación). */
function EntradaHistorial({ entrada, posicionDuplicada = 0, onEliminar }) {
  const [confirmar, setConfirmar] = useState(false)
  const detalleConfirm = entrada.nota
    ? '¿Borrar "' + entrada.nota + '"?'
    : posicionDuplicada > 0
      ? '¿Borrar (duplicada #' + posicionDuplicada + ')?'
      : '¿Borrar?'
  return (
    <li className="flex flex-wrap items-center gap-x-2 text-sm text-stone-700">
      <span className="font-medium text-stone-900">{formatDate(entrada.fecha)}</span>
      {entrada.nombre && <span>· {entrada.nombre}</span>}
      {entrada.nota && <span className="text-xs text-stone-500">({entrada.nota})</span>}
      {posicionDuplicada > 0 && !entrada.nota && (
        <span className="rounded bg-stone-100 px-1.5 py-0.5 text-[10px] font-medium text-stone-500">
          duplicada #{posicionDuplicada}
        </span>
      )}
      {confirmar ? (
        <span className="ml-auto flex items-center gap-1 text-xs">
          <span className="text-rose-700">{detalleConfirm}</span>
          <button type="button" onClick={() => setConfirmar(false)} className="rounded-md px-2 py-0.5 text-stone-600 hover:bg-stone-100">
            No
          </button>
          <button
            type="button"
            onClick={() => {
              setConfirmar(false)
              onEliminar()
            }}
            className="rounded-md bg-rose-600 px-2 py-0.5 font-semibold text-white"
          >
            Sí
          </button>
        </span>
      ) : (
        <button
          type="button"
          onClick={() => setConfirmar(true)}
          aria-label={'Borrar vacuna del ' + formatDate(entrada.fecha)}
          className="ml-auto rounded-md p-1 text-stone-400 transition hover:bg-rose-50 hover:text-rose-600"
        >
          <IconoPapelera className="size-3.5" />
        </button>
      )}
    </li>
  )
}
