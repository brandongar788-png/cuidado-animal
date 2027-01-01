# Cuidado Animal

App para el cuidado de animales de finca: fichas, vacunas, alimentación y recordatorios. Funciona con internet y también sin señal.

## Arranque local

```bash
npm install
npm run dev
```

## Nube (Supabase)

1. Ejecuta `supabase/schema.sql` en el SQL Editor.
2. Copia `.env.example` a `.env` y pega `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.
3. Para entrar con Google o Apple, sigue `supabase/oauth-google-apple.md`.

Si las claves están vacías, la app sigue en modo local.
