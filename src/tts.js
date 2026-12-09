// Almanca seslendirme: telefonda yerel motor, webde tarayıcı sesi.
import { Capacitor } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
const native = Capacitor.isNativePlatform();
const voices = {};
const LOC = { de: 'de-DE', tr: 'tr-TR', en: 'en-US', es: 'es-ES', fr: 'fr-FR', it: 'it-IT', pt: 'pt-PT', ru: 'ru-RU', ar: 'ar-SA', nl: 'nl-NL', pl: 'pl-PL', ja: 'ja-JP', ko: 'ko-KR', zh: 'zh-CN', el: 'el-GR', uk: 'uk-UA' };
export const locale = l => LOC[(l || 'de').slice(0, 2)] || l;
function voiceFor(loc) {
  if (loc in voices) return voices[loc];
  const all = speechSynthesis.getVoices(), b = loc.slice(0, 2);
  const v = all.filter(x => x.lang.replace('_', '-').toLowerCase().startsWith(b));
  return (voices[loc] = v.find(x => x.lang.replace('_', '-') === loc && /google|premium|enhanced|natural/i.test(x.name)) || v.find(x => x.lang.replace('_', '-') === loc) || v[0] || null);
}
function pickVoice() { for (const k in voices) delete voices[k]; }
if (!native && 'speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
export const canSpeak = native || 'speechSynthesis' in window;

// Hazır ses dosyaları (Piper ve Kyutai Pocket TTS ile üretilir: tools/audio). Yoksa cihaz sesine düşer.
const cyrb53 = (str, seed = 0) => {
  let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
  for (let i = 0, ch; i < str.length; i++) { ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507); h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507); h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
};
const BASE = import.meta.env.BASE_URL + 'audio/';
let manifest = null;
const loadManifest = () => manifest || (manifest = fetch(BASE + 'manifest.json').then(r => r.ok ? r.json() : {}).then(m => {
  for (const k in m) m[k] = new Set(m[k]); return m;
}).catch(() => ({})));
loadManifest();
let clip = null;
function playClip(src, rate) {
  return new Promise(res => {
    const a = clip = new Audio(src);
    a.playbackRate = Math.max(0.5, Math.min(1.2, rate / 0.9));
    a.onended = a.onerror = a.onpause = () => res(true);
    a.play().catch(() => res(false));
  });
}
export async function stop() {
  if (clip) { try { clip.pause(); } catch {} clip = null; }
  try { native ? await TextToSpeech.stop() : speechSynthesis.cancel(); } catch {}
}
export async function speak(text, rate = 0.9, lang = 'de', voice = 'n') {
  if (String(lang).startsWith('de')) {
    const m = await loadManifest(), t = String(text).trim();
    for (const v of [voice, 'n']) {
      const h = cyrb53(v + '|' + t);
      if (m[v]?.has(h)) { if (await playClip(BASE + v + '/' + h + '.mp3', rate)) return; break; }
    }
  }
  return deviceSpeak(text, rate, lang);
}
function deviceSpeak(text, rate, lang) {
  const loc = locale(lang);
  text = String(text).replace(/[–—]/g, ',');
  if (native) return TextToSpeech.speak({ text, lang: loc, rate, category: 'playback' }).catch(() => {});
  if (!('speechSynthesis' in window)) return Promise.resolve();
  return new Promise(res => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = loc; u.rate = rate; const v = voiceFor(loc); if (v) u.voice = v;
    u.onend = u.onerror = () => res();
    speechSynthesis.speak(u);
  });
}
