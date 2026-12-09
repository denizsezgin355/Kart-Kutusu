import '@fontsource/archivo/400.css';
import '@fontsource/archivo/600.css';
import '@fontsource/archivo/800.css';
import '@fontsource/unbounded/800.css';
import './style.css';
import './app.js';
import { isNative } from './native.js';
// Web'de çevrimdışı çalışma (uygulama içinde gerek yok)
if (!isNative && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
