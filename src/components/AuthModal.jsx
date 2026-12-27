import { useEffect, useState } from 'react'
import { Cloud, CloudOff, LogIn, LogOut, RefreshCw, ShieldCheck, UserPlus, Wifi, WifiOff, AlertTriangle } from 'lucide-react'
import Modal from './Modal'
import OAuthButtons from './OAuthButtons'
import { isSupabaseConfigured, supabase } from '../services/supabaseClient'
import { formatBogotaTime } from '../utils/syncQueue'
import {
  guardarProveedorOAuthPendiente,
  nombreProveedor,
  obtenerRedirectOAuth,
  perfilDesdeUsuario,
  traducirErrorOAuth,
} from '../utils/oauth'

const inputClass =
  'w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100'

function traducirErrorAuth(mensaje) {
  const m = String(mensaje || '').toLowerCase()
  if (m.includes('invalid login credentials')) return 'Correo o contraseña incorrectos.'
  if (m.includes('user already registered') || m.includes('already been registered')) {
    return 'Ya existe una cuenta con ese correo. Prueba iniciar sesión.'
  }
  if (m.includes('email not confirmed')) return 'Revisa tu correo para confirmar la cuenta antes de entrar.'
  if (m.includes('password should be at least')) return 'La contraseña debe tener al menos 6 caracteres.'
  if (m.includes('failed to fetch') || m.includes('network')) {
    return 'No se pudo conectar con el servidor. Revisa tu señal e intenta de nuevo.'
  }
  return traducirErrorOAuth(mensaje)
}

function AvatarCuenta({ perfil }) {
  const inicial = (perfil.nombre || perfil.correo || '?').trim().charAt(0).toUpperCase()
  if (perfil.avatar) {
    return (
      <img
        src={perfil.avatar}
        alt=""
        referrerPolicy="no-referrer"
        className="size-12 shrink-0 rounded-full object-cover ring-2 ring-white"
      />
    )
  }
  return (
    <span className="grid size-12 shrink-0 place-items-center rounded-full bg-emerald-700 text-lg font-bold text-white">
      {inicial}
    </span>
  )
}

/**
 * Ventana de Cuenta y sincronización en la nube.
 * - Si Supabase no está configurado: muestra guía clara de 2 pasos + estado local.
 * - Si está configurado y no hay sesión: Google / Apple, Iniciar sesión / Crear cuenta + "Seguir solo en este dispositivo".
 * - Si hay sesión: datos de cuenta, estado de cola, última sync (hora Colombia), Sincronizar ahora y Cerrar sesión.
 */
export default function AuthModal({
  open,
  onClose,
  user,
  online,
  syncing,
  pendingCount,
  lastSyncAt,
  syncError,
  oauthError = '',
  onSyncNow,
  onSignOut,
  onAviso,
  // Permite probar el flujo de autenticación en pruebas automatizadas
  configured = isSupabaseConfigured,
  client = supabase,
}) {
  const [tab, setTab] = useState('login') // 'login' | 'signup'
  const [correo, setCorreo] = useState('')
  const [clave, setClave] = useState('')
  const [nombreFinca, setNombreFinca] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [oauthCargando, setOauthCargando] = useState(null) // 'google' | 'apple' | null
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [confirmarSalida, setConfirmarSalida] = useState(false)
  const perfil = perfilDesdeUsuario(user)

  useEffect(() => {
    if (open) {
      setError(oauthError || '')
      setInfo('')
      setConfirmarSalida(false)
      setOauthCargando(null)
    }
  }, [open, oauthError])

  const entrarConProveedor = async (proveedor) => {
    setError('')
    setInfo('')

    if (!configured || !client) {
      return setError('La nube aún no está configurada en este dispositivo.')
    }
    if (!online) {
      return setError('Sin señal en este momento. Puedes seguir trabajando en modo local y entrar cuando vuelva internet.')
    }

    setOauthCargando(proveedor)
    try {
      guardarProveedorOAuthPendiente(proveedor)
      const opciones = {
        redirectTo: obtenerRedirectOAuth(),
      }
      if (proveedor === 'google') {
        opciones.queryParams = { prompt: 'select_account' }
      }
      if (proveedor === 'apple') {
        opciones.scopes = 'name email'
      }

      const { error: authError } = await client.auth.signInWithOAuth({
        provider: proveedor,
        options: opciones,
      })
      if (authError) {
        setOauthCargando(null)
        setError(traducirErrorOAuth(authError.message))
      }
      // Si no hay error, el navegador sale hacia Google o Apple; el estado de carga se queda hasta entonces.
    } catch (err) {
      setOauthCargando(null)
      setError(traducirErrorOAuth(err?.message))
    }
  }

  const enviar = async (e) => {
    e.preventDefault()
    setError('')
    setInfo('')

    const email = correo.trim()
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return setError('Escribe un correo electrónico válido.')
    }
    if (!clave || clave.length < 6) {
      return setError('La contraseña debe tener al menos 6 caracteres.')
    }
    if (!online) {
      return setError('Sin señal en este momento. Puedes seguir trabajando en modo local y entrar cuando vuelva internet.')
    }
    if (!client) {
      return setError('La nube aún no está configurada en este dispositivo.')
    }

    setEnviando(true)
    try {
      if (tab === 'login') {
        const { error: authError } = await client.auth.signInWithPassword({ email, password: clave })
        if (authError) {
          setError(traducirErrorAuth(authError.message))
        } else {
          setClave('')
          onAviso?.('Sesión iniciada. Sincronizando tu finca…')
          onClose()
        }
      } else {
        const { data, error: authError } = await client.auth.signUp({
          email,
          password: clave,
          options: nombreFinca.trim() ? { data: { nombre_finca: nombreFinca.trim().slice(0, 60) } } : undefined,
        })
        if (authError) {
          setError(traducirErrorAuth(authError.message))
        } else if (data?.session) {
          setClave('')
          onAviso?.('Cuenta creada y sesión iniciada ✅')
          onClose()
        } else {
          setInfo('Cuenta creada. Revisa tu correo para confirmarla y luego inicia sesión.')
        }
      }
    } catch (err) {
      setError(traducirErrorAuth(err?.message))
    } finally {
      setEnviando(false)
    }
  }

  const pedirSalida = () => {
    if (pendingCount > 0 && !confirmarSalida) {
      setConfirmarSalida(true)
      return
    }
    setConfirmarSalida(false)
    onSignOut?.()
  }

  const titulo = user ? 'Cuenta y sincronización' : configured ? 'Cuenta en la nube' : 'Guardado en este dispositivo'

  return (
    <Modal open={open} onClose={onClose} title={titulo}>
      <div className="flex flex-col gap-4">
        {/* Estado actual de red */}
        <div
          className={
            'flex items-center justify-between rounded-2xl px-4 py-3 text-sm ' +
            (online ? 'bg-emerald-50 text-emerald-900' : 'bg-amber-50 text-amber-900')
          }
        >
          <span className="inline-flex items-center gap-2 font-semibold">
            {online ? <Wifi className="size-4" /> : <WifiOff className="size-4" />}
            {online ? 'Con conexión a internet' : 'Sin señal (modo sin conexión)'}
          </span>
          <span className="text-xs font-medium">
            {pendingCount === 0
              ? 'Sin pendientes'
              : pendingCount + (pendingCount === 1 ? ' cambio pendiente' : ' cambios pendientes')}
          </span>
        </div>

        {!user && error && (
          <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
            {error}
          </p>
        )}

        {/* Caso 1: Usuario con sesión iniciada */}
        {user ? (
          <>
            <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4 text-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">Cuenta activa</p>
              <div className="mt-3 flex items-start gap-3">
                <AvatarCuenta perfil={perfil} />
                <div className="min-w-0">
                  {perfil.nombre && <p className="font-bold text-stone-900">{perfil.nombre}</p>}
                  <p className={'break-all font-bold text-stone-900' + (perfil.nombre ? ' text-sm font-semibold' : '')}>
                    {perfil.correo || 'Sin correo visible'}
                  </p>
                  {perfil.correoPrivadoApple && (
                    <p className="mt-0.5 text-xs text-stone-600">Correo privado de Apple (Relay)</p>
                  )}
                  {user.user_metadata?.nombre_finca && (
                    <p className="text-xs text-stone-600">Finca: {user.user_metadata.nombre_finca}</p>
                  )}
                  {perfil.proveedor && (
                    <p className="mt-1 text-xs font-medium text-emerald-800">
                      Entraste con {nombreProveedor(perfil.proveedor)}
                    </p>
                  )}
                </div>
              </div>
              <div className="mt-3 flex flex-col gap-1 text-xs text-stone-600">
                <p>
                  <strong>Cambios por subir:</strong> {pendingCount}
                </p>
                <p>
                  <strong>Última sincronización:</strong> {formatBogotaTime(lastSyncAt)}
                </p>
              </div>
            </div>

            {syncError && (
              <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                {syncError}
              </p>
            )}

            <button
              type="button"
              onClick={onSyncNow}
              disabled={!online || syncing}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw className={'size-4' + (syncing ? ' animate-spin' : '')} />
              {syncing ? 'Sincronizando…' : 'Sincronizar ahora'}
            </button>

            {confirmarSalida ? (
              <div role="alert" className="flex flex-col gap-2 rounded-2xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">
                <p className="flex items-start gap-2 font-semibold">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" />
                  Tienes {pendingCount} {pendingCount === 1 ? 'cambio' : 'cambios'} sin subir a la nube.
                </p>
                <p className="text-xs">
                  Tus cambios seguirán guardados en este dispositivo, pero no se subirán hasta que vuelvas a iniciar sesión con esta cuenta.
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmarSalida(false)}
                    className="flex-1 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-stone-700 ring-1 ring-stone-200"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={pedirSalida}
                    className="flex-1 rounded-xl bg-rose-600 px-3 py-2 text-xs font-semibold text-white"
                  >
                    Sí, cerrar sesión
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={pedirSalida}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-stone-200 px-4 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-rose-50 hover:text-rose-700"
              >
                <LogOut className="size-4" /> Cerrar sesión
              </button>
            )}
          </>
        ) : !configured ? (
          /* Caso 2: Supabase aún no configurado (modo local listo) */
          <>
            <OAuthButtons
              online={online}
              configured={false}
              onGoogle={() => entrarConProveedor('google')}
              onApple={() => entrarConProveedor('apple')}
            />

            <div className="flex flex-col gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-stone-800">
              <p className="flex items-center gap-2 font-bold text-emerald-900">
                <Cloud className="size-4 text-emerald-700" /> Tus animales se guardan en este dispositivo
              </p>
              <p className="text-xs text-stone-600">
                La app funciona con internet y también sin señal. Ahora mismo tus animales se guardan directamente en este dispositivo, así que no se pierden aunque no haya internet.
              </p>
              <ol className="mt-1 list-decimal space-y-1.5 pl-5 text-xs text-stone-700">
                <li>
                  Abre el <strong>SQL Editor</strong> de tu proyecto en Supabase y ejecuta el archivo{' '}
                  <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px]">supabase/schema.sql</code>.
                </li>
                <li>
                  Crea un archivo <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px]">.env</code> (guíate por{' '}
                  <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px]">.env.example</code>) con{' '}
                  <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px]">VITE_SUPABASE_URL</code> y{' '}
                  <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px]">VITE_SUPABASE_ANON_KEY</code>.
                </li>
                <li>
                  Activa Google y Apple siguiendo{' '}
                  <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px]">supabase/oauth-google-apple.md</code>.
                </li>
              </ol>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-600"
            >
              <CloudOff className="size-4" /> Seguir solo en este dispositivo
            </button>
          </>
        ) : (
          /* Caso 3: Supabase configurado, sin sesión */
          <>
            <OAuthButtons
              online={online}
              configured={configured}
              cargando={oauthCargando}
              deshabilitado={enviando}
              onGoogle={() => entrarConProveedor('google')}
              onApple={() => entrarConProveedor('apple')}
            />

            <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-wide text-stone-400">
              <span className="h-px flex-1 bg-stone-200" />
              o con correo
              <span className="h-px flex-1 bg-stone-200" />
            </div>

            <div className="grid grid-cols-2 rounded-2xl bg-stone-100 p-1" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'login'}
                onClick={() => {
                  setTab('login')
                  setError('')
                  setInfo('')
                }}
                className={
                  'inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-sm font-semibold transition ' +
                  (tab === 'login' ? 'bg-white text-emerald-800 shadow-sm' : 'text-stone-600')
                }
              >
                <LogIn className="size-4" /> Iniciar sesión
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'signup'}
                onClick={() => {
                  setTab('signup')
                  setError('')
                  setInfo('')
                }}
                className={
                  'inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-sm font-semibold transition ' +
                  (tab === 'signup' ? 'bg-white text-emerald-800 shadow-sm' : 'text-stone-600')
                }
              >
                <UserPlus className="size-4" /> Crear cuenta
              </button>
            </div>

            {info && (
              <p role="status" className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
                {info}
              </p>
            )}

            <form onSubmit={enviar} noValidate className="flex flex-col gap-3">
              {tab === 'signup' && (
                <label className="flex flex-col gap-1 text-sm">
                  <span className="font-medium text-stone-700">Nombre de la finca (opcional)</span>
                  <input
                    className={inputClass}
                    value={nombreFinca}
                    maxLength={60}
                    onChange={(e) => setNombreFinca(e.target.value)}
                    placeholder="Ej: Finca La Esperanza"
                  />
                </label>
              )}

              <label className="flex flex-col gap-1 text-sm">
                <span className="font-medium text-stone-700">Correo electrónico</span>
                <input
                  type="email"
                  autoComplete="email"
                  className={inputClass}
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                  placeholder="tu@correo.com"
                />
              </label>

              <label className="flex flex-col gap-1 text-sm">
                <span className="font-medium text-stone-700">Contraseña</span>
                <input
                  type="password"
                  autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
                  className={inputClass}
                  value={clave}
                  onChange={(e) => setClave(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                />
              </label>

              <button
                type="submit"
                disabled={enviando || Boolean(oauthCargando)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:opacity-60"
              >
                <ShieldCheck className="size-4" />
                {enviando ? 'Enviando…' : tab === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}
              </button>
            </form>

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2 text-center text-xs font-semibold text-stone-500 transition hover:bg-stone-100 hover:text-stone-800"
            >
              Seguir solo en este dispositivo
            </button>
          </>
        )}

      </div>
    </Modal>
  )
}
