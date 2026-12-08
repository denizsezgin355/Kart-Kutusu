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

const REMINDER_ID = 1;
export async function setReminder(on, dueCount) {
  if (!isNative) return false;
  try {
    await LocalNotifications.cancel({ notifications: [{ id: REMINDER_ID }] });
    if (!on) return true;
    const p = await LocalNotifications.requestPermissions();
    if (p.display !== 'granted') return false;
    await LocalNotifications.schedule({ notifications: [{
      id: REMINDER_ID,
      title: 'Kart Kutusu',
      body: dueCount ? `1. bölmede ${dueCount} kart seni bekliyor.` : 'Bugünkü tekrarını yapmayı unutma.',
      schedule: { on: { hour: 20, minute: 0 }, allowWhileIdle: true },
    }] });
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
