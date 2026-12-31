import { kontura } from './kontura.js';

const SIR = 288;                                          // sirina na kojoj se racuna
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

// Racun traje i po nekoliko desetina ms, pa ide u posebnu nit da stranica za to vrijeme ne zastane.
const konturaSaStrane = (px, W, H) => new Promise((da) => {
  const ovdje = () => da(kontura(px, W, H));
  let radnik;
  try { radnik = new Worker(new URL('./kontura.radnik.js', import.meta.url), { type: 'module' }); } catch { ovdje(); return; }
  radnik.onmessage = (e) => { radnik.terminate(); da(e.data); };
  radnik.onerror = () => { radnik.terminate(); ovdje(); };
  radnik.postMessage({ px, W, H });
});

/** Od slike pravi platno sa izrezanom bocicom i oblik za reljef { w, h, ext }, ili null. */
export async function izrezi(slika) {
  const w = slika.naturalWidth || slika.width, h = slika.naturalHeight || slika.height, W = SIR, H = Math.round(SIR * h / w);
  const novo = (a, b) => { const c = document.createElement('canvas'); c.width = a; c.height = b; return c; };
  const malo = novo(W, H), gm = malo.getContext('2d', { willReadFrequently: true }); gm.imageSmoothingQuality = 'high'; gm.drawImage(slika, 0, 0, W, H);
  const k = await konturaSaStrane(gm.getImageData(0, 0, W, H).data, W, H); if (!k) return null;
  const f = w / W, n = k.l.length, x0 = Math.min(...k.l) - 1, x1 = Math.max(...k.d) + 2, y0 = k.vrh - 1, y1 = k.dno + 2;
  const c = novo(Math.round((x1 - x0) * f), Math.round((y1 - y0) * f)), g = c.getContext('2d');
  // maska se crta upola manja, pa je uvecana sama od sebe meka na ivici
  const maska = novo(Math.ceil(c.width / 2), Math.ceil(c.height / 2)), g2 = maska.getContext('2d'), z = f / 2;
  g2.beginPath(); for (let t = 0; t < n; t++) g2.lineTo((k.l[t] + .9 - x0) * z, (k.vrh + t + .5 - y0) * z); for (let t = n - 1; t >= 0; t--) g2.lineTo((k.d[t] + .1 - x0) * z, (k.vrh + t + .5 - y0) * z); g2.closePath(); g2.fill();
  g.drawImage(slika, -x0 * f, -y0 * f); g.globalCompositeOperation = 'destination-in'; g.imageSmoothingQuality = 'high'; g.drawImage(maska, 0, 0, c.width, c.height);
  const ext = Array.from({ length: 65 }, (_, i) => { const t = clamp(Math.round(i / 64 * (y1 - y0) - 1), 0, n - 1); return [(k.l[t] - x0) / (x1 - x0), (k.d[t] - x0) / (x1 - x0)]; });
  return { platno: c, w: c.width, h: c.height, ext };
}
