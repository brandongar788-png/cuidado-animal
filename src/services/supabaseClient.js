// Cliente de Supabase para autenticación y sincronización en la nube.
// Si las variables de entorno no están configuradas todavía, la app sigue funcionando
// en modo local sin lanzar errores.

import { createClient } from '@supabase/supabase-js'
import { capturarRetornoOAuth } from '../utils/oauth'

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL ?? '').trim()
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim()

/** true cuando VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY están configuradas. */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

// Leer el retorno OAuth antes de crear el cliente: detectSessionInUrl consume el código de la URL.
export const oauthRetornoInicial = capturarRetornoOAuth()

/** Instancia de Supabase o null si la nube aún no está configurada. */
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: 'pkce',
      },
    })
  : null
