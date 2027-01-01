// Utilidades de calendario.
// - downloadICS: descarga un archivo .ics que abre el Calendario de Apple (iPhone/iPad/Mac) y Outlook.
// - getGoogleCalendarUrl: crea un enlace para agregar el evento en Google Calendar.
// - isIOSDevice: detecta iPhone/iPad para mostrar primero la opción de Apple.
//
// Un "evento" tiene esta forma:
// { id, titulo, descripcion, fecha: 'AAAA-MM-DD', hora: '08:00' (opcional) }

import { addDays, parseISODate } from './dates'

const DURACION_MINUTOS = 30

/** Detecta iPhone, iPad o iPod (incluye iPad modernos que se anuncian como Mac). */
export function isIOSDevice() {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent || ''
  const esIPhone = /iPad|iPhone|iPod/.test(ua)
  const esIPadModerno = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1
  return esIPhone || esIPadModerno
}

/**
 * Escapa texto para el formato iCalendar (RFC 5545):
 * la barra invertida, el punto y coma, la coma y los saltos de línea tienen significado especial.
 * También quitamos caracteres de control que podrían romper el archivo.
 */
export function escapeICSText(value) {
  return String(value ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r\n|\r|\n/g, '\\n')
}

/** El formato iCalendar pide líneas de máximo 75 bytes; las largas se parten con un espacio al inicio. */
function foldLine(line) {
  const encoder = new TextEncoder()
  const partes = []
  let actual = ''
  let bytes = 0
  let limite = 75
  for (const char of line) {
    const size = encoder.encode(char).length
    if (bytes + size > limite) {
      partes.push(actual)
      actual = ''
      bytes = 0
      limite = 74 // las líneas siguientes empiezan con un espacio
    }
    actual += char
    bytes += size
  }
  partes.push(actual)
  return partes.join('\r\n ')
}

const pad = (n) => String(n).padStart(2, '0')

/** Fecha y hora local en formato iCalendar: 20261228T080000 */
function toICSLocal(date) {
  return (
    `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}` +
    `T${pad(date.getHours())}${pad(date.getMinutes())}00`
  )
}

/** Fecha y hora UTC en formato iCalendar: 20261228T130000Z */
function toICSUtc(date) {
  return (
    `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}` +
    `T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`
  )
}

/**
 * Convierte una fecha y hora de Colombia (America/Bogota, UTC-5 todo el año, sin horario de verano)
 * a un Date. Así el evento cae a la hora correcta aunque el celular esté en otra zona horaria.
 */
function bogotaADate(fechaIso, hora) {
  const [y, m, d] = fechaIso.split('-').map(Number)
  const [h, mi] = hora
  return new Date(Date.UTC(y, m - 1, d, h + 5, mi, 0))
}

/** Combina 'AAAA-MM-DD' y 'HH:MM' en un Date local. */
function eventStart(evento) {
  const fecha = parseISODate(evento.fecha)
  if (!fecha) throw new Error('La fecha del evento no es válida')
  const [h, m] = /^\d{2}:\d{2}$/.test(evento.hora ?? '') ? evento.hora.split(':').map(Number) : [8, 0]
  fecha.setHours(h, m, 0, 0)
  return fecha
}

/** Genera el contenido completo de un archivo .ics con dos alarmas. */
export function buildICS(evento) {
  const inicioLocal = eventStart(evento)
  const horaEvento = [inicioLocal.getHours(), inicioLocal.getMinutes()]
  // La hora escrita se interpreta como hora de Bogotá y se guarda en UTC (termina en Z)
  const inicio = bogotaADate(evento.fecha, horaEvento)
  const fin = new Date(inicio.getTime() + DURACION_MINUTOS * 60 * 1000)
  const uid = `${String(evento.id ?? Date.now()).replace(/[^a-zA-Z0-9-_]/g, '')}-ganaderia@local`

  const lineas = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Cuidado Animal Finca//ES',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-TIMEZONE:America/Bogota',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${toICSUtc(new Date())}`,
    `DTSTART:${toICSUtc(inicio)}`,
    `DTEND:${toICSUtc(fin)}`,
    `SUMMARY:${escapeICSText(evento.titulo)}`,
    `DESCRIPTION:${escapeICSText(evento.descripcion)}`,
    // Alarma 1 día antes
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeICSText('Mañana: ' + evento.titulo)}`,
    'TRIGGER:-P1D',
    'END:VALARM',
    // Alarma la misma mañana (a la hora del evento)
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeICSText(evento.titulo)}`,
    'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ]

  // iCalendar exige saltos de línea CRLF
  return lineas.map(foldLine).join('\r\n') + '\r\n'
}

/** Nombre de archivo seguro (sin caracteres raros). */
function safeFileName(text) {
  return (
    String(text ?? 'recordatorio')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9-_ ]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .slice(0, 60) || 'recordatorio'
  )
}

/**
 * Descarga (o abre, en iPhone) el archivo .ics del recordatorio.
 * Devuelve true si se pudo generar.
 */
export function downloadICS(evento) {
  try {
    const contenido = buildICS(evento)
    const blob = new Blob([contenido], { type: 'text/calendar;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const enlace = document.createElement('a')
    enlace.href = url
    enlace.download = `${safeFileName(evento.titulo)}.ics`
    document.body.appendChild(enlace)
    enlace.click()
    enlace.remove()
    // Liberamos la memoria un poco después para que el navegador alcance a descargar
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    return true
  } catch (error) {
    console.error('No se pudo crear el archivo .ics', error)
    return false
  }
}

/** Enlace para crear el evento directamente en Google Calendar. */
export function getGoogleCalendarUrl(evento) {
  const inicio = eventStart(evento)
  const fin = new Date(inicio.getTime() + DURACION_MINUTOS * 60 * 1000)
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: String(evento.titulo ?? ''),
    dates: `${toICSLocal(inicio)}/${toICSLocal(fin)}`,
    details: String(evento.descripcion ?? ''),
  })
  // Los eventos son en hora de Colombia, aunque el navegador esté en otra zona
  params.set('ctz', 'America/Bogota')
  return `https://calendar.google.com/calendar/render?${params.toString()}`
}

/** Convierte la vacuna de un animal en un evento de calendario. */
export function vaccineToEvent(animal) {
  const vacuna = animal.vacunas?.nombreVacuna || 'Vacuna'
  return {
    id: `vacuna-${animal.id}-${animal.vacunas?.proximaVacuna ?? ''}`,
    titulo: `Vacuna ${vacuna}: ${animal.nombre}`,
    descripcion: `Recordatorio de vacunación de ${animal.nombre}. Última aplicación: ${
      animal.vacunas?.ultimaVacuna ?? 'sin registro'
    }.`,
    fecha: animal.vacunas?.proximaVacuna,
    hora: '08:00',
  }
}

// Se exporta por si luego se quieren recordatorios de varios días
export { addDays }

// ---------- Eventos nuevos: partos y cosechas ----------

/** Parto aproximado de una hembra gestante. estado = resultado de getPregnancyStatus. */
export function birthToEvent(animal, estado) {
  return {
    id: `parto-${animal.id}-${estado.fechaParto}`,
    titulo: `Parto aproximado de ${animal.nombre}`,
    descripcion: `${estado.hembra} ${animal.nombre}: monta el ${estado.fechaMonta}, gestación de unos ${estado.diasGestacion} días. Fecha aproximada, puede variar unos días.`,
    fecha: estado.fechaParto,
    hora: '07:00',
  }
}

/** Cosecha estimada de un lote de peces. info = resultado de getFishInfo. */
export function harvestToEvent(animal, info) {
  return {
    id: `cosecha-${animal.id}-${info.fechaSalida}`,
    titulo: `Cosecha estimada: ${animal.nombre}`,
    descripcion: `Lote sembrado el ${info.fechaIngreso}. Cultivo aproximado de ${info.diasCultivo} días.`,
    fecha: info.fechaSalida,
    hora: '06:00',
  }
}
