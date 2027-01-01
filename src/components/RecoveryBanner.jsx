import { AlertTriangle, Download, RotateCcw, Sparkles } from 'lucide-react'

/** Descarga un texto como archivo. */
export function descargarTexto(nombre, texto, tipo = 'application/json') {
  const blob = new Blob([texto], { type: tipo })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = nombre
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/**
 * Aviso cuando los datos guardados en el navegador están dañados.
 * Los datos originales NO se borran: se guardó una copia y se puede descargar.
 */
export default function RecoveryBanner({ raw, backupKey, onEmpezarLimpio, onCargarEjemplos }) {
  return (
    <div role="alert" className="mb-5 flex flex-col gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
      <div className="flex items-start gap-2">
        <AlertTriangle className="mt-0.5 size-5 shrink-0 text-rose-600" />
        <div>
          <p className="font-bold">No se pudieron leer los datos guardados</p>
          <p className="mt-1">
            Los datos de tus animales guardados en este navegador están dañados. No los borramos: guardamos una copia
            {backupKey ? ' (' + backupKey + ')' : ''}. Puedes descargar esa copia para intentar recuperarla, o empezar de nuevo.
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => descargarTexto((backupKey ?? 'cuidado_animal_backup_corrupto') + '.txt', raw ?? '', 'text/plain')}
          className="inline-flex items-center gap-1.5 rounded-xl bg-rose-700 px-3 py-2 font-semibold text-white"
        >
          <Download className="size-4" /> Descargar copia de los datos dañados
        </button>
        <button
          type="button"
          onClick={onCargarEjemplos}
          className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 font-semibold text-stone-700 ring-1 ring-stone-200"
        >
          <Sparkles className="size-4" /> Cargar animales de ejemplo
        </button>
        <button
          type="button"
          onClick={onEmpezarLimpio}
          className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 font-semibold text-stone-700 ring-1 ring-stone-200"
        >
          <RotateCcw className="size-4" /> Empezar finca vacía
        </button>
      </div>
    </div>
  )
}
