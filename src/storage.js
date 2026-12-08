// Kalıcı depolama: telefonda Capacitor Preferences (iOS UserDefaults / Android SharedPreferences),
// tarayıcıda localStorage kullanır. Eski web sürümündeki veriler de okunur.
import { Preferences } from '@capacitor/preferences';

export async function loadState(key) {
  try {
    const { value } = await Preferences.get({ key });
    if (value) return JSON.parse(value);
  } catch (e) { /* yoksa aşağıya düş */ }
  try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; }
}

let timer = null;
export function saveState(key, state) {
  clearTimeout(timer);
  timer = setTimeout(() => {
    Preferences.set({ key, value: JSON.stringify(state) }).catch(() => {});
  }, 150);
}
