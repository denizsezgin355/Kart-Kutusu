// Supabase bağlantısı. Bu iki değer herkese açıktır (uygulamanın içinde durur);
// veriler veritabanındaki erişim kurallarıyla (RLS) korunur.
// Supabase → Project Settings → API (ya da "Connect") ekranından kopyalanır.
export const SUPABASE_URL = 'https://csqzhjcjaywnuxxtndjs.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_wVKXrNMM5ezHpgQDi8KgtQ_Gt-rcQW7';

// Kutu Asistan (yapay zekâ) açık mı? false iken uygulama sunucuya hiç istek göndermez, para harcanmaz.
// Açmak için: true yapın VE Supabase → Edge Functions → Secrets'a AI_ENABLED=1 ekleyin.
export const AI_ENABLED = false;
