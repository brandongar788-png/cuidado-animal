// Utilidades para escribir pesos.
// Se aceptan decimales con punto o con coma (450.5 o 450,5), como se escribe en Colombia.

/** Convierte el texto escrito a número. Devuelve null si está vacío o no es un número válido. */
export function parsePeso(texto) {
  if (typeof texto === 'number') return Number.isFinite(texto) ? texto : null
  if (typeof texto !== 'string') return null
  const limpio = texto.trim().replace(',', '.')
  if (!/^\d*\.?\d*$/.test(limpio) || limpio === '' || limpio === '.') return null
  const numero = Number(limpio)
  return Number.isFinite(numero) ? numero : null
}

/** Revisa si lo que se está escribiendo puede llegar a ser un peso (permite vacío, "12," o "12."). */
export function esPesoParcial(texto) {
  return texto === '' || /^\d{0,6}([.,]\d{0,2})?$/.test(texto)
}

/** Peso máximo permitido según la especie (los lotes de peces pueden pesar mucho más). */
export function pesoMaximo(especie) {
  return especie === 'pez' ? 50000 : 2000
}

/** Redondea a 1 decimal. */
export function redondearPeso(numero) {
  return Math.round(numero * 10) / 10
}
