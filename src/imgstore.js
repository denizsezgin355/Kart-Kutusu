// Görseller: IndexedDB'de saklanır (uygulama durumunu şişirmesin diye). Durumda yalnızca kimlik tutulur.
const DB = 'kartkutusu-img', ST = 'img';
let dbp = null;
const db = () => dbp || (dbp = new Promise((res, rej) => {
  const r = indexedDB.open(DB, 1);
  r.onupgradeneeded = () => r.result.createObjectStore(ST);
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
}));
const tx = async (mode, fn) => { const d = await db(); return new Promise((res, rej) => { const t = d.transaction(ST, mode), q = fn(t.objectStore(ST)); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); }); };
const urls = new Map();

/** Görseli küçültür (en uzun kenar 1280 px, JPEG) ve saklar; kimliğini döndürür. */
export async function putImg(file) {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 1280 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.82));
  const id = 'i' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  await tx('readwrite', s => s.put(blob, id));
  return id;
}
export async function imgURL(id) {
  if (urls.has(id)) return urls.get(id);
  const blob = await tx('readonly', s => s.get(id));
  if (!blob) return '';
  const u = URL.createObjectURL(blob); urls.set(id, u); return u;
}
export async function delImg(id) { try { await tx('readwrite', s => s.delete(id)); } catch { /* yoksay */ } const u = urls.get(id); if (u) { URL.revokeObjectURL(u); urls.delete(id); } }
/** root içindeki <img data-img="id"> etiketlerinin kaynağını doldurur. */
export function hydrate(root) { root.querySelectorAll('img[data-img]').forEach(async im => { const u = await imgURL(im.dataset.img).catch(() => ''); if (u) im.src = u; else im.closest('.pimg')?.classList.add('miss'); }); }
