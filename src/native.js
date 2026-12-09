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

// Bildirimler: günde en fazla 2 tane. Sabah hedef bildirimi + akşam hatırlatması (hedef tamamlanmadıysa).
// Önümüzdeki 7 gün için tek tek kurulur; uygulama her açıldığında ve hedef tamamlandığında yeniden kurulur.
const IDS = [1, ...Array.from({ length: 7 }, (_, k) => 100 + k), ...Array.from({ length: 7 }, (_, k) => 200 + k)];
export async function remindPermission() {
  if (!isNative) {
    if (typeof Notification === 'undefined') return false;
    if (Notification.permission === 'granted') return true;
    try { return (await Notification.requestPermission()) === 'granted'; } catch { return false; }
  }
  try { const p = await LocalNotifications.requestPermissions(); return p.display === 'granted'; } catch { return false; }
}
export const goalText = (goal, due, k = 0, gd = []) => (k === 0 && due ? `🎯 Bugünkü hedefin ${goal} puan. ${due} kartın tekrar zamanı geldi.` : `🎯 Bugünkü hedefin ${goal} puan. Günlük görevlerin seni bekliyor.`) + (k === 0 && gd.length ? ` ⏰ Bugün son gün: ${gd.slice(0, 2).join(', ')}${gd.length > 2 ? '…' : ''}` : '');
export const remindText = (streak, k = 0) => k === 0 && streak > 0 ? `🔥 ${streak} günlük serin tehlikede! Hedefini tamamlamak için birkaç dakika yeter.`
  : k <= 1 && streak > 0 ? `🔥 Serini sürdür: bugün ${streak + 1}. gün olabilir.` : 'Bugünkü hedefini henüz tamamlamadın. 5 dakikalık tekrar yeter!';
export async function scheduleReminders({ on, h = 20, m = 0, goalOn, gh = 9, gm = 0, goal = 20, due = 0, gd = [], streak = 0, skipToday = false }) {
  if (!isNative) return false;
  try {
    await LocalNotifications.cancel({ notifications: IDS.map(id => ({ id })) });
    const now = new Date(), list = [];
    for (let k = 0; k < 7; k++) {
      const day = (hh, mm) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + k, hh, mm);
      const g = day(gh, gm), r = day(h, m);
      if (goalOn && !(k === 0 && (skipToday || g <= now))) list.push({ id: 200 + k, title: 'Kart Kutusu · Günün hedefi', body: goalText(goal, due, k, gd), schedule: { at: g, allowWhileIdle: true } });
      if (on && !(k === 0 && (skipToday || r <= now))) list.push({ id: 100 + k, title: 'Kart Kutusu', body: remindText(streak, k), schedule: { at: r, allowWhileIdle: true } });
    }
    if (list.length) await LocalNotifications.schedule({ notifications: list });
    return true;
  } catch (e) { return false; }
}

export function initNative() {
  if (!isNative) return;
  StatusBar.setStyle({ style: Style.Light }).catch(() => {});
  SplashScreen.hide().catch(() => {});
}

export function setBarColor(color) {
  if (!isNative || Capacitor.getPlatform() !== 'android') return;
  StatusBar.setBackgroundColor({ color }).catch(() => {});
}

// Android geri tuşu: handler true dönerse uygulama içinde kalınır, yoksa uygulama kapanır.
import { App } from '@capacitor/app';
export function onBack(handler) {
  if (!isNative) return;
  App.addListener('backButton', () => { if (!handler()) App.exitApp(); }).catch?.(() => {});
}
