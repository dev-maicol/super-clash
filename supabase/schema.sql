-- Super Clash: ejecutar en Supabase SQL Editor (una sola vez por proyecto).
-- Documentación: https://supabase.com/docs/guides/auth/managing-user-data

create extension if not exists "pgcrypto";

-- Perfiles ligados a auth.users (email/contraseña en auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nombre text not null default '',
  role text not null default 'user' check (role in ('user', 'admin', 'super_admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.clans (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  tag text not null unique,
  estado text not null default 'habilitado' check (estado in ('habilitado', 'deshabilitado')),
  limite_consultas int not null default 100 check (limite_consultas >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.wars (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references auth.users (id) on delete cascade,
  info_guerra jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.leagues (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references auth.users (id) on delete cascade,
  info_liga jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.capitals (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references auth.users (id) on delete cascade,
  info_capital jsonb not null,
  created_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists clans_updated_at on public.clans;
create trigger clans_updated_at
  before update on public.clans
  for each row execute function public.set_updated_at();

-- Nuevo usuario → fila en profiles
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, nombre, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'nombre', split_part(coalesce(new.email, ''), '@', 1)),
    'user'
  );
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.clans enable row level security;
alter table public.wars enable row level security;
alter table public.leagues enable row level security;
alter table public.capitals enable row level security;

-- profiles
create policy "profiles_select_own_or_super"
  on public.profiles for select
  using (
    auth.uid() = id
    or exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'super_admin'
    )
  );

create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- clanes: cualquier usuario autenticado
create policy "clans_all_authenticated"
  on public.clans for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- historial API
create policy "wars_insert_own"
  on public.wars for insert
  with check (auth.uid() = usuario_id);

create policy "wars_select_own_or_super"
  on public.wars for select
  using (
    auth.uid() = usuario_id
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'super_admin')
  );

create policy "leagues_insert_own"
  on public.leagues for insert
  with check (auth.uid() = usuario_id);

create policy "leagues_select_own_or_super"
  on public.leagues for select
  using (
    auth.uid() = usuario_id
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'super_admin')
  );

create policy "capitals_insert_own"
  on public.capitals for insert
  with check (auth.uid() = usuario_id);

create policy "capitals_select_own_or_super"
  on public.capitals for select
  using (
    auth.uid() = usuario_id
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'super_admin')
  );
