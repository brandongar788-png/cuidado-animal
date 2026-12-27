import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'

const FOCUSABLES =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]):not([type=hidden]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * Ventana emergente reutilizable.
 * En celular sube desde abajo (como una hoja) y en computador aparece centrada.
 *
 * Accesibilidad:
 * - Se cierra con Escape.
 * - Al abrir recibe el foco y al cerrar lo devuelve al botón que la abrió.
 * - El foco con Tab se queda dentro de la ventana.
 * Si "dirty" es true (hay cambios sin guardar), al hacer clic afuera, en la X o Escape
 * se pregunta antes de cerrar, para no perder lo escrito.
 */
export default function Modal({ open, onClose, title, children, dirty = false }) {
  const dialogoRef = useRef(null)
  const focoAnterior = useRef(null)
  const [preguntar, setPreguntar] = useState(false)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose
  const dirtyRef = useRef(dirty)
  dirtyRef.current = dirty
  const preguntarRef = useRef(preguntar)
  preguntarRef.current = preguntar

  // Intenta cerrar: si hay cambios sin guardar, primero pregunta
  const intentarCerrar = () => {
    if (dirtyRef.current) setPreguntar(true)
    else onCloseRef.current()
  }
  const intentarCerrarRef = useRef(intentarCerrar)
  intentarCerrarRef.current = intentarCerrar

  useEffect(() => {
    if (!open) {
      setPreguntar(false)
      return
    }
    focoAnterior.current = document.activeElement
    // Foco inicial dentro de la ventana
    const t = setTimeout(() => {
      const dialogo = dialogoRef.current
      if (!dialogo) return
      const primero = dialogo.querySelector('input:not([type=hidden]):not([type=file]), select, textarea')
      ;(primero ?? dialogo).focus({ preventScroll: true })
    }, 30)

    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        if (preguntarRef.current) setPreguntar(false)
        else intentarCerrarRef.current()
        return
      }
      // Mantener el foco dentro de la ventana
      if (e.key === 'Tab' && dialogoRef.current) {
        const lista = [...dialogoRef.current.querySelectorAll(FOCUSABLES)].filter((el) => el.offsetParent !== null)
        if (lista.length === 0) {
          e.preventDefault()
          dialogoRef.current.focus()
          return
        }
        const primero = lista[0]
        const ultimo = lista[lista.length - 1]
        if (e.shiftKey && (document.activeElement === primero || document.activeElement === dialogoRef.current)) {
          e.preventDefault()
          ultimo.focus()
        } else if (!e.shiftKey && document.activeElement === ultimo) {
          e.preventDefault()
          primero.focus()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      clearTimeout(t)
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      // Devolver el foco al elemento que abrió la ventana
      if (focoAnterior.current && typeof focoAnterior.current.focus === 'function') {
        focoAnterior.current.focus({ preventScroll: true })
      }
    }
  }, [open])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-stone-900/40 backdrop-blur-sm sm:items-center sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={intentarCerrar}
        >
          <motion.div
            ref={dialogoRef}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            className="relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-xl outline-none sm:max-w-lg sm:rounded-3xl"
          >
            <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4">
              <h2 className="text-lg font-bold text-stone-900">{title}</h2>
              <button
                type="button"
                onClick={intentarCerrar}
                aria-label="Cerrar"
                className="grid size-9 place-items-center rounded-full text-stone-500 transition-colors hover:bg-stone-100"
              >
                <X className="size-5" />
              </button>
            </div>

            {/* Pregunta antes de perder cambios sin guardar */}
            {preguntar && (
              <div role="alertdialog" aria-label="Cambios sin guardar" className="flex flex-wrap items-center gap-2 border-b border-amber-200 bg-amber-50 px-5 py-3 text-sm">
                <span className="flex-1 font-medium text-amber-900">Tienes cambios sin guardar. ¿Cerrar de todos modos?</span>
                <button
                  type="button"
                  onClick={() => setPreguntar(false)}
                  className="rounded-lg bg-white px-3 py-1.5 font-semibold text-stone-700 ring-1 ring-stone-200"
                >
                  Seguir editando
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPreguntar(false)
                    onClose()
                  }}
                  className="rounded-lg bg-amber-600 px-3 py-1.5 font-semibold text-white"
                >
                  Descartar
                </button>
              </div>
            )}

            <div className="overflow-y-auto px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
