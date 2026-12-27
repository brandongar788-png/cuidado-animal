import { LoaderCircle } from 'lucide-react'

function IconoGoogle() {
  return (
    <svg className="size-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.55-5.17 3.55-8.65z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.95-2.91l-3.88-3c-1.08.72-2.47 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.27v3.09A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.28A7.2 7.2 0 0 1 4.89 12c0-.79.14-1.56.38-2.28V6.63H1.27A12 12 0 0 0 0 12c0 1.94.46 3.77 1.27 5.37l4-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.6 4.59 1.79l3.44-3.44C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.69 1.27 6.63l4 3.09C6.22 6.86 8.87 4.75 12 4.75z"
      />
    </svg>
  )
}

function IconoApple() {
  return (
    <svg className="size-5 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16.37 12.63c.03 3.2 2.8 4.27 2.83 4.28-.02.08-.44 1.52-1.46 3.01-.88 1.29-1.79 2.57-3.23 2.6-1.41.03-1.87-.84-3.48-.84-1.62 0-2.12.81-3.46.86-1.39.06-2.45-1.4-3.34-2.68-1.82-2.63-3.21-7.43-1.34-10.68.93-1.61 2.59-2.63 4.39-2.66 1.37-.03 2.66.92 3.48.92s2.4-1.14 4.04-.97c.69.03 2.62.28 3.86 2.1-.1.06-2.3 1.34-2.29 4.06zM13.9 4.8c.74-.9 1.24-2.14 1.1-3.38-1.07.04-2.36.71-3.12 1.61-.69.8-1.29 2.08-1.13 3.3 1.19.09 2.41-.6 3.15-1.53z" />
    </svg>
  )
}

/**
 * Botones de Continuar con Google / Apple.
 * Cada uno tiene su propio estado de carga y se bloquean juntos si no hay red o nube.
 */
export default function OAuthButtons({
  online,
  configured,
  cargando = null,
  deshabilitado = false,
  onGoogle,
  onApple,
}) {
  const bloqueado = !online || !configured || deshabilitado
  const googleCargando = cargando === 'google'
  const appleCargando = cargando === 'apple'

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={onGoogle}
        disabled={bloqueado || Boolean(cargando)}
        aria-busy={googleCargando}
        className="inline-flex min-h-12 items-center justify-center gap-3 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-800 shadow-sm transition hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {googleCargando ? <LoaderCircle className="size-5 animate-spin text-stone-500" /> : <IconoGoogle />}
        {googleCargando ? 'Conectando con Google…' : 'Continuar con Google'}
      </button>

      <button
        type="button"
        onClick={onApple}
        disabled={bloqueado || Boolean(cargando)}
        aria-busy={appleCargando}
        className="inline-flex min-h-12 items-center justify-center gap-3 rounded-xl bg-black px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {appleCargando ? <LoaderCircle className="size-5 animate-spin text-white" /> : <IconoApple />}
        {appleCargando ? 'Conectando con Apple…' : 'Continuar con Apple'}
      </button>

      {!configured && (
        <p role="status" className="rounded-xl bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900">
          Para entrar con Google o Apple, primero configura Supabase con las claves de <code className="font-mono">.env.example</code>.
        </p>
      )}
      {configured && !online && (
        <p role="status" className="rounded-xl bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900">
          Sin señal no se puede entrar con Google ni Apple. Puedes seguir en modo local y entrar cuando vuelva internet.
        </p>
      )}
    </div>
  )
}
