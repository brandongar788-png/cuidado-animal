import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Camera, ImagePlus, LoaderCircle, Trash2, Baby, Fish } from 'lucide-react'
import Modal from './Modal'
import { SPECIES, getBreeds, getBreedLabel, getPurposesFor, getPigStagesFor, ajustarPorSexo } from '../data/species'
import { fileToCompressedDataUrl } from '../utils/images'
import WeightInput from './WeightInput'
import SexSelector from './SexSelector'
import { parsePeso, pesoMaximo, redondearPeso } from '../utils/weight'
import { ageToInput, parseAgeInput } from '../utils/age'
import { parseISODate, addDays, formatDate, toISODate, today } from '../utils/dates'
import { canBePregnant, isSterile, getGestationInfo, getPregnancyStatus } from '../utils/pregnancy'
import { getFishInfo, getFishCycle } from '../utils/fish'
import { getFishStageLabel } from '../data/species'
import { nuevoId } from '../utils/storage'
import { errorFechaMonta } from '../utils/pregnancy'

const inputClass =
  'w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100'

function emptyForm() {
  return {
    nombre: '',
    chapeta: '', // arete / chapeta (SINIGAN / ICA)
    especie: 'vaca',
    especiePersonalizada: '',
    proposito: 'lechera',
    sexo: 'hembra',
    razaOpcion: '', // raza elegida de la lista, '' (sin especificar) u 'Otra'
    razaOtra: '', // texto libre cuando se elige "Otra"
    etapa: 'engorde',
    pesoKg: '',
    edadValor: '', // edad opcional
    edadUnidad: 'meses',
    fotoUrl: '',
    nombreVacuna: '',
    ultimaVacuna: '',
    proximaVacuna: '',
    fechaIngreso: '', // se pide la fecha real de siembra
    gestante: false,
    fechaMonta: '',
    notas: '',
  }
}

/** Convierte un animal guardado en los datos del formulario (para "Editar ficha"). */
function formDesdeAnimal(a) {
  const base = emptyForm()
  const razas = getBreeds(a.especie)
  const raza = a.raza ?? ''
  return {
    ...base,
    nombre: a.nombre ?? '',
    chapeta: a.chapeta ?? '',
    especie: a.especie,
    especiePersonalizada: a.especiePersonalizada ?? '',
    proposito: a.proposito,
    sexo: a.sexo ?? '',
    razaOpcion: !raza ? '' : razas.includes(raza) ? raza : 'Otra',
    razaOtra: raza && !razas.includes(raza) ? raza : '',
    etapa: a.etapa ?? 'engorde',
    pesoKg: a.pesoKg ? String(a.pesoKg).replace('.', ',') : '',
    edadValor: ageToInput(a.edad),
    edadUnidad: a.edad?.unidad === 'anos' ? 'anos' : 'meses',
    fotoUrl: a.fotoUrl ?? '',
    nombreVacuna: a.vacunas?.nombreVacuna ?? '',
    ultimaVacuna: a.vacunas?.ultimaVacuna ?? '',
    proximaVacuna: a.vacunas?.proximaVacuna ?? '',
    fechaIngreso: a.fechaIngreso || '',
    gestante: Boolean(a.gestacion?.activa),
    fechaMonta: a.gestacion?.fechaMonta ?? '',
    notas: a.notas ?? '',
  }
}

/** Revisa el formulario y devuelve un objeto con los errores encontrados. */
function validate(form) {
  const errores = {}
  const nombre = form.nombre.trim()
  if (!nombre) errores.nombre = 'Escribe el nombre del animal'
  else if (nombre.length > 40) errores.nombre = 'El nombre es muy largo (máximo 40 letras)'

  const peso = parsePeso(form.pesoKg)
  const maximo = pesoMaximo(form.especie)
  if (form.pesoKg.trim() === '') errores.pesoKg = 'Escribe el peso en kilos'
  else if (peso === null || peso <= 0 || peso > maximo) {
    errores.pesoKg = `El peso debe ser mayor que 0 y hasta ${maximo} kg`
  }

  const edadResultado = parseAgeInput(form.edadValor, form.edadUnidad)
  if (edadResultado.error) errores.edad = edadResultado.error

  if (form.ultimaVacuna && !parseISODate(form.ultimaVacuna)) errores.ultimaVacuna = 'Fecha no válida'
  // La última vacuna no puede ser una fecha futura
  else if (form.ultimaVacuna && form.ultimaVacuna > toISODate(today())) errores.ultimaVacuna = 'La última vacuna no puede ser una fecha futura'
  if (form.proximaVacuna && !parseISODate(form.proximaVacuna)) errores.proximaVacuna = 'Fecha no válida'
  if (
    parseISODate(form.ultimaVacuna) &&
    parseISODate(form.proximaVacuna) &&
    parseISODate(form.proximaVacuna) <= parseISODate(form.ultimaVacuna)
  ) {
    errores.proximaVacuna = 'La próxima vacuna debe ser después de la última'
  }
  if ((form.ultimaVacuna || form.proximaVacuna) && !form.nombreVacuna.trim()) {
    errores.nombreVacuna = 'Escribe el nombre de la vacuna'
  }

  if (form.especie === 'otra' && !form.especiePersonalizada.trim()) {
    errores.especiePersonalizada = 'Escribe qué especie es (ej: Búfalo, Conejo, Cuy)'
  }

  if (form.especie === 'pez') {
    if (!parseISODate(form.fechaIngreso)) errores.fechaIngreso = 'Escribe la fecha de ingreso (siembra)'
    else if (form.fechaIngreso > toISODate(today())) errores.fechaIngreso = 'La fecha de ingreso no puede ser futura'
  }

  if (form.gestante && canBePregnant(form.especie) && !isSterile(form)) {
    if (!parseISODate(form.fechaMonta)) errores.fechaMonta = 'Escribe la fecha de la monta o servicio'
    else {
      // No puede ser futura ni demasiado antigua para la especie
      const errorMonta = errorFechaMonta(form.fechaMonta, form)
      if (errorMonta) errores.fechaMonta = errorMonta
    }
  }
  return errores
}

function Field({ label, error, children, hint }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium text-stone-700">{label}</span>
      {children}
      {hint && !error && <span className="text-xs text-stone-400">{hint}</span>}
      {error && <span className="text-xs font-medium text-rose-600">{error}</span>}
    </label>
  )
}

/** Formulario para registrar un animal nuevo, con foto desde la cámara o la galería. */
export default function AddAnimalModal({ open, onClose, onSave, animal: animalOriginal = null, animales = [] }) {
  const editando = Boolean(animalOriginal)
  const [form, setForm] = useState(emptyForm)
  const [errores, setErrores] = useState({})
  const [cargandoFoto, setCargandoFoto] = useState(false)
  const [errorFoto, setErrorFoto] = useState('')
  // Número de la última foto elegida: si el usuario elige dos seguidas, ignoramos la más vieja si termina después
  const fotoToken = useRef(0)
  // Datos iniciales para saber si hay cambios sin guardar
  const inicialRef = useRef('')

  // Limpiar (o cargar la ficha a editar) cada vez que se abre
  useEffect(() => {
    if (open) {
      const inicial = animalOriginal ? formDesdeAnimal(animalOriginal) : emptyForm()
      setForm(inicial)
      inicialRef.current = JSON.stringify(inicial)
      setErrores({})
      setErrorFoto('')
      setCargandoFoto(false)
      fotoToken.current++
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, animalOriginal])

  // Hay cambios sin guardar si el formulario es distinto al inicial o se está procesando una foto
  const dirty = open && (JSON.stringify(form) !== inicialRef.current || cargandoFoto)

  const set = (campo, valor) => setForm((prev) => ({ ...prev, [campo]: valor }))

  // Calcula el propósito/etapa corregidos al cambiar el sexo (ej: Lechera -> Toro padrote)
  const ajustarCambioSexo = (prev, sexo) => {
    const cambios = ajustarPorSexo({ ...prev, sexo })
    const propositos = getPurposesFor(prev.especie, sexo)
    // Si el propósito actual ya no está en la lista, usamos el primero disponible
    if (!cambios.proposito && !propositos.some((p) => p.id === prev.proposito)) cambios.proposito = propositos[0].id
    return cambios
  }

  const cambiarEspecie = (especie) => {
    setForm((prev) => ({
      ...prev,
      especie,
      proposito: getPurposesFor(especie, especie === 'pez' ? 'mixto' : 'hembra')[0].id,
      etapa: especie === 'cerdo' ? 'engorde' : prev.etapa,
      gestante: false,
      // En peces el valor por defecto es "Lote mixto"
      sexo: especie === 'pez' ? 'mixto' : 'hembra',
      // Al cambiar de especie, la raza se reinicia porque la lista es distinta
      razaOpcion: '',
      razaOtra: '',
      // Los peces son un lote y no llevan arete
      chapeta: especie === 'pez' ? '' : prev.chapeta,
      // Al pasar a peces se pide la fecha real de siembra (no se pone hoy)
      fechaIngreso: especie === 'pez' && prev.especie !== 'pez' ? '' : prev.fechaIngreso,
    }))
  }

  const cambiarUltimaVacuna = (fecha) => {
    setForm((prev) => ({
      ...prev,
      ultimaVacuna: fecha,
      // Sugerencia: muchas vacunas se repiten cada 6 meses (se puede cambiar a mano)
      proximaVacuna: prev.proximaVacuna || (parseISODate(fecha) ? addDays(fecha, 182) : ''),
    }))
  }

  const elegirFoto = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = '' // Permite volver a elegir la misma foto
    if (!file) return
    const token = ++fotoToken.current
    setCargandoFoto(true)
    setErrorFoto('')
    try {
      const dataUrl = await fileToCompressedDataUrl(file)
      if (token !== fotoToken.current) return // ya se eligió otra foto después
      set('fotoUrl', dataUrl)
    } catch (error) {
      if (token !== fotoToken.current) return
      setErrorFoto(error.message)
    } finally {
      if (token === fotoToken.current) setCargandoFoto(false)
    }
  }

  const guardar = (e) => {
    e.preventDefault()
    // No guardamos mientras se está procesando la foto
    if (cargandoFoto) return
    const nuevosErrores = validate(form)
    setErrores(nuevosErrores)
    if (Object.keys(nuevosErrores).length > 0) return

    const esPez = form.especie === 'pez'
    const puedeGestacion = canBePregnant(form.especie) && !isSterile(form)

    const animal = {
      id: editando ? animalOriginal.id : nuevoId(),
      nombre: form.nombre.trim(),
      especie: form.especie,
      proposito: form.proposito,
      sexo: form.sexo,
      pesoKg: redondearPeso(parsePeso(form.pesoKg)),
      edad: parseAgeInput(form.edadValor, form.edadUnidad).edad ?? null,
      fotoUrl: form.fotoUrl,
      vacunas: {
        nombreVacuna: form.nombreVacuna.trim(),
        ultimaVacuna: form.ultimaVacuna,
        proximaVacuna: form.proximaVacuna,
      },
      gestacion: (() => {
        const activaNueva = puedeGestacion && form.sexo === 'hembra' && form.gestante
        if (activaNueva) {
          // Al guardar una fecha de monta válida y activa, se limpia cualquier marca de revisión
          return { activa: true, fechaMonta: form.fechaMonta, revisionRequerida: false }
        }
        // R3-1 & R3-2: si estamos editando y la gestación queda inactiva, conservamos
        // la fechaMonta y la marca revisionRequerida que ya existían (no las borramos en silencio)
        if (editando && animalOriginal?.gestacion) {
          const prevG = animalOriginal.gestacion
          const fechaConservada = prevG.fechaMonta || ''
          return {
            activa: false,
            fechaMonta: fechaConservada,
            ...(prevG.revisionRequerida ? { revisionRequerida: true } : {}),
          }
        }
        return { activa: false, fechaMonta: '' }
      })(),
      notas: form.notas.trim().slice(0, 500),
      creadoEn: toISODate(today()),
    }
    // Raza para cualquier especie (si eligió "Otra", se usa el texto escrito)
    animal.raza = (form.razaOpcion === 'Otra' ? form.razaOtra : form.razaOpcion).trim().slice(0, 40)
    if (form.especie === 'otra') animal.especiePersonalizada = form.especiePersonalizada.trim().slice(0, 40)
    if (form.especie === 'cerdo') animal.etapa = form.etapa
    if (esPez) animal.fechaIngreso = form.fechaIngreso
    animal.chapeta = form.chapeta.trim().slice(0, 30)

    // Historial de vacunas: conservamos el anterior y agregamos la última vacuna si es nueva
    const previas = editando ? [...(animalOriginal.historialVacunas ?? [])] : []
    if (form.ultimaVacuna && !previas.some((h) => h.fecha === form.ultimaVacuna)) {
      previas.push({ fecha: form.ultimaVacuna, nombre: form.nombreVacuna.trim(), nota: '' })
    }
    animal.historialVacunas = previas
    if (editando && animalOriginal.creadoEn) animal.creadoEn = animalOriginal.creadoEn

    // onSave devuelve false si no se pudo guardar (por ejemplo, almacenamiento lleno)
    const resultado = onSave(animal)
    if (resultado === false) return
  }

  // Vistas previas mientras se llena el formulario
  // Aviso suave si el arete ya existe en otro animal (no bloquea el guardado)
  const chapetaBuscada = form.chapeta.trim().toLowerCase()
  const chapetaRepetida = chapetaBuscada
    ? animales.find((a) => a.id !== animalOriginal?.id && (a.chapeta ?? '').trim().toLowerCase() === chapetaBuscada)
    : null

  const esPez = form.especie === 'pez'
  const infoPez = esPez ? getFishInfo({ especie: 'pez', proposito: form.proposito, fechaIngreso: form.fechaIngreso }) : null
  // La gestación solo aplica a hembras
  const puedeGestacion = canBePregnant(form.especie) && !isSterile(form) && form.sexo === 'hembra'
  const vistaGestacion =
    puedeGestacion && form.gestante
      ? getPregnancyStatus({ especie: form.especie, proposito: form.proposito, gestacion: { activa: true, fechaMonta: form.fechaMonta } })
      : null
  const infoGestacion = puedeGestacion ? getGestationInfo(form) : null

  return (
    <Modal open={open} onClose={onClose} title={editando ? 'Editar ficha' : 'Registrar animal'} dirty={dirty}>
      <form onSubmit={guardar} noValidate className="flex flex-col gap-4">
        {/* Foto */}
        <div className="flex items-center gap-4">
          <div className="relative grid size-24 shrink-0 place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-stone-300 bg-stone-50">
            {cargandoFoto ? (
              <LoaderCircle className="size-6 animate-spin text-emerald-600" />
            ) : form.fotoUrl ? (
              <img src={form.fotoUrl} alt="Vista previa" className="h-full w-full object-cover" />
            ) : (
              <ImagePlus className="size-7 text-stone-400" />
            )}
          </div>
          <div className="flex flex-col gap-2">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-700 px-3 py-2 text-sm font-semibold text-white transition hover:bg-emerald-600">
              <Camera className="size-4" />
              {form.fotoUrl ? 'Cambiar foto' : 'Tomar o subir foto'}
              {/* Sin "capture": se puede elegir cámara o galería */}
              <input type="file" accept="image/*" onChange={elegirFoto} className="hidden" />
            </label>
            {form.fotoUrl && (
              <button
                type="button"
                onClick={() => set('fotoUrl', '')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 hover:text-rose-600"
              >
                <Trash2 className="size-3.5" /> Quitar foto
              </button>
            )}
            {errorFoto && <p className="text-xs font-medium text-rose-600">{errorFoto}</p>}
          </div>
        </div>

        <Field label={esPez ? 'Nombre del lote o estanque' : 'Nombre'} error={errores.nombre}>
          <input
            className={inputClass}
            value={form.nombre}
            maxLength={40}
            onChange={(e) => set('nombre', e.target.value)}
            placeholder={esPez ? 'Ej: Estanque 1 · Mojarra roja' : form.especie === 'ave' ? 'Ej: Lola o Lote ponedoras 1' : 'Ej: Lucero'}
          />
        </Field>

        {/* Arete / chapeta (opcional). Los peces son un lote, no llevan arete individual */}
        {!esPez && (
          <Field label="Arete / Chapeta (SINIGAN / ICA) (opcional)">
            <input
              className={inputClass}
              value={form.chapeta}
              maxLength={30}
              onChange={(e) => set('chapeta', e.target.value)}
              placeholder="Ej: 00123"
            />
            {chapetaRepetida && (
              <span className="text-xs font-medium text-amber-700">
                Ojo: el arete {form.chapeta.trim()} ya lo tiene {chapetaRepetida.nombre}. Puedes guardar igual si es correcto.
              </span>
            )}
          </Field>
        )}

        <div className="grid grid-cols-2 gap-3">
          <Field label="Especie">
            <select className={inputClass} value={form.especie} onChange={(e) => cambiarEspecie(e.target.value)}>
              {SPECIES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.emoji} {s.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label={esPez ? 'Tipo de pez' : form.especie === 'caballo' ? 'Tipo / uso' : 'Propósito'}>
            <select className={inputClass} value={form.proposito} onChange={(e) => set('proposito', e.target.value)}>
              {getPurposesFor(form.especie, form.sexo).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </Field>
        </div>

        {/* Nombre de especie personalizada cuando se elige "Otra especie" (M3) */}
        {form.especie === 'otra' && (
          <Field label="¿Qué especie es?" error={errores.especiePersonalizada}>
            <input
              className={inputClass}
              value={form.especiePersonalizada}
              maxLength={40}
              onChange={(e) => set('especiePersonalizada', e.target.value)}
              placeholder="Ej: Búfalo, Conejo, Cuy, Llama"
            />
          </Field>
        )}

        {/* Raza (todas las especies; texto libre directo en "Otra especie") */}
        <div className="flex flex-col gap-2">
          {getBreeds(form.especie).length === 0 ? (
            <Field label={getBreedLabel(form.especie) + ' (opcional)'}>
              <input
                className={inputClass}
                value={form.razaOpcion === 'Otra' ? form.razaOtra : form.razaOpcion}
                maxLength={40}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, razaOpcion: 'Otra', razaOtra: e.target.value }))
                }}
                placeholder="Ej: raza o cruce"
              />
            </Field>
          ) : (
            <>
              <Field label={getBreedLabel(form.especie) + ' (opcional)'}>
                <select className={inputClass} value={form.razaOpcion} onChange={(e) => set('razaOpcion', e.target.value)}>
                  <option value="">Sin especificar</option>
                  {getBreeds(form.especie).map((raza) => (
                    <option key={raza} value={raza}>
                      {raza}
                    </option>
                  ))}
                  <option value="Otra">Otra (escribir)</option>
                </select>
              </Field>
              {form.razaOpcion === 'Otra' && (
                <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}>
                  <Field label={form.especie === 'pez' ? 'Escribe la variedad' : 'Escribe la raza'}>
                    <input
                      className={inputClass}
                      value={form.razaOtra}
                      maxLength={40}
                      onChange={(e) => set('razaOtra', e.target.value)}
                      placeholder={form.especie === 'pez' ? 'Ej: Bocachico' : 'Ej: raza o cruce'}
                    />
                  </Field>
                </motion.div>
              )}
            </>
          )}
        </div>

        {/* Etapa del cerdo */}
        {form.especie === 'cerdo' && (
          <Field label="Etapa del cerdo">
            <select className={inputClass} value={form.etapa} onChange={(e) => set('etapa', e.target.value)}>
              {getPigStagesFor(form.sexo).map((etapa) => (
                <option key={etapa.id} value={etapa.id}>
                  {etapa.label} ({etapa.rango})
                </option>
              ))}
            </select>
          </Field>
        )}

        {/* Fecha de ingreso de los peces */}
        {esPez && (
          <div className="flex flex-col gap-3 rounded-2xl bg-cyan-50 p-3">
            <Field
              label="Fecha de ingreso (siembra)"
              error={errores.fechaIngreso}
              hint={`Cultivo aproximado de ${getFishCycle(form.proposito).diasCultivo} días`}
            >
              <input
                className={inputClass}
                type="date"
                max={toISODate(today())}
                value={form.fechaIngreso}
                onChange={(e) => set('fechaIngreso', e.target.value)}
              />
            </Field>
            {infoPez && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-start gap-2 text-sm text-cyan-900">
                <Fish className="mt-0.5 size-4 shrink-0" />
                <p>
                  Lleva <strong>{infoPez.diasDesdeSiembra} días</strong> · Etapa actual:{' '}
                  <strong>{getFishStageLabel(infoPez.etapa)}</strong>
                  <br />
                  Salida estimada (cosecha): <strong>{formatDate(infoPez.fechaSalida)}</strong>
                </p>
              </motion.div>
            )}
          </div>
        )}

        {/* Sexo */}
        <div className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium text-stone-700">Sexo</span>
          <SexSelector
            especie={form.especie}
            value={form.sexo}
            onChange={(sexo) =>
              setForm((prev) => ({
                ...prev,
                sexo,
                // Si deja de ser hembra, se apaga la gestación
                gestante: sexo === 'hembra' ? prev.gestante : false,
                // Ajusta el propósito y la etapa si no coinciden con el nuevo sexo
                ...ajustarCambioSexo(prev, sexo),
              }))
            }
          />
        </div>

        {/* Peso: se escribe directo o se ajusta con los botones − y + */}
        <Field
          label={esPez ? 'Peso aproximado del lote (kg)' : 'Escribir peso directo (kg)'}
          error={errores.pesoKg}
          hint="Escribe el número, por ejemplo 450,5, o usa los botones − y +"
        >
          <WeightInput
            value={form.pesoKg}
            onChange={(texto) => set('pesoKg', texto)}
            paso={esPez ? 5 : 1}
            max={pesoMaximo(form.especie)}
          />
        </Field>

        {/* Edad (opcional) para cualquier especie */}
        <Field label="Edad (opcional)" error={errores.edad} hint="Si no la sabes, puedes dejarla vacía">
          <div className="flex gap-2">
            <input
              type="text"
              inputMode="decimal"
              className={inputClass}
              value={form.edadValor}
              onChange={(e) => set('edadValor', e.target.value)}
              placeholder="Ej: 18"
              aria-label="Edad"
            />
            <select
              className={inputClass + ' w-32 shrink-0'}
              value={form.edadUnidad}
              onChange={(e) => set('edadUnidad', e.target.value)}
              aria-label="Unidad de la edad"
            >
              <option value="meses">Meses</option>
              <option value="anos">Años</option>
            </select>
          </div>
        </Field>

        {/* Gestación: solo se muestra para hembras */}
        {canBePregnant(form.especie) && form.sexo === 'hembra' && (
          <div className="flex flex-col gap-3 rounded-2xl bg-violet-50 p-3">
            {isSterile(form) ? (
              <p className="text-sm text-violet-900">Las mulas normalmente son estériles, por eso no se registra gestación.</p>
            ) : (
              <>
                <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-violet-900">
                  <input
                    type="checkbox"
                    checked={form.gestante}
                    onChange={(e) => set('gestante', e.target.checked)}
                    className="size-5 accent-violet-600"
                  />
                  <Baby className="size-4" />
                  Está en gestación (embarazada)
                </label>
                {form.gestante && (
                  <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-2">
                    <Field
                      label="Fecha de la monta o servicio"
                      error={errores.fechaMonta}
                      hint={infoGestacion ? `Gestación aproximada: ${infoGestacion.dias} días (${infoGestacion.hembra.toLowerCase()})` : ''}
                    >
                      <input
                        className={inputClass}
                        type="date"
                        max={toISODate(today())}
                        value={form.fechaMonta}
                        onChange={(e) => set('fechaMonta', e.target.value)}
                      />
                    </Field>
                    {vistaGestacion && (
                      <p className="text-sm text-violet-900">
                        Parto aproximado: <strong>{formatDate(vistaGestacion.fechaParto)}</strong> · {vistaGestacion.label}
                      </p>
                    )}
                  </motion.div>
                )}
              </>
            )}
          </div>
        )}

        {/* Vacunas */}
        <fieldset className="flex flex-col gap-3 rounded-2xl bg-stone-50 p-3">
          <legend className="px-1 text-sm font-semibold text-stone-700">
            {esPez ? 'Tratamientos o vacunas (opcional)' : 'Vacunación'}
          </legend>
          <Field label="Nombre de la vacuna" error={errores.nombreVacuna}>
            <input
              className={inputClass}
              value={form.nombreVacuna}
              maxLength={60}
              onChange={(e) => set('nombreVacuna', e.target.value)}
              placeholder="Ej: Fiebre aftosa"
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Última vacuna" error={errores.ultimaVacuna}>
              <input
                className={inputClass}
                type="date"
                max={toISODate(today())}
                value={form.ultimaVacuna}
                onChange={(e) => cambiarUltimaVacuna(e.target.value)}
              />
            </Field>
            <Field label="Próxima vacuna" error={errores.proximaVacuna} hint="Sugerida a 6 meses">
              <input className={inputClass} type="date" value={form.proximaVacuna} onChange={(e) => set('proximaVacuna', e.target.value)} />
            </Field>
          </div>
        </fieldset>

        <Field label="Notas (opcional)">
          <textarea
            className={`${inputClass} min-h-20 resize-y`}
            value={form.notas}
            maxLength={500}
            onChange={(e) => set('notas', e.target.value)}
            placeholder="Algo importante sobre el animal..."
          />
        </Field>

        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border border-stone-300 px-4 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-stone-100"
          >
            Cancelar
          </button>
          <motion.button
            whileTap={{ scale: 0.97 }}
            type="submit"
            disabled={cargandoFoto}
            className="flex-1 rounded-xl bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-600"
          >
            {cargandoFoto ? 'Procesando foto…' : editando ? 'Guardar cambios' : 'Guardar animal'}
          </motion.button>
        </div>
      </form>
    </Modal>
  )
}
