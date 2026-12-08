-- Kart Kutusu topluluk veritabanı
-- Supabase → SQL Editor → New query → bu dosyanın tamamını yapıştır → Run

-- Kullanıcı profilleri (görünen ad)
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  username text unique not null check (char_length(username) between 3 and 24),
  created_at timestamptz default now()
);
alter table public.profiles enable row level security;
drop policy if exists "profiller herkese açık" on public.profiles;
create policy "profiller herkese açık" on public.profiles for select using (true);
drop policy if exists "kendi profilini oluştur" on public.profiles;
create policy "kendi profilini oluştur" on public.profiles for insert with check (auth.uid() = id);
drop policy if exists "kendi profilini güncelle" on public.profiles;
create policy "kendi profilini güncelle" on public.profiles for update using (auth.uid() = id);

-- Paylaşılan setler
create table if not exists public.public_sets (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users on delete cascade,
  author_name text,
  local_id text not null,
  title text not null check (char_length(title) between 1 and 120),
  description text default '' check (char_length(description) <= 500),
  from_lang text default '',
  to_lang text default '',
  cards jsonb not null check (jsonb_typeof(cards) = 'array' and jsonb_array_length(cards) between 1 and 2000),
  card_count int generated always as (jsonb_array_length(cards)) stored,
  copies int not null default 0,
  hidden boolean not null default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique (owner, local_id)
);
create index if not exists public_sets_created on public.public_sets (created_at desc);
create index if not exists public_sets_copies on public.public_sets (copies desc);

alter table public.public_sets enable row level security;
drop policy if exists "setler herkese açık" on public.public_sets;
create policy "setler herkese açık" on public.public_sets for select using (not hidden or owner = auth.uid());
drop policy if exists "kendi setini paylaş" on public.public_sets;
create policy "kendi setini paylaş" on public.public_sets for insert with check (owner = auth.uid());
drop policy if exists "kendi setini güncelle" on public.public_sets;
create policy "kendi setini güncelle" on public.public_sets for update using (owner = auth.uid());
drop policy if exists "kendi setini sil" on public.public_sets;
create policy "kendi setini sil" on public.public_sets for delete using (owner = auth.uid());

-- Sahip ve yazar adı istemciden değil, sunucudan gelir; kopya sayısı ve gizleme kullanıcıya kapalı
create or replace function public.public_sets_stamp() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if current_setting('kk.counting', true) = '1' then return new; end if;
  new.owner := auth.uid();
  new.author_name := (select username from public.profiles where id = auth.uid());
  new.updated_at := now();
  if tg_op = 'INSERT' then new.copies := 0; new.hidden := false;
  else new.copies := old.copies; new.hidden := old.hidden; new.created_at := old.created_at; end if;
  return new;
end $$;
drop trigger if exists public_sets_stamp on public.public_sets;
create trigger public_sets_stamp before insert or update on public.public_sets
for each row execute function public.public_sets_stamp();

-- Bir set kütüphaneye eklenince kopya sayısını artır
create or replace function public.count_copy(set_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform set_config('kk.counting', '1', true);
  update public.public_sets set copies = copies + 1 where id = set_id;
end $$;
grant execute on function public.count_copy(uuid) to anon, authenticated;

-- Uygunsuz içerik bildirimi (sadece sen Supabase panelinden görürsün)
create table if not exists public.reports (
  id bigint generated always as identity primary key,
  set_id uuid references public.public_sets on delete cascade,
  reporter uuid default auth.uid(),
  reason text check (char_length(reason) <= 300),
  created_at timestamptz default now()
);
alter table public.reports enable row level security;
drop policy if exists "giriş yapan bildirebilir" on public.reports;
create policy "giriş yapan bildirebilir" on public.reports for insert to authenticated with check (reporter = auth.uid());

-- İzinler
grant usage on schema public to anon, authenticated;
grant select on public.profiles to anon, authenticated;
grant insert, update on public.profiles to authenticated;
grant select on public.public_sets to anon, authenticated;
grant insert, update, delete on public.public_sets to authenticated;
grant insert on public.reports to authenticated;
grant execute on function public.count_copy(uuid) to anon, authenticated;
