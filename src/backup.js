// Yedekleme: tüm setleri tek bir .json dosyasına yazar ve geri yükler.
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export async function exportBackup(state) {
  const name = `kart-kutusu-yedek-${today()}.json`;
  const data = JSON.stringify({ app: 'kart-kutusu', version: 1, savedAt: new Date().toISOString(), sets: state.sets, boxes: state.boxes || [], classes: state.classes || [] }, null, 2);
  if (Capacitor.isNativePlatform()) {
    const { uri } = await Filesystem.writeFile({ path: name, data, directory: Directory.Cache, encoding: Encoding.UTF8 });
    await Share.share({ title: 'Kart Kutusu yedeği', files: [uri] });
  } else {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
}

// Dosyayı okuyup doğrular; geçerli setleri döndürür, geçersizse hata fırlatır.
export async function readBackup(file) {
  const j = JSON.parse(await file.text());
  const sets = Array.isArray(j) ? j : j.sets;
  if (!Array.isArray(sets)) throw new Error('Bu dosya bir Kart Kutusu yedeği değil.');
  const out = sets.filter(s => s && Array.isArray(s.cards)).map(s => ({
    id: String(s.id || Math.random().toString(36).slice(2, 9)),
    ...(typeof s.kid === 'string' ? { kid: s.kid } : {}),
    title: String(s.title || 'Adsız set'),
    from: typeof s.from === 'string' ? s.from : '', to: typeof s.to === 'string' ? s.to : '',
    best: typeof s.best === 'number' ? s.best : null,
    cards: s.cards.filter(c => c && (c.t || c.d)).map(c => ({
      id: String(c.id || Math.random().toString(36).slice(2, 9)),
      t: String(c.t ?? ''), d: String(c.d ?? ''),
      box: Math.min(5, Math.max(1, parseInt(c.box) || 1)),
    })),
  }));
  // Kutular (set klasörleri): {id, title}
  out.boxes = (Array.isArray(j.boxes) ? j.boxes : []).filter(b => b && b.id).map(b => ({ id: String(b.id), title: String(b.title || 'Adsız kutu'), at: Number(b.at) || 0 }));
  out.classes = (Array.isArray(j.classes) ? j.classes : []).filter(c => c && c.id && Array.isArray(c.sids)).map(c => ({ id: String(c.id), title: String(c.title || 'Adsız sınıf'), desc: String(c.desc || ''), sids: c.sids.map(String), at: Number(c.at) || 0 }));
  return out;
}
