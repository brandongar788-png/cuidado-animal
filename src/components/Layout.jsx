import { motion } from 'framer-motion'
import { House, PawPrint, Wheat, CalendarDays, WifiOff, Wifi } from 'lucide-react'

// Secciones de la app (se usan en el menú lateral y en la barra inferior)
export const NAV_ITEMS = [
  { id: 'inicio', label: 'Inicio', icon: House },
  { id: 'animales', label: 'Animales', icon: PawPrint },
  { id: 'alimentacion', label: 'Alimentación', icon: Wheat },
  { id: 'calendario', label: 'Calendario', icon: CalendarDays },
]

/**
 * Estructura general:
 * - En computador (md+): menú lateral fijo a la izquierda.
 * - En celular: barra de navegación abajo, cómoda para usar con el pulgar.
 */
export default function Layout({ currentPage, onNavigate, statusBadge = null, online = true, conexionRecuperada = false, onCerrarRecuperada, pendientesNube = 0, children }) {
  return (
    <div className="min-h-dvh md:flex">
      {/* Menú lateral (solo computador) */}
      <aside className="sticky top-0 hidden md:flex md:h-dvh md:w-64 md:shrink-0 md:flex-col md:border-r md:border-stone-200 md:bg-white md:px-4 md:py-6">
        <div className="mb-8 flex items-center gap-3 px-2">
          <span className="grid size-11 place-items-center rounded-2xl bg-emerald-700 text-2xl shadow-sm">🐄</span>
          <div>
            <p className="text-lg font-bold leading-tight text-stone-900">Cuidado Animal</p>
            <p className="text-xs text-stone-500">Mi finca</p>
          </div>
        </div>

        <nav className="flex flex-col gap-1" aria-label="Menú principal">
          {NAV_ITEMS.map((item) => {
            const activo = currentPage === item.id
            const Icon = item.icon
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={activo ? 'page' : undefined}
                className={`relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                  activo ? 'text-emerald-800' : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                }`}
              >
                {/* Indicador animado que se mueve a la opción activa */}
                {activo && (
                  <motion.span
                    layoutId="indicador-lateral"
                    className="absolute inset-0 rounded-xl bg-emerald-100"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  />
                )}
                <Icon className="relative size-5" />
                <span className="relative">{item.label}</span>
              </button>
            )
          })}
        </nav>

        <div className="mt-auto flex flex-col gap-2 px-2">
          {statusBadge}
          <p className="text-xs text-stone-400">Cuidado Animal · Funciona con o sin internet</p>
        </div>
      </aside>

      {/* Contenido */}
      <div className="flex-1">
        {/* Aviso grande cuando no hay internet (celular y computador) */}
        {!online && (
          <div
            role="status"
            aria-live="polite"
            className="mx-4 mt-4 flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-100 px-4 py-3 text-sm text-amber-950 shadow-sm md:mx-8 md:mt-6"
          >
            <WifiOff className="mt-0.5 size-5 shrink-0 text-amber-700" />
            <p>
              <strong>Estás sin conexión a internet.</strong> Puedes seguir usando la app con normalidad; tus datos se guardan en este dispositivo.
              {pendientesNube > 0 && ' Los cambios pendientes se subirán a la nube cuando vuelva la señal.'}
            </p>
          </div>
        )}
        {/* Confirmación breve al recuperar internet */}
        {online && conexionRecuperada && (
          <div
            role="status"
            aria-live="polite"
            className="mx-4 mt-4 flex items-center gap-3 rounded-2xl border border-emerald-300 bg-emerald-100 px-4 py-3 text-sm text-emerald-950 shadow-sm md:mx-8 md:mt-6"
          >
            <Wifi className="size-5 shrink-0 text-emerald-700" />
            <p className="flex-1">
              <strong>Conexión a internet recuperada.</strong> Ya estás en línea.
            </p>
            <button type="button" aria-label="Cerrar aviso de conexión" onClick={onCerrarRecuperada} className="px-1 text-emerald-800">
              ✕
            </button>
          </div>
        )}
        {/* Encabezado en celular */}
        <header className="flex items-center justify-between gap-2 px-4 pt-5 md:hidden">
          <div className="flex items-center gap-2.5">
            <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-emerald-700 text-xl">🐄</span>
            <p className="text-lg font-bold text-stone-900">Cuidado Animal</p>
          </div>
          {statusBadge}
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 pb-28 pt-5 md:px-8 md:pb-10 md:pt-8">{children}</main>
      </div>

      {/* Barra inferior (solo celular) */}
      <nav
        aria-label="Menú principal"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-stone-200 bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
      >
        <ul className="grid grid-cols-4">
          {NAV_ITEMS.map((item) => {
            const activo = currentPage === item.id
            const Icon = item.icon
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={activo ? 'page' : undefined}
                  className={`relative flex w-full flex-col items-center gap-1 py-2.5 text-xs font-medium transition-colors ${
                    activo ? 'text-emerald-700' : 'text-stone-500'
                  }`}
                >
                  {activo && (
                    <motion.span
                      layoutId="indicador-movil"
                      className="absolute top-1.5 h-7 w-12 rounded-full bg-emerald-100"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    />
                  )}
                  <Icon className="relative size-5" />
                  <span className="relative">{item.label}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </nav>
    </div>
  )
}
