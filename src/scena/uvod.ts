// Uvod: naziv se puni parfemom dok se početna učitava, zatim kamera prolazi kroz slovo T u hero.
const RIJEC = 'DEKANTCE';
const FONT = '800 expanded 100px Archivo, "Arial Black", sans-serif';

/** v ide od 0 do 1 dok se uvod otvara. Scena po njemu približava kameru. */
export const uvod = { v: 0, gotov: false };

export function preskociUvod() {
  uvod.v = 1;
  uvod.gotov = true;
}

export interface Uvod {
  napredak: (udio: number) => void;
  otvori: () => void;
  ugasi: () => void;
}

export function pokreniUvod(platno: HTMLCanvasElement, miran: boolean, naKraju: () => void): Uvod {
  const g = platno.getContext('2d')!;
  const sloj = document.createElement('canvas');
  const s = sloj.getContext('2d')!;
  const prekid = new AbortController();
  let W = 0, H = 0, cilj = 0, sad = 0, otvara = 0, spreman = false, t0 = performance.now(), pomak = t0, okvir = 0;

  const mjeri = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    platno.width = W * d; platno.height = H * d;
    g.setTransform(d, 0, 0, d, 0, 0);
  };
  mjeri();
  addEventListener('resize', mjeri, { signal: prekid.signal });
  document.documentElement.classList.add('ucitava');

  // otvori i kad učitavanje stane
  const cuvar = setInterval(() => { if (performance.now() - pomak > 20000) otvori(); }, 1000);

  function ugasi() {
    cancelAnimationFrame(okvir);
    clearInterval(cuvar);
    prekid.abort();
    document.documentElement.classList.remove('ucitava');
  }
  function otvori() { cilj = 1; spreman = true; clearInterval(cuvar); }

  function crtaj(ms: number) {
    okvir = requestAnimationFrame(crtaj);
    sad += (cilj - sad) * .055;
    const t = (ms - t0) / 1000;
    g.font = FONT;
    const sir = g.measureText(RIJEC).width, m = Math.min(W * .84, 1180) / sir, x = (W - sir * m) / 2, y = H / 2 + 35 * m;
    if (!otvara && spreman && sad > .985 && t > 1.7) otvara = ms;
    const k = otvara ? Math.min(1, (ms - otvara) / (miran ? 350 : 2300)) : 0;
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    g.clearRect(0, 0, W, H); g.fillStyle = '#050608'; g.fillRect(0, 0, W, H);
    if (!k) {
      g.save(); g.translate(x, y); g.scale(m, m); g.fillStyle = '#1c1f24'; g.fillText(RIJEC, 0, 0); g.restore();
      const d = platno.width / W;
      sloj.width = platno.width; sloj.height = Math.ceil(110 * m * d);
      s.scale(d, d); s.scale(m, m); s.font = FONT; s.fillText(RIJEC, 0, 90);
      s.globalCompositeOperation = 'source-in';
      const b = s.createLinearGradient(0, 18, 0, 92);
      b.addColorStop(0, '#f6c878'); b.addColorStop(.5, '#d98a2c'); b.addColorStop(1, '#8f4a10');
      s.fillStyle = b;
      const nivo = 93 - 78 * sad;
      s.beginPath(); s.moveTo(0, 120);
      for (let i = 0; i <= sir + 8; i += 8) s.lineTo(i, nivo + Math.sin(i * .022 + t * 3) * 2.4 * (1.02 - sad) + Math.sin(i * .05 - t * 4) * 1.2 * (1.02 - sad));
      s.lineTo(sir + 8, 120); s.fill();
      g.drawImage(sloj, 0, 0, sloj.width, sloj.height, x, y - 90 * m, sloj.width / d, sloj.height / d);
      return;
    }
    uvod.v = k;
    const e = k ** 1.7 * (1.9 - .9 * k), z = miran ? 1 : Math.exp(e * Math.log(95));
    const tx = g.measureText('DEKAN').width + g.measureText('T').width / 2, ty = -26; // sredina stabla slova T
    const cx = x + tx * m + (W / 2 - x - tx * m) * e, cy = y + ty * m + (H / 2 - y - ty * m) * e;
    g.save(); g.translate(cx, cy); g.scale(m * z, m * z); g.translate(-tx, -ty);
    g.globalCompositeOperation = 'destination-out'; g.fillText(RIJEC, 0, 0);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = Math.max(0, 1 - k * 3.2);
    g.fillStyle = '#e2a04a'; g.fillText(RIJEC, 0, 0); g.restore();
    if (miran) platno.style.opacity = String(1 - k);
    if (k >= 1) { preskociUvod(); ugasi(); naKraju(); }
  }

  document.fonts.load(FONT, RIJEC).catch(() => []).then(() => {
    if (prekid.signal.aborted) return;
    t0 = performance.now();
    okvir = requestAnimationFrame(crtaj);
  });

  return { napredak: (v) => { cilj = Math.max(cilj, v); pomak = performance.now(); }, otvori, ugasi };
}
