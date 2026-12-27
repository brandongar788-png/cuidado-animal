// Validación y preparación de fotos subidas por el usuario.

export const MAX_IMAGE_BYTES = 8 * 1024 * 1024 // 8 MB antes de comprimir
const MAX_LADO = 800 // tamaño máximo (px) de la foto guardada
export const MAX_MEGAPIXELES = 25 // fotos más grandes pueden bloquear el navegador del celular

/** Lee un archivo como Data URL. */
function readAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('No se pudo leer la imagen'))
    reader.readAsDataURL(file)
  })
}

/** Carga una imagen desde un Data URL. */
function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('El archivo no es una imagen válida'))
    img.src = src
  })
}

/**
 * Valida la foto (tipo y tamaño) y la convierte a un Data URL comprimido en JPEG.
 * Comprimirla evita llenar el almacenamiento local del navegador.
 * Lanza un Error con un mensaje en español si algo no es válido.
 */
export async function fileToCompressedDataUrl(file) {
  if (!file) throw new Error('No se seleccionó ninguna imagen')
  if (!file.type || !file.type.startsWith('image/')) {
    throw new Error('El archivo debe ser una imagen (JPG, PNG, WEBP...)')
  }
  // SVG puede contener código; para fotos de animales no lo necesitamos
  if (file.type === 'image/svg+xml') {
    throw new Error('Usa una foto en JPG, PNG o WEBP')
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error('La imagen pesa más de 8 MB. Elige una más liviana.')
  }

  const original = await readAsDataURL(file)
  const img = await loadImage(original)

  // Fotos gigantes (muchos megapíxeles) pueden quedarse sin memoria en el celular
  const ancho = img.naturalWidth || img.width
  const alto = img.naturalHeight || img.height
  if (!ancho || !alto) throw new Error('El archivo no es una imagen válida')
  if (ancho * alto > MAX_MEGAPIXELES * 1000000) {
    throw new Error('La imagen es demasiado grande (más de ' + MAX_MEGAPIXELES + ' megapíxeles). Usa una foto más pequeña.')
  }

  const escala = Math.min(1, MAX_LADO / Math.max(img.width, img.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(img.width * escala)
  canvas.height = Math.round(img.height * escala)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Tu navegador no pudo procesar la imagen')
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height)

  const dataUrl = canvas.toDataURL('image/jpeg', 0.8)
  // Algunos navegadores devuelven "data:," si no pudieron dibujar la imagen
  if (!dataUrl || dataUrl === 'data:,' || !dataUrl.startsWith('data:image/')) {
    throw new Error('No se pudo procesar la imagen. Prueba con otra foto.')
  }
  return dataUrl
}
