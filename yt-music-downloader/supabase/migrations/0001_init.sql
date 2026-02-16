create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key,
  email text unique,
  role text not null check (role in ('super_admin','user')),
  created_at timestamptz default now()
);

create table if not exists public.songs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  artist text,
  youtube_url text not null,
  mp3_url text not null,
  thumbnail_url text,
  duration text,
  created_at timestamptz default now()
);

create table if not exists public.playlists (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  song_ids uuid[] not null,
  created_by uuid not null,
  created_at timestamptz default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  existing_count int;
  new_role text;
begin
  select count(*) into existing_count from public.profiles;
  if existing_count = 0 then
    new_role := 'super_admin';
  else
    new_role := 'user';
  end if;

  insert into public.profiles (id, email, role)
  values (new.id, new.email, new_role)
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row
execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.songs enable row level security;
alter table public.playlists enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
for select to authenticated
using (id = auth.uid());

drop policy if exists "songs_select_all" on public.songs;
create policy "songs_select_all" on public.songs
for select to anon, authenticated
using (true);

drop policy if exists "songs_write_super_admin" on public.songs;
create policy "songs_write_super_admin" on public.songs
for all to authenticated
using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'super_admin')
)
with check (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'super_admin')
);

drop policy if exists "playlists_select_auth" on public.playlists;
create policy "playlists_select_auth" on public.playlists
for select to authenticated
using (true);

drop policy if exists "playlists_write_super_admin" on public.playlists;
create policy "playlists_write_super_admin" on public.playlists
for all to authenticated
using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'super_admin')
)
with check (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'super_admin')
);

grant select on public.songs to anon;
grant all privileges on public.songs to authenticated;
grant all privileges on public.profiles to authenticated;
grant all privileges on public.playlists to authenticated;

