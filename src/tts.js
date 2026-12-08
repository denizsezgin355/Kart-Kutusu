// Almanca seslendirme: telefonda yerel motor, webde tarayıcı sesi.
import { Capacitor } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
const native = Capacitor.isNativePlatform();
let voice = null;
function pickVoice() {
  if (native || !('speechSynthesis' in window)) return;
  const v = speechSynthesis.getVoices().filter(x => /^de(-|_|$)/i.test(x.lang));
  voice = v.find(x => /de-DE/i.test(x.lang) && /google|premium|enhanced|anna|helena|katja/i.test(x.name)) || v.find(x => /de-DE/i.test(x.lang)) || v[0] || null;
}
if (!native && 'speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
export const canSpeak = native || 'speechSynthesis' in window;
export async function stop() {
  try { native ? await TextToSpeech.stop() : speechSynthesis.cancel(); } catch {}
}
export function speak(text, rate = 0.9) {
  text = String(text).replace(/[–—]/g, ',');
  if (native) return TextToSpeech.speak({ text, lang: 'de-DE', rate, category: 'playback' }).catch(() => {});
  if (!('speechSynthesis' in window)) return Promise.resolve();
  return new Promise(res => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'de-DE'; u.rate = rate; if (voice) u.voice = voice;
    u.onend = u.onerror = () => res();
    speechSynthesis.speak(u);
  });
}
