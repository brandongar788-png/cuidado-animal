// Utilidades para el inicio de sesión con Google y Apple (OAuth de Supabase).
// Captura el retorno del proveedor ANTES de que el cliente lea la URL, traduce errores
// al español y arma el perfil visible (nombre, correo, avatar y proveedor).

const CLAVES_QUERY = ['code', 'state', 'error', 'error_description', 'error_code', 'provider']
const CLAVES_HASH = [
  'access_token',
  'refresh_token',
  'expires_in',
  'expires_at',
  'token_type',
  'provider_token',
  'provider_refresh_token',
  'error',
  'error_description',
  'error_code',
  'type',
]

const CLAVE_PROVEEDOR_PENDIENTE = 'cuidado-animal-oauth-proveedor'

export const PROVEEDORES_OAUTH = {
  google: { id: 'google', nombre: 'Google' },
  apple: { id: 'apple', nombre: 'Apple' },
}

function paramsDesdeHash(hash) {
  const limpio = String(hash || '').replace(/^#/, '')
  if (!limpio) return new URLSearchParams()
  return new URLSearchParams(limpio)
}

/**
 * Lee error, código PKCE o tokens del retorno OAuth.
 * Debe llamarse al cargar el módulo, antes de createClient({ detectSessionInUrl: true }).
 */
export function capturarRetornoOAuth(ubicacion = typeof window === 'undefined' ? null : window.location) {
  if (!ubicacion) return null

  const query = new URLSearchParams(ubicacion.search || '')
  const hash = paramsDesdeHash(ubicacion.hash)
  const error = query.get('error') || hash.get('error') || ''
  const errorDescripcion = query.get('error_description') || hash.get('error_description') || ''
  const errorCodigo = query.get('error_code') || hash.get('error_code') || ''
  const codigo = query.get('code') || ''
  const accessToken = hash.get('access_token') || ''
  const tipo = hash.get('type') || query.get('type') || ''

  const hayError = Boolean(error || errorDescripcion || errorCodigo)
  const hayExito = Boolean(codigo || accessToken)

  if (!hayError && !hayExito) return null

  return {
    error: hayError,
    errorCodigo,
    mensaje: errorDescripcion || error || errorCodigo,
    exitoPendiente: hayExito && !hayError,
    tipo,
  }
}

/** Quita de la barra de direcciones el código, los tokens o el error del retorno OAuth. */
export function limpiarUrlOAuth() {
  if (typeof window === 'undefined') return

  const url = new URL(window.location.href)
  let cambio = false

  for (const clave of CLAVES_QUERY) {
    if (url.searchParams.has(clave)) {
      url.searchParams.delete(clave)
      cambio = true
    }
  }

  if (url.hash) {
    const hash = paramsDesdeHash(url.hash)
    if (CLAVES_HASH.some((clave) => hash.has(clave))) {
      url.hash = ''
      cambio = true
    }
  }

  if (!cambio) return
  const siguiente = url.pathname + url.search + url.hash
  window.history.replaceState(window.history.state, document.title, siguiente || '/')
}

/** Origen actual de la app: localhost, Vercel o dominio propio. */
export function obtenerRedirectOAuth() {
  if (typeof window === 'undefined') return undefined
  return window.location.origin
}

export function guardarProveedorOAuthPendiente(proveedor) {
  try {
    sessionStorage.setItem(CLAVE_PROVEEDOR_PENDIENTE, proveedor)
  } catch {
    /* modo privado o almacenamiento bloqueado */
  }
}

export function leerProveedorOAuthPendiente() {
  try {
    return sessionStorage.getItem(CLAVE_PROVEEDOR_PENDIENTE) || ''
  } catch {
    return ''
  }
}

export function limpiarProveedorOAuthPendiente() {
  try {
    sessionStorage.removeItem(CLAVE_PROVEEDOR_PENDIENTE)
  } catch {
    /* ignorar */
  }
}

export function nombreProveedor(proveedor) {
  const id = String(proveedor || '').toLowerCase()
  if (id === 'google') return 'Google'
  if (id === 'apple') return 'Apple'
  if (id === 'email') return 'correo'
  return proveedor || 'cuenta'
}

/** Traduce al español los errores típicos de OAuth y de Supabase Auth. */
export function traducirErrorOAuth(mensaje) {
  const original = String(mensaje || '').trim()
  const m = original.toLowerCase()

  if (!m) return 'No se pudo completar el inicio de sesión.'

  if (
    m.includes('provider is not enabled') ||
    m.includes('unsupported provider') ||
    (m.includes('validation_failed') && m.includes('provider'))
  ) {
    return 'Ese inicio de sesión todavía no está activado. En Supabase, abre Authentication → Providers y habilita Google o Apple.'
  }
  if (
    m.includes('access_denied') ||
    m.includes('user cancelled') ||
    m.includes('user canceled') ||
    m.includes('consent_required') ||
    m.includes('access denied')
  ) {
    return 'Cancelaste el inicio de sesión o no diste permiso. Puedes intentarlo de nuevo o entrar con correo.'
  }
  if (
    m.includes('redirect') ||
    m.includes('redirect_uri') ||
    m.includes('unable to exchange') ||
    m.includes('invalid request: both auth code and code verifier')
  ) {
    return 'La dirección de retorno no coincide. Revisa en Supabase la Site URL y las Redirect URLs, y vuelve a intentar.'
  }
  if (m.includes('otp_expired') || m.includes('flow state') || m.includes('code verifier')) {
    return 'El inicio de sesión expiró o se abrió en otra pestaña. Vuelve a pulsar Continuar con Google o Apple.'
  }
  if (m.includes('server_error') || m.includes('temporarily_unavailable')) {
    return 'El proveedor no respondió. Espera un momento e inténtalo de nuevo.'
  }
  if (m.includes('failed to fetch') || m.includes('network') || m.includes('offline')) {
    return 'No se pudo conectar con el servidor. Revisa tu señal e intenta de nuevo.'
  }
  if (m.includes('popup') && (m.includes('closed') || m.includes('blocked'))) {
    return 'Se cerró la ventana de inicio de sesión. Inténtalo de nuevo.'
  }

  return original
}

function identidades(user) {
  return Array.isArray(user?.identities) ? user.identities : []
}

/** Proveedor con el que entró: google, apple, email, etc. */
export function proveedorDeUsuario(user) {
  if (!user) return ''
  const desdeApp = user.app_metadata?.provider
  if (desdeApp) return String(desdeApp).toLowerCase()
  const lista = identidades(user)
  const oauth = lista.find((item) => item?.provider === 'google' || item?.provider === 'apple')
  if (oauth?.provider) return oauth.provider
  if (lista[0]?.provider) return String(lista[0].provider).toLowerCase()
  return user.email ? 'email' : ''
}

function primerTexto(...valores) {
  for (const valor of valores) {
    const texto = String(valor || '').trim()
    if (texto) return texto
  }
  return ''
}

/** Nombre, correo (incluye Apple Relay), avatar y proveedor para mostrar en la cuenta. */
export function perfilDesdeUsuario(user) {
  if (!user) {
    return { nombre: '', correo: '', avatar: '', proveedor: '', correoPrivadoApple: false }
  }

  const meta = user.user_metadata || {}
  const identidad = identidades(user).find((item) => item?.identity_data)?.identity_data || {}
  const nombre = primerTexto(
    meta.full_name,
    meta.name,
    [meta.given_name, meta.family_name].filter(Boolean).join(' '),
    identidad.full_name,
    identidad.name,
    [identidad.given_name, identidad.family_name].filter(Boolean).join(' '),
  )
  const correo = primerTexto(user.email, meta.email, identidad.email)
  const avatar = primerTexto(meta.avatar_url, meta.picture, identidad.avatar_url, identidad.picture)
  const proveedor = proveedorDeUsuario(user)
  const correoPrivadoApple = /@privaterelay\.appleid\.com$/i.test(correo)

  return { nombre, correo, avatar, proveedor, correoPrivadoApple }
}
