import { Cloud, CloudUpload, LoaderCircle, Wifi, WifiOff } from 'lucide-react'

/**
 * Insignia compacta en el encabezado para ver el estado de conexión.
 * Al tocarla abre la ventana de Cuenta y sincronización.
 * - Con internet y sin nube configurada: "Con internet" (verde).
 * - Sin internet: "Sin conexión" (ámbar). Solo aparece cuando realmente no hay internet.
 */
export default function SyncStatusBadge({
  online,
  syncing,
  user,
  isConfigured,
  pendingCount,
  migracionPendiente = false,
  onClick,
  className = '',
}) {
  let texto = 'Con internet'
  let estilos = 'bg-emerald-100 text-emerald-800 ring-emerald-300 hover:bg-emerald-200/70'
  let Icon = Wifi
  let punto = true

  if (!online) {
    texto =
      pendingCount > 0 && (isConfigured || user)
        ? 'Sin conexión · ' + pendingCount + (pendingCount === 1 ? ' pendiente' : ' pendientes')
        : 'Sin conexión'
    estilos = 'bg-amber-100 text-amber-900 ring-amber-300 hover:bg-amber-200/70'
    Icon = WifiOff
    punto = false
  } else if (syncing) {
    texto = 'Sincronizando…'
    estilos = 'bg-sky-100 text-sky-800 ring-sky-200'
    Icon = LoaderCircle
    punto = false
  } else if (user) {
    punto = false
    if (pendingCount > 0) {
      texto = pendingCount + (pendingCount === 1 ? ' cambio por subir' : ' cambios por subir')
      estilos = 'bg-amber-100 text-amber-900 ring-amber-300 hover:bg-amber-200/70'
      Icon = CloudUpload
    } else if (migracionPendiente) {
      texto = 'Animales locales por subir'
      estilos = 'bg-amber-100 text-amber-900 ring-amber-300 hover:bg-amber-200/70'
      Icon = CloudUpload
    } else {
      texto = 'En línea · Sincronizado'
      estilos = 'bg-emerald-100 text-emerald-800 ring-emerald-200 hover:bg-emerald-200/70'
      Icon = Cloud
    }
  } else if (isConfigured) {
    texto = 'Con internet · Iniciar sesión'
    punto = false
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={'Estado de conexión: ' + texto}
      className={
        'inline-flex max-w-full items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 transition ' +
        estilos +
        ' ' +
        className
      }
    >
      {punto && !syncing ? (
        <span className="relative flex size-2.5 shrink-0" aria-hidden="true">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
          <span className="relative inline-flex size-2.5 rounded-full bg-emerald-600" />
        </span>
      ) : null}
      <Icon className={'size-3.5 shrink-0' + (syncing ? ' animate-spin' : '')} />
      <span className="truncate">{texto}</span>
    </button>
  )
}
