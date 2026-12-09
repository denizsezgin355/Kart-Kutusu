-- Kart Kutusu: yönetici (moderatör) araçları
-- schema.sql ve moderation.sql'den SONRA çalıştır. Tekrar çalıştırmak güvenlidir.
--
-- Kurulum:
--   1) Bu dosyanın tamamını Supabase → SQL Editor'de çalıştır.
--   2) Kendini yönetici yap (kullanıcı adını kendi adınla değiştir):
--        insert into public.admins (user_id)
--        select id from public.profiles where username = 'KULLANICI_ADIN'
--        on conflict do nothing;
--   3) Uygulamada çıkış yapıp yeniden giriş yap. Keşfet'te "Denetim" bölümü ve
--      her topluluk setinde "Kaldır" düğmesi görünür.

create table if not exists public.admins (
  user_id uuid primary key references auth.users on delete cascade,
  created_at timestamptz default now()
);
alter table public.admins enable row level security;  -- kural yok: uygulamadan okunamaz/yazılamaz

create or replace function public.kk_is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
grant execute on function public.kk_is_admin() to authenticated;

-- Denetim listesi: bildirilen ya da gizlenen setler
create or replace function public.kk_mod_queue()
returns table (id uuid, title text, author_name text, hidden boolean, hidden_reason text,
               card_count int, report_count bigint, last_report timestamptz, reasons text)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.kk_is_admin() then raise exception 'Yetkin yok.'; end if;
  return query
  select s.id, s.title, s.author_name, s.hidden, s.hidden_reason, s.card_count,
         count(r.id), max(r.created_at), string_agg(distinct r.reason, ' · ')
  from public.public_sets s left join public.reports r on r.set_id = s.id
  group by s.id
  having count(r.id) > 0 or s.hidden
  order by max(r.created_at) desc nulls last, s.updated_at desc;
end $$;
grant execute on function public.kk_mod_queue() to authenticated;

-- Seti gizle / yeniden aç
create or replace function public.kk_mod_hide(set_id uuid, hide boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.kk_is_admin() then raise exception 'Yetkin yok.'; end if;
  perform set_config('kk.counting', '1', true);   -- sahip/yazar damgası değişmesin
  update public.public_sets
     set hidden = hide, hidden_reason = case when hide then 'yönetici' else null end
   where id = set_id;
  if not hide then delete from public.reports where reports.set_id = kk_mod_hide.set_id; end if;
  perform set_config('kk.counting', '0', true);
end $$;
grant execute on function public.kk_mod_hide(uuid, boolean) to authenticated;

-- Seti topluluktan tamamen sil (bildirimleri de silinir)
create or replace function public.kk_mod_delete(set_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.kk_is_admin() then raise exception 'Yetkin yok.'; end if;
  delete from public.public_sets where id = set_id;
end $$;
grant execute on function public.kk_mod_delete(uuid) to authenticated;
