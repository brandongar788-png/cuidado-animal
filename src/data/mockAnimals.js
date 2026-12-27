// Datos de ejemplo para ver cómo funciona la app.
// Más adelante estos datos pueden venir de una base de datos o de un backend.
//
// Campos nuevos (opcionales):
// - sexo: 'hembra', 'macho' o 'mixto' (lotes de peces)
// - raza: raza o variedad del animal (en peces, la variedad)
// - etapa: etapa del cerdo (preiniciador, iniciador, levante, engorde, reproductora)
// - fechaIngreso: fecha de siembra de un lote de peces
// - gestacion: { activa: true, fechaMonta: 'AAAA-MM-DD' } en hembras gestantes

export const mockAnimals = [
  {
    id: 'a1',
    esEjemplo: true, // animal de ejemplo (se puede borrar con \"Borrar animales de ejemplo\")
    nombre: 'Lucero',
    sexo: 'hembra',
    especie: 'vaca',
    proposito: 'lechera',
    raza: 'Holstein',
    pesoKg: 480,
    edad: { valor: 4, unidad: 'anos' },
    fotoUrl: '',
    vacunas: {
      nombreVacuna: 'Fiebre aftosa',
      ultimaVacuna: '2026-06-15',
      proximaVacuna: '2026-12-15',
    },
    gestacion: { activa: false, fechaMonta: '' },
    notas: 'Produce en promedio 14 litros de leche al día.',
  },
  {
    id: 'a2',
    esEjemplo: true, // animal de ejemplo (se puede borrar con \"Borrar animales de ejemplo\")
    nombre: 'Canela',
    sexo: 'hembra',
    especie: 'vaca',
    proposito: 'cria',
    raza: 'Brahman',
    pesoKg: 420,
    edad: { valor: 5, unidad: 'anos' },
    fotoUrl: '',
    vacunas: {
      nombreVacuna: 'Brucelosis',
      ultimaVacuna: '2026-11-10',
      proximaVacuna: '2026-12-28',
    },
    // Gestante: con monta el 25 de marzo, el parto se calcula para el 2 de enero de 2027
    gestacion: { activa: true, fechaMonta: '2026-03-25' },
    notas: 'Mantenerla en el potrero de maternidad cuando se acerque el parto.',
  },
  {
    id: 'a3',
    esEjemplo: true, // animal de ejemplo (se puede borrar con \"Borrar animales de ejemplo\")
    nombre: 'Relámpago',
    sexo: 'macho',
    especie: 'caballo',
    proposito: 'trabajo',
    raza: 'Criollo Colombiano',
    pesoKg: 450,
    edad: { valor: 7, unidad: 'anos' },
    fotoUrl: '',
    vacunas: {
      nombreVacuna: 'Encefalitis equina',
      ultimaVacuna: '2026-03-20',
      proximaVacuna: '2027-03-20',
    },
    notas: 'Se usa para arriar el ganado. Revisar herraduras cada 6 semanas.',
  },
  {
    id: 'a6',
    esEjemplo: true, // animal de ejemplo (se puede borrar con \"Borrar animales de ejemplo\")
    nombre: 'Pinta',
    sexo: 'hembra',
    especie: 'caballo',
    proposito: 'mula',
    raza: 'Mula criolla',
    pesoKg: 380,
    edad: { valor: 6, unidad: 'anos' },
    fotoUrl: '',
    vacunas: {
      nombreVacuna: 'Tétano',
      ultimaVacuna: '2026-08-02',
      proximaVacuna: '2027-08-02',
    },
    notas: 'Carga los bultos de café. Muy noble.',
  },
  {
    id: 'a7',
    esEjemplo: true, // animal de ejemplo (se puede borrar con \"Borrar animales de ejemplo\")
    nombre: 'Platero',
    sexo: 'macho',
    especie: 'caballo',
    proposito: 'burro',
    raza: 'Burro criollo',
    pesoKg: 210,
    edad: { valor: 8, unidad: 'anos' },
    fotoUrl: '',
    vacunas: {
      nombreVacuna: 'Tétano',
      ultimaVacuna: '2026-05-14',
      proximaVacuna: '2027-05-14',
    },
    notas: 'Ayuda a traer leña y agua.',
  },
  {
    id: 'a4',
    esEjemplo: true, // animal de ejemplo (se puede borrar con \"Borrar animales de ejemplo\")
    nombre: 'Peppa',
    sexo: 'hembra',
    especie: 'cerdo',
    proposito: 'engorde',
    raza: 'Landrace',
    etapa: 'engorde',
    pesoKg: 85,
    edad: { valor: 5, unidad: 'meses' },
    fotoUrl: '',
    vacunas: {
      nombreVacuna: 'Peste porcina clásica',
      ultimaVacuna: '2026-09-05',
      proximaVacuna: '2027-03-05',
    },
    notas: 'Está en etapa de engorde.',
  },
  {
    id: 'a8',
    esEjemplo: true, // animal de ejemplo (se puede borrar con \"Borrar animales de ejemplo\")
    nombre: 'Rosita',
    sexo: 'hembra',
    especie: 'cerdo',
    proposito: 'cria',
    raza: 'Yorkshire (Large White)',
    etapa: 'reproductora',
    pesoKg: 160,
    edad: { valor: 2, unidad: 'anos' },
    fotoUrl: '',
    vacunas: {
      nombreVacuna: 'Peste porcina clásica',
      ultimaVacuna: '2026-10-01',
      proximaVacuna: '2027-04-01',
    },
    // Cerda gestante: monta el 11 de septiembre, parto aprox. el 3 de enero
    gestacion: { activa: true, fechaMonta: '2026-09-11' },
    notas: 'Segunda camada. Preparar la paridera.',
  },
  {
    id: 'a5',
    esEjemplo: true, // animal de ejemplo (se puede borrar con \"Borrar animales de ejemplo\")
    nombre: 'Capitán',
    sexo: 'macho',
    especie: 'perro',
    proposito: 'pastoreo',
    raza: 'Labrador',
    pesoKg: 22,
    edad: { valor: 3, unidad: 'anos' },
    fotoUrl: '',
    vacunas: {
      nombreVacuna: 'Antirrábica',
      ultimaVacuna: '2026-01-12',
      proximaVacuna: '2027-01-12',
    },
    notas: 'Pastorea el ganado en la noche.',
  },
  {
    id: 'a9',
    esEjemplo: true, // animal de ejemplo (se puede borrar con \"Borrar animales de ejemplo\")
    nombre: 'Toby',
    sexo: 'macho',
    especie: 'perro',
    proposito: 'guardia',
    raza: 'Mestizo / Criollo',
    pesoKg: 18,
    edad: { valor: 18, unidad: 'meses' },
    fotoUrl: '',
    vacunas: {
      nombreVacuna: 'Antirrábica',
      ultimaVacuna: '2026-07-20',
      proximaVacuna: '2027-07-20',
    },
    notas: 'Cuida la casa y avisa cuando llega alguien.',
  },
  {
    id: 'a10',
    esEjemplo: true, // animal de ejemplo (se puede borrar con \"Borrar animales de ejemplo\")
    nombre: 'Estanque 1 · Mojarra roja',
    sexo: 'mixto',
    especie: 'pez',
    proposito: 'tilapia',
    raza: 'Tilapia roja',
    pesoKg: 120, // peso aproximado de todo el lote
    edad: { valor: 5, unidad: 'meses' },
    fechaIngreso: '2026-07-15',
    fotoUrl: '',
    vacunas: { nombreVacuna: '', ultimaVacuna: '', proximaVacuna: '' },
    notas: 'Lote de 300 alevinos. Cambiar agua con cuidado.',
  },
  {
    id: 'a11',
    esEjemplo: true, // animal de ejemplo (se puede borrar con \"Borrar animales de ejemplo\")
    nombre: 'Estanque 2 · Truchas',
    sexo: 'mixto',
    especie: 'pez',
    proposito: 'trucha',
    raza: 'Trucha arcoíris',
    pesoKg: 40,
    edad: { valor: 3, unidad: 'meses' },
    fechaIngreso: '2026-09-01',
    fotoUrl: '',
    vacunas: { nombreVacuna: '', ultimaVacuna: '', proximaVacuna: '' },
    notas: 'Agua fría de la quebrada.',
  },
]
