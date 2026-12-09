// Bağlantıyla paylaşma: bir kutu ya da set, sıkıştırılıp bağlantının # kısmına yazılır.
// Sunucu ya da hesap gerekmez; bağlantıyı açan kişi içeriği önizleyip kendi Kutular'ına ekler.
import { Capacitor } from '@capacitor/core';
import { Share } from '@capacitor/share';

export const SITE = 'https://denizsezgin355.github.io/Kart-Kutusu/';
const MAX = 60000; // bundan uzun bağlantılar bazı uygulamalarda kırpılabilir

const b64u = bytes => { let s = ''; for (const b of bytes) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64u = str => Uint8Array.from(atob(str.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function pipe(bytes, stream) { return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer()); }

const pack = st => ({ t: String(st.title || 'Adsız set'), f: st.from || '', o: st.to || '', c: st.cards.filter(c => c.t || c.d).map(c => [c.t, c.d]) });

/** kind: 'box' | 'class' | 'set' · title · sets: set nesneleri */
export async function makeLink(kind, title, sets) {
  const json = JSON.stringify({ v: 1, k: kind, t: title, s: sets.map(pack) });
  const bytes = new TextEncoder().encode(json);
  const z = typeof CompressionStream === 'function' ? 'z' + b64u(await pipe(bytes, new CompressionStream('deflate-raw'))) : 'j' + b64u(bytes);
  const url = `${SITE}#p=${z}`;
  if (url.length > MAX) throw new Error('Bu içerik bağlantıyla paylaşmak için çok büyük. Yedek dosyasıyla paylaşabilirsin.');
  return url;
}

/** Bağlantıdaki paylaşımı okur; yoksa null. */
export async function readLink(hash = location.hash) {
  const m = /^#p=([zj])([\w-]+)$/.exec(hash);
  if (!m) return null;
  let bytes = unb64u(m[2]);
  if (m[1] === 'z') bytes = await pipe(bytes, new DecompressionStream('deflate-raw'));
  const j = JSON.parse(new TextDecoder().decode(bytes));
  if (!j || !Array.isArray(j.s)) throw new Error('Paylaşım bağlantısı okunamadı.');
  return {
    kind: ['box', 'class'].includes(j.k) ? j.k : 'set', title: String(j.t || 'Paylaşılan kutu').slice(0, 80),
    sets: j.s.filter(x => x && Array.isArray(x.c)).slice(0, 200).map(x => ({
      title: String(x.t || 'Adsız set').slice(0, 120), from: String(x.f || ''), to: String(x.o || ''),
      cards: x.c.filter(Array.isArray).slice(0, 2000).map(([t, d]) => [String(t ?? '').slice(0, 500), String(d ?? '').slice(0, 1000)]),
    })),
  };
}

/** Bağlantıyı paylaşım menüsüyle gönderir; yoksa panoya kopyalar. Dönen: 'shared' | 'copied' */
export async function sendLink(url, title) {
  const text = `Kart Kutusu'nda “${title}”`;
  if (Capacitor.isNativePlatform()) { await Share.share({ title: text, text, url }); return 'shared'; }
  if (navigator.share && matchMedia('(hover: none)').matches) {
    try { await navigator.share({ title: text, text, url }); return 'shared'; } catch (e) { if (e.name === 'AbortError') return 'shared'; }
  }
  await navigator.clipboard.writeText(url);
  return 'copied';
}
