-- Kart Kutusu Asistanı: kullanıcı başına günlük mesaj sayacı.
-- Supabase → SQL Editor'da bir kez çalıştırın.
create table if not exists public.ai_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null default current_date,
  n int not null default 0,
  primary key (user_id, day)
);
alter table public.ai_usage enable row level security; -- politika yok: yalnızca sunucu fonksiyonu erişir

-- Sayacı bir artırır; sınır aşıldıysa geri alır ve -1 döner, yoksa kalan hakkı döner.
create or replace function public.kk_ai_use(uid uuid, lim int) returns int
language plpgsql security definer set search_path = public as $$
declare c int;
begin
  insert into ai_usage (user_id, day, n) values (uid, current_date, 1)
  on conflict (user_id, day) do update set n = ai_usage.n + 1
  returning n into c;
  if c > lim then
    update ai_usage set n = n - 1 where user_id = uid and day = current_date;
    return -1;
  end if;
  return lim - c;
end $$;
revoke all on function public.kk_ai_use(uuid, int) from public, anon, authenticated;
grant execute on function public.kk_ai_use(uuid, int) to service_role;
