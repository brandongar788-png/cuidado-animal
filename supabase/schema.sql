-- Esquema de base de datos para Cuidado Animal (Supabase / PostgreSQL)
-- Ejecuta este archivo en el SQL Editor de tu proyecto de Supabase.

create table if not exists public.animales (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  datos jsonb not null,
  updated_at timestamptz not null default now(),
  deleted boolean not null default false,
  primary key (user_id, id)
);

-- Índice para traer rápido los cambios más recientes de cada finca/usuario
create index if not exists idx_animales_user_updated
  on public.animales (user_id, updated_at desc);

-- Seguridad a nivel de fila (RLS): cada usuario SOLO puede ver y modificar sus propios animales
alter table public.animales enable row level security;

drop policy if exists "animales_select_propios" on public.animales;
create policy "animales_select_propios"
  on public.animales
  for select
  using (auth.uid() = user_id);

drop policy if exists "animales_insert_propios" on public.animales;
create policy "animales_insert_propios"
  on public.animales
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "animales_update_propios" on public.animales;
create policy "animales_update_propios"
  on public.animales
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "animales_delete_propios" on public.animales;
create policy "animales_delete_propios"
  on public.animales
  for delete
  using (auth.uid() = user_id);

-- Edad opcional del animal ({ "valor": 18, "unidad": "meses" }).
-- La edad también viaja dentro de "datos", así que si esta columna no existe la app sigue funcionando.
alter table public.animales add column if not exists edad jsonb;
