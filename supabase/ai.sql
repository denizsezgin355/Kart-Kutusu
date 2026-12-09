-- Kart Kutusu Asistanı: günlük mesaj sayaçları (kullanıcı başına + tüm kullanıcılar toplamı).
-- Supabase → SQL Editor'da bir kez çalıştırın (tekrar çalıştırmak zararsızdır).
create table if not exists public.ai_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null default current_date,
  n int not null default 0,
  primary key (user_id, day)
);
alter table public.ai_usage enable row level security; -- politika yok: yalnızca sunucu fonksiyonu erişir

drop function if exists public.kk_ai_use(uuid, int);
-- Sayacı bir artırır. Toplam günlük kota (glim) dolduysa -2, kullanıcının kotası (lim) dolduysa -1 döner
-- ve sayacı artırmaz; yoksa kullanıcının kalan hakkını döner.
create or replace function public.kk_ai_use(uid uuid, lim int, glim int) returns int
language plpgsql security definer set search_path = public as $$
declare c int; t int;
begin
  perform pg_advisory_xact_lock(hashtext('kk_ai_use'));
  select coalesce(sum(n), 0) into t from ai_usage where day = current_date;
  if t >= glim then return -2; end if;
  select coalesce(n, 0) into c from ai_usage where user_id = uid and day = current_date;
  if coalesce(c, 0) >= lim then return -1; end if;
  insert into ai_usage (user_id, day, n) values (uid, current_date, 1)
  on conflict (user_id, day) do update set n = ai_usage.n + 1
  returning n into c;
  return lim - c;
end $$;
revoke all on function public.kk_ai_use(uuid, int, int) from public, anon, authenticated;
grant execute on function public.kk_ai_use(uuid, int, int) to service_role;
