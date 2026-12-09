// Telefona özel özellikler. Tarayıcıda hepsi sessizce devre dışı kalır.
import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { LocalNotifications } from '@capacitor/local-notifications';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';

export const isNative = Capacitor.isNativePlatform();

export function tap(ok) {
  if (!isNative) return;
  (ok ? Haptics.impact({ style: ImpactStyle.Light })
      : Haptics.notification({ type: NotificationType.Warning })).catch(() => {});
}

// Hatırlatmalar: önümüzdeki 7 gün için tek tek kurulur; hedef tamamlanan gün atlanır.
const IDS = [1, 100, 101, 102, 103, 104, 105, 106];
export async function remindPermission() {
  if (!isNative) return false;
  try { const p = await LocalNotifications.requestPermissions(); return p.display === 'granted'; } catch { return false; }
}
export async function scheduleReminders({ on, h = 20, m = 0, streak = 0, skipToday = false }) {
  if (!isNative) return false;
  try {
    await LocalNotifications.cancel({ notifications: IDS.map(id => ({ id })) });
    if (!on) return true;
    const now = new Date(), list = [];
    for (let k = 0; k < 7; k++) {
      const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + k, h, m);
      if (k === 0 && (skipToday || at <= now)) continue;
      const body = k === 0 && streak > 0 ? `🔥 ${streak} günlük serin tehlikede! Hedefini tamamlamak için birkaç dakika yeter.`
        : k <= 1 && streak > 0 ? `🔥 Serini sürdür: bugün ${streak + 1}. gün olabilir.`
        : 'Bugünkü Almanca tekrarını yapmayı unutma. 5 dakika yeter!';
      list.push({ id: 100 + k, title: 'Flash Cards', body, schedule: { at, allowWhileIdle: true } });
    }
    if (list.length) await LocalNotifications.schedule({ notifications: list });
    return true;
  } catch (e) { return false; }
}

export function initNative() {
  if (!isNative) return;
  SplashScreen.hide().catch(() => {});
}

export function setBarColor(color, dark) {
  if (!isNative) return;
  StatusBar.setStyle({ style: dark ? Style.Dark : Style.Light }).catch(() => {});
  if (Capacitor.getPlatform() !== 'android') return;
  StatusBar.setBackgroundColor({ color }).catch(() => {});
}

// Android geri tuşu: handler true dönerse uygulama içinde kalınır, yoksa uygulama kapanır.
import { App } from '@capacitor/app';
export function onBack(handler) {
  if (!isNative) return;
  App.addListener('backButton', () => { if (!handler()) App.exitApp(); }).catch?.(() => {});
}
