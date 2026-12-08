-- Kart Kutusu: otomatik içerik denetimi
-- schema.sql'den SONRA çalıştır. Tekrar çalıştırmak güvenlidir.
--
-- 1) Kelime filtresi: paylaşılan setin başlığı, açıklaması ve kartları yasaklı
--    kalıplarla karşılaştırılır. Eşleşirse set otomatik gizlenir ve reports
--    tablosuna "otomatik" kaydı düşer. Sahibi düzeltirse set yeniden açılır.
-- 2) Kullanıcı bildirimleri: 3 farklı kişi bildirirse set gizlenir.
-- Listeyi Supabase → Table Editor → blocked_patterns tablosundan düzenleyebilirsin.

alter table public.public_sets add column if not exists hidden_reason text;

create table if not exists public.blocked_patterns (
  id bigint generated always as identity primary key,
  pattern text unique not null,          -- PostgreSQL düzenli ifadesi; \m kelime başı, \M kelime sonu
  note text,
  created_at timestamptz default now()
);
alter table public.blocked_patterns enable row level security;  -- kural yok: uygulamadan okunamaz

insert into public.blocked_patterns (pattern, note) values
  ('\morospu', 'tr'), ('\msiktir', 'tr'), ('\msikerim', 'tr'), ('\msikeyim', 'tr'), ('\msikik', 'tr'),
  ('\myarra[kğ]', 'tr'), ('\mamc[ıi]k', 'tr'), ('\mam[ıi]na\M', 'tr'), ('\mamk\M', 'tr'), ('\mananı s', 'tr'),
  ('\mpi[çc]\M', 'tr'), ('\mpezevenk', 'tr'), ('\mkahpe', 'tr'), ('\mibne\M', 'tr'), ('\myav[şs]ak', 'tr'),
  ('\mg[öo]t\M', 'tr'), ('\mg[öo]tveren', 'tr'), ('\mgavat', 'tr'), ('\ms[üu]rt[üu]k', 'tr'), ('\mkaltak', 'tr'),
  ('\mfuck', 'en'), ('\mmotherfuck', 'en'), ('\mshit\M', 'en'), ('\mbitch', 'en'), ('\mcunt', 'en'),
  ('\mnigg', 'en'), ('\mfaggot', 'en'), ('\mwhore', 'en'), ('\mslut', 'en'), ('\mporn', 'en'),
  ('\masshole', 'en'), ('\mpussy', 'en'), ('\mrape\M', 'en')
on conflict (pattern) do nothing;

-- Metni sadeleştir: küçük harf, sık kullanılan sayı/sembol hileleri harfe çevrilir
create or replace function public.kk_normalize(t text) returns text
language sql immutable as $$
  select translate(lower(coalesce(t, '')), '0134@$', 'oieaas');
$$;

-- Eşleşen ilk kalıbı döndürür, temizse null
create or replace function public.kk_check_text(t text) returns text
language sql stable security definer set search_path = public as $$
  select p.pattern from public.blocked_patterns p
  where public.kk_normalize(t) ~ p.pattern
  limit 1;
$$;
revoke execute on function public.kk_check_text(text) from anon, authenticated;

-- Paylaşma tetikleyicisi: sahip/yazar damgası + kelime filtresi
create or replace function public.public_sets_stamp() returns trigger
language plpgsql security definer set search_path = public as $$
declare hit text;
begin
  if current_setting('kk.counting', true) = '1' then return new; end if;
  new.owner := auth.uid();
  new.author_name := (select username from public.profiles where id = auth.uid());
  new.updated_at := now();
  if tg_op = 'INSERT' then
    new.copies := 0; new.hidden := false; new.hidden_reason := null;
  else
    new.copies := old.copies; new.hidden := old.hidden; new.hidden_reason := old.hidden_reason;
    new.created_at := old.created_at;
  end if;

  hit := public.kk_check_text(concat_ws(' ', new.title, new.description, new.cards::text));
  if hit is not null then
    new.hidden := true; new.hidden_reason := 'otomatik';
  elsif new.hidden_reason = 'otomatik' then
    new.hidden := false; new.hidden_reason := null;   -- sahibi düzeltti
  end if;
  return new;
end $$;

-- Otomatik gizlenen sete rapor kaydı düş (set id'si artık var)
create or replace function public.public_sets_autoreport() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.hidden_reason = 'otomatik' and (tg_op = 'INSERT' or old.hidden_reason is distinct from 'otomatik') then
    insert into public.reports (set_id, reporter, reason)
    values (new.id, null, 'otomatik: ' || coalesce(public.kk_check_text(concat_ws(' ', new.title, new.description, new.cards::text)), '?'));
  end if;
  return null;
end $$;
drop trigger if exists public_sets_autoreport on public.public_sets;
create trigger public_sets_autoreport after insert or update on public.public_sets
for each row execute function public.public_sets_autoreport();

-- Aynı kişi aynı seti bir kez bildirebilir
create unique index if not exists reports_once on public.reports (set_id, reporter) where reporter is not null;

-- 3 farklı kişi bildirirse gizle
create or replace function public.reports_threshold() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.reporter is not null and
     (select count(distinct reporter) from public.reports where set_id = new.set_id and reporter is not null) >= 3 then
    perform set_config('kk.counting', '1', true);
    update public.public_sets set hidden = true, hidden_reason = 'bildirim'
    where id = new.set_id and not hidden;
    perform set_config('kk.counting', '0', true);
  end if;
  return null;
end $$;
drop trigger if exists reports_threshold on public.reports;
create trigger reports_threshold after insert on public.reports
for each row execute function public.reports_threshold();

-- Kendi gizlenen setini sahibi görebilsin diye (uygulama "incelemede" yazar)
-- select kuralı schema.sql'de zaten: not hidden or owner = auth.uid()

-- İnceleme için kısayol görünümü: Supabase → Table Editor → moderation_queue
create or replace view public.moderation_queue with (security_invoker = true) as
select s.id, s.title, s.author_name, s.hidden, s.hidden_reason, s.updated_at,
       count(r.id) as report_count, max(r.reason) filter (where r.reporter is null) as auto_reason
from public.public_sets s join public.reports r on r.set_id = s.id
group by s.id order by max(r.created_at) desc;
revoke all on public.moderation_queue from anon, authenticated;
