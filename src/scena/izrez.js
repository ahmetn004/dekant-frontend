// Sam izrezuje bocicu iz fotografije, da se oko nje u 3D katalogu vidi dim iz scene, a ne pozadina slike.
// Racuna na jednu uspravnu bocicu blizu sredine. Kontura se trazi dinamickim programiranjem: za svaki red
// lijeva i desna ivica, tako da vani ostane mirna pozadina, a da kontura ide po vidljivim ivicama.
const SIR = 288;                                          // sirina na kojoj se racuna

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

function priprema(px, W, H) {
  const N = W * H, k = [new Float32Array(N), new Float32Array(N), new Float32Array(N)];
  for (let i = 0; i < N; i++) { const r = px[i * 4], g = px[i * 4 + 1], b = px[i * 4 + 2]; k[0][i] = .3 * r + .59 * g + .11 * b; k[1][i] = (r - g) * 1.3; k[2][i] = (g - b) * .9; }
  // blago zamucenje 3x3 gusi sum
  for (const c of k) { const t = c.slice(); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; c[i] = (t[i] * 4 + (t[i - 1] + t[i + 1] + t[i - W] + t[i + W]) * 2 + t[i - W - 1] + t[i - W + 1] + t[i + W - 1] + t[i + W + 1]) / 16; } }
  const ex = new Float32Array(N), ey = new Float32Array(N), q = new Float32Array(N);
  const zas = (g, G) => g * g / (g * g + G * G);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; let a = 0, b = 0; for (const c of k) { a += (c[i + 1] - c[i - 1]) ** 2; b += (c[i + W] - c[i - W]) ** 2; } ex[i] = zas(Math.sqrt(a), 15); ey[i] = zas(Math.sqrt(b), 15); }
  // Pozadina: boja uz lijevu i desnu ivicu slike, po redovima. Tamnije od nje je skoro sigurno bocica, jer su dim i mermer svjetliji od crnog stakla.
  const rub = Math.round(W * .1), poz = [0, 1].map((s) => k.map((c) => { const v = new Float32Array(H); for (let y = 0; y < H; y++) { let a = 0; for (let j = 2; j < rub; j++) a += c[y * W + (s ? W - 1 - j : j)]; v[y] = a / (rub - 2); } return v; }));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, u = x / (W - 1); let d = 0; for (let c = 0; c < 3; c++) d += (k[c][i] - poz[0][c][y] * (1 - u) - poz[1][c][y] * u) ** 2; const crna = Math.log((poz[0][0][y] * (1 - u) + poz[1][0][y] * u + 6) / (k[0][i] + 6)); q[i] = Math.max(zas(Math.sqrt(d), 46), zas(Math.max(0, crna), .8), ex[i], ey[i]); }
  return { L: k[0], ex, ey, q };
}

// Osa bocice: oko nje su ivice najsimetricnije
function osa(ex, W, H) {
  let naj = -1, cx = W / 2;
  for (let c = Math.round(W * .38); c <= W * .62; c++) { let s = 0; const m = Math.min(c, W - 1 - c, Math.round(W * .42)); for (let y = Math.round(H * .08); y < H * .85; y += 2) for (let j = 6; j < m; j++) { const a = ex[y * W + c - j], b = Math.max(ex[y * W + c + j], ex[y * W + c + j - 1] , ex[y * W + c + j + 1]); s += a * b; } s *= 1 - Math.abs(c / W - .5); if (s > naj) { naj = s; cx = c; } }
  return cx;
}

// Znaci dna za svaki red: vodoravna ivica, odraz na podu (kao u ogledalu) i to sto je ispod dna sve mutnije
function znaciDna({ L, ex, ey }, W, H, cx) {
  const hor = new Float32Array(H), ogl = new Float32Array(H), pad = new Float32Array(H), lg = L.map((v) => Math.log(v + 6)), en = new Float32Array(H);
  const pol = Math.round(W * .16), sir = Math.round(W * .34), x0 = Math.max(1, cx - sir), x1 = Math.min(W - 2, cx + sir);
  for (let y = 1; y < H - 1; y++) for (let x = x0; x <= x1; x++) en[y] += ex[y * W + x] + ey[y * W + x];
  for (let y = Math.round(H * .45); y < H - 14; y++) {
    for (let x = cx - pol; x <= cx + pol; x++) hor[y] += Math.max(ey[y * W + x], ey[(y - 1) * W + x]) / (2 * pol + 1);
    let sa = 0, sb = 0, aa = 0, bb = 0, ab = 0, m = 0; const K = Math.min(40, H - 2 - y);
    for (let d = 2; d < K; d += 2) for (let x = x0; x <= x1; x += 3) { const u = lg[(y - d) * W + x], v = lg[(y + d) * W + x]; sa += u; sb += v; aa += u * u; bb += v * v; ab += u * v; m++; }
    ogl[y] = Math.max(0, (ab / m - sa * sb / m / m) / Math.sqrt((aa / m - (sa / m) ** 2 + .02) * (bb / m - (sb / m) ** 2 + .02)));
    let g = 0, i = 0; for (let d = 3; d < Math.min(26, K); d++) { g += en[y - d]; i += en[y + d]; } pad[y] = (g - i) / (g + i + 1);
  }
  return { hor, ogl, pad };
}

const VAN = .055, UNUTRA = .02, IVICA = 1.15, KORAK = .16;
// Tezine su izabrane na 15 fotografija iz kataloga, prema rucno izrezanim bocicama.
const DNO = { ispod: .45, hor: 55, ogl: 40, pad: 16 };

// Prvo simetricna kontura: stanje je polusirina, 0 je red bez bocice
function simetricna({ ex, ey, q }, dno, W, H, cx) {
  const M = Math.min(cx, W - 1 - cx) - 3, BES = 1e9;
  let pr = new Float32Array(M + 1).fill(BES), kraj = { c: BES, y: 0, m: 0 }; pr[0] = 0;
  const od = Array.from({ length: H }, () => new Int16Array(M + 1));
  const zbir = new Float32Array(M + 2), ivY = new Float32Array(M + 2);
  // ono sto ostane ispod dna je odraz, pa kosta samo malo
  const ispod = new Float32Array(H + 1);
  for (let y = H - 2; y > 0; y--) { let s = 0; for (let j = 0; j <= M; j++) s += q[y * W + cx - j] + q[y * W + cx + j]; ispod[y] = ispod[y + 1] + s * VAN; }
  for (let y = 1; y < H - 1; y++) {
    for (let j = 0; j <= M; j++) { const a = y * W + cx - j, b = y * W + cx + j; zbir[j + 1] = zbir[j] + q[a] + q[b]; ivY[j + 1] = ivY[j] + 2 - Math.max(ey[a], ey[a - W]) - Math.max(ey[b], ey[b - W]); }
    const uk = zbir[M + 1], no = new Float32Array(M + 1).fill(BES);
    for (let m = 0; m <= M; m++) {
      if (m > 0 && m < 7) continue;
      let naj = BES, iz = 0;
      for (let p = 0; p <= M; p++) { if (pr[p] >= BES) continue; if (m === 0 && p !== 0) continue; const s = pr[p] + KORAK * Math.abs(ivY[m] - ivY[p]) + (p !== m ? .1 : 0); if (s < naj) { naj = s; iz = p; } }
      const vani = uk - zbir[m], un = 2 * m - zbir[m], iv = m ? Math.max(ex[y * W + cx - m], ex[y * W + cx - m - 1]) + Math.max(ex[y * W + cx + m], ex[y * W + cx + m + 1]) : 0;
      no[m] = naj + VAN * vani + (m ? UNUTRA * un - IVICA * iv + .35 : 0); od[y][m] = iz;
    }
    // zavrsetak bocice u ovom redu
    if (y > H * .45 && y < H - 15) {
      let c = BES, sm = 0; for (let m = 14; m <= M; m++) { const u = no[m] + KORAK * ivY[m] * .5; if (u < c) { c = u; sm = m; } }
      c += DNO.ispod * ispod[y + 1] - DNO.hor * dno.hor[y + 1] - DNO.ogl * dno.ogl[y + 1] - DNO.pad * dno.pad[y + 1];
      if (c < kraj.c) kraj = { c, y, m: sm };
    }
    pr = no;
  }
  const pol = new Int16Array(H); let m = kraj.m, vrh = 0;
  for (let y = kraj.y; y > 0; y--) { pol[y] = m; if (!m) { vrh = y + 1; break; } m = od[y][m]; }
  // Crna bocica na crnoj pozadini: kontura se zna uhvatiti za svijetlu etiketu. Udubljenje se popuni ako je u njemu
  // bocica, a ne pozadina, kao kod pravog suzenja izmedju cepa i tijela.
  const gore = pol.slice(), dolje = pol.slice();
  for (let y = vrh + 1; y <= kraj.y; y++) gore[y] = Math.max(gore[y], gore[y - 1]);
  for (let y = kraj.y - 1; y >= vrh; y--) dolje[y] = Math.max(dolje[y], dolje[y + 1]);
  for (let y = vrh; y <= kraj.y; y++) {
    const c = Math.min(gore[y], dolje[y]); if (c - pol[y] < 5) continue;
    let z = 0, n = 0; for (let j = pol[y] + 3; j <= c; j++) { z += q[y * W + cx - j] + q[y * W + cx + j]; n += 2; }
    if (n && z / n > .2) pol[y] = c;
  }
  return { pol, vrh, dno: kraj.y };
}

// Zatim svaka strana za sebe u uskom pojasu, za bocice koje nisu sasvim simetricne
function strana({ ex, ey, q }, W, cx, s, smjer) {
  const B = 13, n = s.dno - s.vrh + 1, D = 2 * B + 1; let pr = new Float32Array(D), od = [];
  const X = (y, j) => cx + smjer * clamp(s.pol[y] + j - B, 3, (smjer < 0 ? cx : W - 1 - cx) - 2);
  for (let t = 0; t < n; t++) {
    const y = s.vrh + t, no = new Float32Array(D), iz = new Int16Array(D);
    for (let j = 0; j < D; j++) {
      const x = X(y, j); let naj = 1e9;
      if (!t) naj = 0; else for (let p = 0; p < D; p++) { const xp = X(y - 1, p); let c = pr[p]; if (xp !== x) { const a = Math.min(x, xp), b = Math.max(x, xp); for (let u = a; u < b; u++) c += KORAK * (1.05 - Math.max(ey[y * W + u], ey[(y - 1) * W + u])); } if (c < naj) { naj = c; iz[j] = p; } }
      let vani = 0; for (let u = 1; u <= B * 2; u++) { const z = x + smjer * u; if (z < 1 || z > W - 2) break; vani += q[y * W + z]; }
      no[j] = naj + VAN * vani - IVICA * Math.max(ex[y * W + x], ex[y * W + x + smjer]) + Math.abs(j - B) * .012;
    }
    pr = no; od.push(iz);
  }
  let j = pr.indexOf(Math.min(...pr)); const v = new Float32Array(n);
  for (let t = n - 1; t >= 0; t--) { v[t] = X(s.vrh + t, j); j = od[t][j]; }
  return v;
}

const zagladi = (v) => { const m = v.map((_, i) => [v[Math.max(0, i - 1)], v[i], v[Math.min(v.length - 1, i + 1)]].sort((a, b) => a - b)[1]); return m.map((_, i) => { let s = 0, w = 0; for (let d = -2; d <= 2; d++) { const c = m[i + d]; if (c === undefined || Math.abs(c - m[i]) > 4) continue; const g = 3 - Math.abs(d); s += c * g; w += g; } return s / w; }); };

/** Kontura bocice u pikselima umanjene slike. Vraca null kad bocica nije jasno vidljiva. */
function kontura(px, W, H) {
  const p = priprema(px, W, H), cx = osa(p.ex, W, H), s = simetricna(p, znaciDna(p, W, H, cx), W, H, cx);
  const n = s.dno - s.vrh + 1; if (s.vrh < 1 || n < H * .25) return null; // nije nadjena cijela bocica
  const l = zagladi(strana(p, W, cx, s, -1)), d = zagladi(strana(p, W, cx, s, 1));
  let iv = 0; for (let t = 0; t < n; t++) { const y = s.vrh + t; iv += Math.max(p.ex[y * W + Math.round(l[t])], p.ex[y * W + Math.round(l[t]) - 1]) + Math.max(p.ex[y * W + Math.round(d[t])], p.ex[y * W + Math.min(W - 1, Math.round(d[t]) + 1)]); }
  // na dobrim fotografijama je iznad .7; ispod .5 kontura ne prati nista stvarno
  return iv / n / 2 < .5 ? null : { vrh: s.vrh, dno: s.dno, l, d };
}

/** Od slike pravi platno sa izrezanom bocicom i oblik za reljef { w, h, ext }, ili null. */
export function izrezi(slika) {
  const w = slika.naturalWidth || slika.width, h = slika.naturalHeight || slika.height, W = SIR, H = Math.round(SIR * h / w);
  const novo = (a, b) => { const c = document.createElement('canvas'); c.width = a; c.height = b; return c; };
  const malo = novo(W, H), gm = malo.getContext('2d', { willReadFrequently: true }); gm.imageSmoothingQuality = 'high'; gm.drawImage(slika, 0, 0, W, H);
  const k = kontura(gm.getImageData(0, 0, W, H).data, W, H); if (!k) return null;
  const f = w / W, n = k.l.length, x0 = Math.min(...k.l) - 1, x1 = Math.max(...k.d) + 2, y0 = k.vrh - 1, y1 = k.dno + 2;
  const c = novo(Math.round((x1 - x0) * f), Math.round((y1 - y0) * f)), g = c.getContext('2d');
  // maska se crta upola manja, pa je uvecana sama od sebe meka na ivici
  const maska = novo(Math.ceil(c.width / 2), Math.ceil(c.height / 2)), g2 = maska.getContext('2d'), z = f / 2;
  g2.beginPath(); for (let t = 0; t < n; t++) g2.lineTo((k.l[t] + .9 - x0) * z, (k.vrh + t + .5 - y0) * z); for (let t = n - 1; t >= 0; t--) g2.lineTo((k.d[t] + .1 - x0) * z, (k.vrh + t + .5 - y0) * z); g2.closePath(); g2.fill();
  g.drawImage(slika, -x0 * f, -y0 * f); g.globalCompositeOperation = 'destination-in'; g.imageSmoothingQuality = 'high'; g.drawImage(maska, 0, 0, c.width, c.height);
  const ext = Array.from({ length: 65 }, (_, i) => { const t = clamp(Math.round(i / 64 * (y1 - y0) - 1), 0, n - 1); return [(k.l[t] - x0) / (x1 - x0), (k.d[t] - x0) / (x1 - x0)]; });
  return { platno: c, w: c.width, h: c.height, ext };
}
