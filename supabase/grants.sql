-- Uygulamanın tablolara erişim izinleri.
-- (Yeni Supabase projeleri SQL ile oluşturulan tablolara otomatik izin vermiyor.)
-- Kimin hangi satırı görüp değiştirebileceğini yine RLS kuralları belirler.
grant usage on schema public to anon, authenticated;
grant select on public.profiles to anon, authenticated;
grant insert, update on public.profiles to authenticated;
grant select on public.public_sets to anon, authenticated;
grant insert, update, delete on public.public_sets to authenticated;
grant insert on public.reports to authenticated;
grant execute on function public.count_copy(uuid) to anon, authenticated;
