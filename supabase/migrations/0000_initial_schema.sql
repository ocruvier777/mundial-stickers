-- Habilitar la extensión para UUIDs (aunque suele venir por defecto)
create extension if not exists "uuid-ossp";

-- 1. Crear tabla de perfiles (profiles)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  whatsapp text not null,
  lat double precision,
  lng double precision,
  location_name text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Crear tabla de estampas (stickers)
create table public.stickers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  number integer not null,
  type text not null check (type in ('duplicate', 'wanted')),
  quantity integer default 1,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique (user_id, number, type)
);

-- 3. Configurar Row Level Security (RLS)

-- Habilitar RLS en ambas tablas
alter table public.profiles enable row level security;
alter table public.stickers enable row level security;

-- Políticas para 'profiles'
create policy "Cualquier persona puede ver los perfiles"
  on public.profiles for select
  using ( true );

create policy "Los usuarios pueden actualizar su propio perfil"
  on public.profiles for update
  using ( auth.uid() = id );

-- Políticas para 'stickers'
create policy "Cualquier persona puede ver las estampas"
  on public.stickers for select
  using ( true );

create policy "Los usuarios pueden insertar sus propias estampas"
  on public.stickers for insert
  with check ( auth.uid() = user_id );

create policy "Los usuarios pueden actualizar sus propias estampas"
  on public.stickers for update
  using ( auth.uid() = user_id );

create policy "Los usuarios pueden borrar sus propias estampas"
  on public.stickers for delete
  using ( auth.uid() = user_id );


-- 4. Trigger para auto-crear un perfil cuando se registra un usuario
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  -- Se inserta el nuevo usuario usando metadata si está disponible (fallback vacío para no romper el insert por los NOT NULL)
  insert into public.profiles (id, name, whatsapp)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', 'Usuario Nuevo'),
    coalesce(new.raw_user_meta_data->>'whatsapp', '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- 5. Opcional: Trigger para actualizar el campo updated_at en profiles
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.handle_updated_at();
