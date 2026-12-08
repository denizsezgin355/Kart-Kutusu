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
export async function stop() {
  try { native ? await TextToSpeech.stop() : speechSynthesis.cancel(); } catch {}
}
export function speak(text, rate = 0.9, lang = 'de') {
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
