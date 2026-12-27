import { formatAge } from '../utils/age'
// Catálogo de especies, propósitos, razas y etapas.
// Todo lo que es "lista de opciones" vive aquí para que las pantallas usen los mismos nombres.

export const SPECIES = [
  { id: 'vaca', label: 'Vaca', plural: 'Vacas', emoji: '🐄', accent: 'bg-amber-100 text-amber-800' },
  { id: 'caballo', label: 'Caballo', plural: 'Caballos', emoji: '🐎', accent: 'bg-orange-100 text-orange-800' },
  { id: 'cerdo', label: 'Cerdo', plural: 'Cerdos', emoji: '🐖', accent: 'bg-pink-100 text-pink-800' },
  { id: 'cabra', label: 'Cabra', plural: 'Cabras', emoji: '🐐', accent: 'bg-lime-100 text-lime-800' },
  { id: 'oveja', label: 'Oveja', plural: 'Ovejas', emoji: '🐑', accent: 'bg-stone-200 text-stone-800' },
  { id: 'ave', label: 'Ave', plural: 'Aves', emoji: '🐓', accent: 'bg-yellow-100 text-yellow-800' },
  { id: 'perro', label: 'Perro', plural: 'Perros', emoji: '🐕', accent: 'bg-sky-100 text-sky-800' },
  { id: 'pez', label: 'Peces', plural: 'Peces', emoji: '🐟', accent: 'bg-cyan-100 text-cyan-800' },
  { id: 'otra', label: 'Otra especie', plural: 'Otras', emoji: '🐾', accent: 'bg-violet-100 text-violet-800' },
]

// Propósitos (o tipo de animal) según la especie
export const PURPOSES = {
  vaca: [
    { id: 'lechera', label: 'Lechera' },
    { id: 'cria', label: 'Cría' },
    { id: 'engorde', label: 'Engorde' },
    // Solo para machos (toros)
    { id: 'padrote', label: 'Toro padrote (reproductor)', corto: 'Toro padrote' },
  ],
  caballo: [
    { id: 'trabajo', label: 'Trabajo', emoji: '🐴' },
    { id: 'cria', label: 'Cría', emoji: '🐴' },
    // Solo para machos
    { id: 'padrillo', label: 'Padrillo (reproductor)', emoji: '🐴' },
    { id: 'mula', label: 'Mula', emoji: '🫏' },
    { id: 'burro', label: 'Burro', emoji: '🫏' },
    { id: 'recreacion', label: 'Recreación', emoji: '🐴' },
  ],
  cerdo: [
    { id: 'engorde', label: 'Engorde' },
    { id: 'cria', label: 'Cría' },
  ],
  cabra: [
    { id: 'lechera', label: 'Lechera' },
    { id: 'cria', label: 'Cría' },
    { id: 'engorde', label: 'Engorde / carne' },
    { id: 'doble_proposito', label: 'Doble propósito' },
    // Solo para machos (chivos)
    { id: 'reproductor', label: 'Chivo reproductor', corto: 'Chivo reproductor' },
  ],
  oveja: [
    { id: 'cria', label: 'Cría' },
    { id: 'engorde', label: 'Engorde / carne' },
    { id: 'doble_proposito', label: 'Doble propósito' },
    { id: 'lana', label: 'Lana' },
    // Solo para machos (carneros)
    { id: 'reproductor', label: 'Carnero reproductor', corto: 'Carnero reproductor' },
  ],
  ave: [
    { id: 'ponedora', label: 'Postura / huevo' },
    { id: 'engorde', label: 'Engorde / carne' },
    { id: 'doble_proposito', label: 'Doble propósito' },
    { id: 'cria', label: 'Cría' },
    // Solo para machos (gallos)
    { id: 'gallo', label: 'Gallo reproductor', corto: 'Gallo reproductor' },
  ],
  perro: [
    { id: 'pastoreo', label: 'Pastoreo' },
    { id: 'compania', label: 'Compañía' },
    { id: 'guardia', label: 'Guardia' },
  ],
  // En peces, el "propósito" es el tipo de pez
  pez: [
    { id: 'tilapia', label: 'Tilapia / Mojarra roja' },
    { id: 'cachama', label: 'Cachama' },
    { id: 'trucha', label: 'Trucha' },
  ],
  otra: [
    { id: 'cria', label: 'Cría' },
    { id: 'engorde', label: 'Engorde' },
    { id: 'lechera', label: 'Lechera' },
    { id: 'reproductor', label: 'Reproductor' },
    { id: 'compania', label: 'Compañía' },
    { id: 'trabajo', label: 'Trabajo' },
  ],
}

// Razas (o variedades) sugeridas para cada especie.
// En el formulario también aparece la opción "Otra" para escribir cualquier raza.
export const BREEDS_BY_SPECIES = {
  vaca: ['Holstein', 'Brahman', 'Cebú', 'Jersey', 'Gyr', 'Girolando', 'Pardo Suizo', 'Normando', 'Angus', 'Criollo / Mestizo'],
  caballo: ['Criollo Colombiano', 'Paso Fino', 'Cuarto de Milla', 'Pura Sangre', 'Percherón', 'Mula criolla', 'Burro criollo', 'Mestizo'],
  cerdo: ['Landrace', 'Yorkshire (Large White)', 'Duroc', 'Pietrain', 'Hampshire', 'Criollo / Mestizo'],
  cabra: ['Saanen', 'Alpina', 'Boer', 'Anglo-Nubian', 'Toggenburg', 'Criolla / Santandereana', 'Mestiza'],
  oveja: ['Pelibuey', 'Dorper', 'Katahdín', 'Santa Inés', 'Criolla de lana', 'Mestiza'],
  ave: ['Isa Brown / Hy-Line (ponedora)', 'Criolla de campo', 'Ross / Cobb (engorde)', 'Pato criollo', 'Pavo / Pisco', 'Codorniz'],
  perro: [
    'Labrador',
    'Mestizo / Criollo',
    'Pastor Alemán',
    'Border Collie',
    'Golden Retriever',
    'Pitbull',
    'Beagle',
    'Rottweiler',
    'Boyero de Berna',
    'Pastor Australiano',
    'French Poodle',
  ],
  pez: ['Tilapia roja', 'Tilapia nilótica', 'Cachama blanca', 'Cachama negra', 'Trucha arcoíris', 'Bocachico'],
  otra: [],
}

// Se mantiene por compatibilidad con la versión anterior (razas de perros)
export const DOG_BREEDS = BREEDS_BY_SPECIES.perro

/** Lista de razas sugeridas para una especie. */
export function getBreeds(especie) {
  return BREEDS_BY_SPECIES[especie] ?? []
}

/** Nombre del campo: en peces se usa "Variedad / raza". */
export function getBreedLabel(especie) {
  return especie === 'pez' ? 'Variedad / raza' : 'Raza'
}

// Etapas de crecimiento de los cerdos (días de edad aproximados)
export const PIG_STAGES = [
  { id: 'preiniciador', label: 'Lechón / Pre-iniciador', rango: '0 a 45 días', desde: 0, hasta: 45 },
  { id: 'iniciador', label: 'Iniciación', rango: '45 a 70 días', desde: 45, hasta: 70 },
  { id: 'levante', label: 'Levante / Crecimiento', rango: '70 a 120 días', desde: 70, hasta: 120 },
  { id: 'engorde', label: 'Engorde / Finalización', rango: 'más de 120 días', desde: 120, hasta: null },
  { id: 'reproductora', label: 'Cerda gestante / lactante', rango: 'reproducción', desde: null, hasta: null },
]

// Etapas de los peces (en orden)
export const FISH_STAGES = [
  { id: 'alevinos', label: 'Alevinos' },
  { id: 'levante', label: 'Levante' },
  { id: 'engorde', label: 'Engorde' },
  { id: 'finalizacion', label: 'Finalización' },
]

export function getSpecies(id) {
  return SPECIES.find((s) => s.id === id) ?? SPECIES[0]
}

/** Etiqueta visible de especie: si es "otra" y tiene nombre propio (ej: "Búfalo"), muestra ese nombre. */
export function getSpeciesDisplayLabel(animal) {
  if (animal?.especie === 'otra' && typeof animal.especiePersonalizada === 'string' && animal.especiePersonalizada.trim()) {
    return animal.especiePersonalizada.trim()
  }
  return getSpecies(animal?.especie).label
}

/** Emoji del animal: muestra 🫏 para mulas y burros. */
export function getAnimalEmoji(animal) {
  const especie = getSpecies(animal?.especie)
  if (animal?.especie === 'caballo') {
    const proposito = PURPOSES.caballo.find((p) => p.id === animal.proposito)
    return proposito?.emoji ?? especie.emoji
  }
  return especie.emoji
}

export function getPurposeLabel(especie, proposito) {
  const p = PURPOSES[especie]?.find((x) => x.id === proposito)
  // Algunos propósitos tienen un nombre corto para las etiquetas (ej: "Toro padrote")
  return p?.corto ?? p?.label ?? proposito ?? ''
}

/**
 * Propósitos disponibles según la especie y el sexo.
 */
export function getPurposesFor(especie, sexo) {
  const lista = PURPOSES[especie] ?? []
  if (especie === 'vaca') {
    if (sexo === 'macho') {
      return [
        lista.find((p) => p.id === 'padrote'),
        lista.find((p) => p.id === 'engorde'),
        { ...lista.find((p) => p.id === 'cria'), label: 'Cría / levante' },
      ]
    }
    return lista.filter((p) => p.id !== 'padrote')
  }
  if (especie === 'caballo' && sexo !== 'macho') {
    return lista.filter((p) => p.id !== 'padrillo')
  }
  if (especie === 'cabra') {
    if (sexo === 'macho') {
      return [
        lista.find((p) => p.id === 'reproductor'),
        lista.find((p) => p.id === 'engorde'),
        lista.find((p) => p.id === 'doble_proposito'),
        lista.find((p) => p.id === 'cria'),
      ].filter(Boolean)
    }
    return lista.filter((p) => p.id !== 'reproductor')
  }
  if (especie === 'oveja') {
    if (sexo === 'macho') {
      return [
        lista.find((p) => p.id === 'reproductor'),
        lista.find((p) => p.id === 'engorde'),
        lista.find((p) => p.id === 'doble_proposito'),
        lista.find((p) => p.id === 'cria'),
        lista.find((p) => p.id === 'lana'),
      ].filter(Boolean)
    }
    return lista.filter((p) => p.id !== 'reproductor')
  }
  if (especie === 'ave') {
    if (sexo === 'macho') {
      return [
        lista.find((p) => p.id === 'gallo'),
        lista.find((p) => p.id === 'engorde'),
        lista.find((p) => p.id === 'doble_proposito'),
        lista.find((p) => p.id === 'cria'),
      ].filter(Boolean)
    }
    return lista.filter((p) => p.id !== 'gallo')
  }
  if (especie === 'otra') {
    if (sexo === 'macho') return lista.filter((p) => p.id !== 'lechera')
    return lista.filter((p) => p.id !== 'reproductor')
  }
  return lista
}

/**
 * Etapas de cerdo según el sexo:
 * los machos no pueden ser "Cerda gestante / lactante"; en su lugar tienen "Verraco (reproductor)".
 */
export function getPigStagesFor(sexo) {
  if (sexo === 'macho') {
    return [
      ...PIG_STAGES.filter((e) => e.id !== 'reproductora'),
      { id: 'verraco', label: 'Verraco (reproductor)', rango: 'reproducción', desde: null, hasta: null },
    ]
  }
  return PIG_STAGES
}

/** Todas las etapas de cerdo, incluidas las de machos (para validar datos guardados). */
export const ALL_PIG_STAGE_IDS = [...PIG_STAGES.map((e) => e.id), 'verraco']

export function getPigStageAny(id) {
  if (id === 'verraco') return { id: 'verraco', label: 'Verraco (reproductor)', rango: 'reproducción' }
  return getPigStage(id)
}

/**
 * Corrige el propósito y la etapa cuando no coinciden con el sexo.
 * Devuelve solo los campos que cambian, o {} si todo está bien.
 */
export function ajustarPorSexo(animal) {
  const cambios = {}
  const sexo = animal.sexo
  if (animal.especie === 'vaca') {
    if (sexo === 'macho' && animal.proposito === 'lechera') cambios.proposito = 'padrote'
    if (sexo !== 'macho' && animal.proposito === 'padrote') cambios.proposito = 'cria'
  }
  if (animal.especie === 'caballo' && sexo !== 'macho' && animal.proposito === 'padrillo') {
    cambios.proposito = 'cria'
  }
  if (animal.especie === 'cerdo') {
    if (sexo === 'macho' && animal.etapa === 'reproductora') cambios.etapa = 'verraco'
    if (sexo !== 'macho' && animal.etapa === 'verraco') cambios.etapa = 'reproductora'
  }
  if (animal.especie === 'cabra') {
    if (sexo === 'macho' && animal.proposito === 'lechera') cambios.proposito = 'reproductor'
    if (sexo !== 'macho' && animal.proposito === 'reproductor') cambios.proposito = 'cria'
  }
  if (animal.especie === 'oveja') {
    if (sexo !== 'macho' && animal.proposito === 'reproductor') cambios.proposito = 'cria'
  }
  if (animal.especie === 'ave') {
    if (sexo === 'macho' && animal.proposito === 'ponedora') cambios.proposito = 'gallo'
    if (sexo !== 'macho' && animal.proposito === 'gallo') cambios.proposito = 'ponedora'
  }
  if (animal.especie === 'otra') {
    if (sexo === 'macho' && animal.proposito === 'lechera') cambios.proposito = 'reproductor'
    if (sexo !== 'macho' && animal.proposito === 'reproductor') cambios.proposito = 'cria'
  }
  return cambios
}

/** Palabras extra para que el buscador encuentre toros, chivos, carneros, gallinas y especies personalizadas. */
export function getSearchWords(animal) {
  const palabras = [getPurposeLabel(animal.especie, animal.proposito), getSpeciesDisplayLabel(animal)]
  if (animal.proposito === 'padrote') palabras.push('toro padrote reproductor')
  if (animal.proposito === 'padrillo') palabras.push('padrillo reproductor caballo')
  if (animal.etapa === 'verraco') palabras.push('verraco reproductor cerdo')
  if (animal.especie === 'vaca' && animal.sexo === 'macho') palabras.push('toro')
  if (animal.especie === 'cabra') palabras.push('cabra chivo caprino')
  if (animal.especie === 'oveja') palabras.push('oveja ovino carnero borrego')
  if (animal.especie === 'ave') palabras.push('ave gallina pollo gallo ponedora corral')
  if (animal.especie === 'otra' && animal.especiePersonalizada) palabras.push(animal.especiePersonalizada)
  const edadTexto = formatAge(animal.edad)
  if (edadTexto) palabras.push(edadTexto)
  return palabras.join(' ').toLowerCase()
}

export function getPigStage(id) {
  return PIG_STAGES.find((e) => e.id === id) ?? null
}

export function getFishStageLabel(id) {
  return FISH_STAGES.find((e) => e.id === id)?.label ?? ''
}
