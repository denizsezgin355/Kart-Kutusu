// Topluluk: hesap, set paylaşma, arama. Supabase ayarlı değilse hepsi kapalıdır.
import { createClient } from '@supabase/supabase-js';
import { Preferences } from '@capacitor/preferences';
import { SUPABASE_URL, SUPABASE_ANON_KEY, AI_ENABLED } from './config.js';

export const enabled = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

// Oturum telefonda da kalıcı olsun diye Preferences ile saklanır
const storage = {
  getItem: async k => (await Preferences.get({ key: k })).value,
  setItem: (k, v) => Preferences.set({ key: k, value: v }),
  removeItem: k => Preferences.remove({ key: k }),
};
const sb = enabled ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { storage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
}) : null;

const tr = e => {
  const m = String(e?.message || e || '');
  if (/Invalid login/i.test(m)) return 'E-posta ya da şifre hatalı.';
  if (/already registered|already exists/i.test(m)) return 'Bu e-posta ile zaten bir hesap var. Giriş yapmayı dene.';
  if (/Email not confirmed/i.test(m)) return 'E-postanı henüz onaylamadın. Gelen kutundaki bağlantıya tıkla.';
  if (/Password should be/i.test(m)) return 'Şifre en az 6 karakter olmalı.';
  if (/profiles_username_key|duplicate key/i.test(m)) return 'Bu kullanıcı adı alınmış, başka bir tane dene.';
  if (/rate limit/i.test(m)) return 'Çok fazla deneme yapıldı, biraz sonra tekrar dene.';
  if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return 'İnternet bağlantısı yok.';
  return m || 'Bir şeyler ters gitti.';
};
const must = ({ data, error }) => { if (error) throw new Error(tr(error)); return data; };

let me = null; // { id, email, username }
export const user = () => me;

async function loadProfile(u) {
  if (!u) { me = null; return null; }
  const { data } = await sb.from('profiles').select('username').eq('id', u.id).maybeSingle();
  me = { id: u.id, email: u.email, username: data?.username || null, admin: false };
  try { const r = await sb.rpc('kk_is_admin'); me.admin = r.data === true; } catch { /* admin.sql kurulmamış olabilir */ }
  return me;
}

export async function init(onChange) {
  if (!enabled) return null;
  const { data } = await sb.auth.getSession();
  await loadProfile(data.session?.user);
  sb.auth.onAuthStateChange((_e, s) => { setTimeout(async () => { await loadProfile(s?.user); onChange?.(me); }, 0); });
  return me;
}

export async function signUp(email, password, username) {
  username = username.trim();
  if (!/^[\p{L}\p{N}_.]{3,24}$/u.test(username)) throw new Error('Kullanıcı adı 3–24 karakter olmalı; harf, rakam, _ ve . kullanılabilir.');
  const taken = must(await sb.from('profiles').select('id').eq('username', username).maybeSingle());
  if (taken) throw new Error('Bu kullanıcı adı alınmış, başka bir tane dene.');
  const d = must(await sb.auth.signUp({ email, password, options: { data: { username } } }));
  if (!d.session) return { confirm: true };
  must(await sb.from('profiles').insert({ id: d.user.id, username }));
  await loadProfile(d.user);
  return { confirm: false };
}

export async function signIn(email, password) {
  const d = must(await sb.auth.signInWithPassword({ email, password }));
  await loadProfile(d.user);
  // E-posta onayından sonra ilk giriş: profili kayıtta verilen adla oluştur
  if (me && !me.username && d.user.user_metadata?.username) {
    await sb.from('profiles').insert({ id: d.user.id, username: d.user.user_metadata.username });
    await loadProfile(d.user);
  }
  return me;
}

export async function setUsername(username) {
  if (!/^[\p{L}\p{N}_.]{3,24}$/u.test(username.trim())) throw new Error('Kullanıcı adı 3–24 karakter olmalı; harf, rakam, _ ve . kullanılabilir.');
  must(await sb.from('profiles').upsert({ id: me.id, username: username.trim() }));
  me.username = username.trim();
}

export async function signOut() { await sb.auth.signOut(); me = null; }

const LIST = 'id,title,description,from_lang,to_lang,card_count,copies,author_name,created_at,owner';

export async function search(q = '', limit = 24) {
  // Gizlenen setler (otomatik filtre, bildirim, yönetici) sahibine de Keşfet'te gösterilmez
  let r = sb.from('public_sets').select(LIST).eq('hidden', false).limit(limit);
  q = q.trim().replace(/[%,()*]/g, ' ').trim();
  if (q) r = r.or(`title.ilike.%${q}%,description.ilike.%${q}%,author_name.ilike.%${q}%`).order('copies', { ascending: false });
  else r = r.order('created_at', { ascending: false });
  return must(await r);
}

export async function getSet(id) {
  return must(await sb.from('public_sets').select(LIST + ',cards,local_id,hidden').eq('id', id).single());
}

export async function myShares() {
  if (!me) return [];
  return must(await sb.from('public_sets').select('id,local_id,updated_at').eq('owner', me.id));
}

export async function share(set, description = '') {
  const cards = set.cards.filter(c => c.t.trim() || c.d.trim()).map(c => [c.t, c.d]);
  if (!cards.length) throw new Error('Paylaşmak için en az bir dolu kart gerekli.');
  return must(await sb.from('public_sets').upsert({
    local_id: set.id, title: set.title || 'Adsız set', description,
    from_lang: set.from || '', to_lang: set.to || '', cards,
  }, { onConflict: 'owner,local_id' }).select('id,hidden,hidden_reason').single());
}

export async function unshare(localId) {
  must(await sb.from('public_sets').delete().eq('owner', me.id).eq('local_id', localId));
}

export async function countCopy(id) { await sb.rpc('count_copy', { set_id: id }); }

export async function report(id, reason) {
  must(await sb.from('reports').insert({ set_id: id, reason }));
}

// Sahip kendi setini topluluktan kaldırır
export async function removeOwn(id) {
  must(await sb.from('public_sets').delete().eq('id', id).eq('owner', me.id));
}

// Yönetici araçları (supabase/admin.sql)
export const isAdmin = () => !!me?.admin;
export async function modQueue() { return must(await sb.rpc('kk_mod_queue')); }
export async function modHide(id, hide) { must(await sb.rpc('kk_mod_hide', { set_id: id, hide })); }
export async function modDelete(id) { must(await sb.rpc('kk_mod_delete', { set_id: id })); }

/* Kutu Asistan: Supabase Edge Function "ask" üzerinden Claude'a gider. */
export const aiOn = () => Boolean(sb && AI_ENABLED);
export async function askAI(messages) {
  if (!sb || !AI_ENABLED) { const e = new Error('Kutu Asistan şu an kapalı. Yakında açılacak!'); e.code = 'off'; throw e; }
  if (!me) { const e = new Error('Asistanı kullanmak için giriş yapmalısın.'); e.code = 'login'; throw e; }
  const { data, error } = await sb.functions.invoke('ask', { body: { messages } });
  if (error) {
    let msg = '', code = '';
    try { const j = await error.context.json(); msg = j.message; code = j.error; } catch { /* gövde yok */ }
    if (!msg && /Failed to send|Failed to fetch|NetworkError|Load failed/i.test(String(error.message))) msg = 'İnternet bağlantısı yok ya da asistan henüz kurulmadı.';
    if (!msg && error.context?.status === 404) msg = 'Asistan henüz kurulmadı.';
    const e = new Error(msg || 'Asistana ulaşılamadı.'); e.code = code || 'api'; throw e;
  }
  return data;
}
