// 3D scena: fotografije bocica kao reljef, dekanti kao pravi modeli, kamera vezana za skrol.
import * as T from 'three';
import { izrezi } from './izrez.js';

const RAZMAK = 12, UDALJ = 9.2, Z0 = -60;                 // raspored kataloga po dubini
const VIS = { baccarat: 2.75, aqua: 2.75, khamrah: 3.05, jadore: 3.4, asad: 3.45, sauvage: 3.15, silver: 3.15, aventus: 3.1, bois: 3.4, angels: 2.8, phantom: 3.05, naxos: 3.3, padrino: 3.3 };
const OBLIK = { asad: ['o', .9], jadore: ['o', .9], sauvage: ['o', .9], silver: ['o', .38], aventus: ['o', .38], bois: ['o', .2], angels: ['o', .9], phantom: ['o', .2], naxos: ['o', .8], padrino: ['o', .8], khamrah: ['u', .28], baccarat: ['u', .22], aqua: ['u', .76] };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const mix = (a, b, t) => a + (b - a) * t;

const SUM = `
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,r=0.;for(int i=0;i<5;i++){r+=a*ns(p);p=p*2.03+17.;a*=.5;}return r;}`;

// kljucni kadrovi sa glatkim prelazom (Hermite)
function kadar(K, t) {
  if (t <= K[0][0]) return K[0][1].slice();
  const n = K.length - 1;
  if (t >= K[n][0]) return K[n][1].slice();
  let i = 0; while (t > K[i + 1][0]) i++;
  const [t0, a] = K[i], [t1, b] = K[i + 1], h = t1 - t0, u = (t - t0) / h, u2 = u * u, u3 = u2 * u;
  const tan = (k, j) => k === 0 || k === n ? 0 : (K[k + 1][1][j] - K[k - 1][1][j]) / (K[k + 1][0] - K[k - 1][0]);
  return a.map((v, j) => (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * h * tan(i, j) + (3 * u2 - 2 * u3) * b[j] + (u3 - u2) * h * tan(i + 1, j));
}

const DAL = { value: 21 };                                // dokle se vidi kroz dim
// Vraća scenu sa metodom dispose(). Ako se signal prekine tokom učitavanja, sve zauzeto se oslobađa i baca se greška.
export async function napraviScenu(opcije) {
  const zadaci = []; let ugasena = false;
  const dispose = () => { if (ugasena) return; ugasena = true; for (const f of zadaci.reverse()) f(); };
  try { return { ...await sagradi(opcije, (f) => zadaci.push(f)), dispose }; } catch (e) { dispose(); throw e; }
}

const TEKSTURE = ['map', 'alphaMap', 'envMap', 'normalMap', 'roughnessMap'];
function oslobodiMaterijal(m) {
  for (const k of TEKSTURE) m[k]?.dispose();
  for (const u of Object.values(m.uniforms || {})) if (u.value?.isTexture) u.value.dispose();
  m.dispose();
}
function oslobodi(korijen) { korijen.traverse((o) => { o.geometry?.dispose(); for (const m of [o.material].flat()) if (m) oslobodiMaterijal(m); }); korijen.clear(); }

async function sagradi({ platno, svi, lista, napredak, miran, signal }, naKraju) {
  const provjeri = () => signal?.throwIfAborted();
  // etikete se crtaju ovim fontom, pa mora biti učitan prije prve
  await Promise.all(['DEKANTCE', 'šđčćž'].map((t) => document.fonts.load('800 expanded 100px Archivo', t))).catch(() => {}); provjeri();
  const r = new T.WebGLRenderer({ canvas: platno, antialias: true, alpha: true, powerPreference: 'high-performance' });
  naKraju(() => { r.dispose(); r.forceContextLoss(); });
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.autoClear = false;
  const scena = new T.Scene(), kam = new T.PerspectiveCamera(30, 1, .02, 120);
  naKraju(() => oslobodi(scena));
  scena.fog = new T.Fog('#07080a', 16, 46);

  // ---- ucitavanje sa stvarnim napretkom
  const modeli = await (await fetch('/img/modeli.json', { signal })).json();
  const heroP = svi.find((x) => x.slug === 'angels') || svi[0];
  // Parfem sa gotovom izrezanom bocicom je uvijek prikazuje. Ostalima se bocica izreze iz fotografije iz baze,
  // a ako to ne uspije (rez[put] ostane prazan), vidi se cijela fotografija sa mekim ivicama.
  const rez = {}, put = (x) => modeli[x.slug] ? `/img/${x.slug}.webp` : x.slika || '/img/mermer.jpg', oblik = (x) => modeli[x.slug] || rez[put(x)];
  const izreziTex = async (p, t) => { let z = null; try { z = await izrezi(t.image); } catch { /* slika sa tudjeg servera se ne smije citati */ } if (!z) return t; t.dispose(); rez[p] = z; return new T.CanvasTexture(z.platno); };
  const tex = {}, uToku = {}; let kraj = false; naKraju(() => { kraj = true; Object.values(tex).forEach((t) => t?.dispose()); });
  const ucitaj = (p) => uToku[p] ??= (async () => { let t = await new T.TextureLoader().loadAsync(p); if (!p.startsWith('/img/')) t = await izreziTex(p, t); t.colorSpace = T.SRGBColorSpace; t.anisotropy = Math.min(8, r.capabilities.getMaxAnisotropy()); if (kraj) t.dispose(); else tex[p] = t; })().catch((e) => { delete uToku[p]; throw e; });
  // za pocetak treba samo prva bocica i pod, a ostale se ucitavaju u dopuni()
  const poslovi = [...new Set([put(heroP), '/img/mermer.jpg'])]; let gotovo = 0;
  await Promise.all(poslovi.map(async (p) => { await ucitaj(p).catch(() => console.warn('Slika se ne učitava:', p)); napredak(++gotovo / (poslovi.length + 1)); })); provjeri();
  tex.mermer = tex['/img/mermer.jpg'];
  tex.mermer.wrapS = tex.mermer.wrapT = T.RepeatWrapping;

  // ---- studijsko svjetlo za odsjaje na staklu i plastici
  const st = new T.Scene(); st.background = new T.Color('#050506');
  const panel = (w, h, x, y, z, c, j) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(j), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); st.add(m); };
  panel(2.2, 9, -5, 1, 3.5, '#eaf1ff', 15); panel(.7, 9, 5.6, 1, 2.6, '#ffe6c4', 17); panel(8, 2, 0, 7, 0, '#ffffff', 5); panel(1.2, 7, 3.5, 0, -6, '#c8dcff', 9); panel(14, 6, 0, -6, 2, '#2a2520', 1);
  const pm = new T.PMREMGenerator(r); const okolina = pm.fromScene(st, .015); scena.environment = okolina.texture;
  oslobodi(st); pm.dispose(); naKraju(() => okolina.dispose());
  const klj = new T.DirectionalLight('#fff4e4', 1.5); klj.position.set(-4, 7, 6); scena.add(klj, klj.target);

  // ---- pozadina: dim obojen parfemom
  const ekran = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), pozS = new T.Scene(), ulS = new T.Scene(); naKraju(() => { oslobodi(pozS); oslobodi(ulS); });
  const puni = (fs, u, prov) => new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: u, transparent: prov, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: fs }));
  const uP = { t: { value: 0 }, asp: { value: 1 }, c: { value: new T.Color() }, g: { value: new T.Vector2() }, hor: { value: 0 } };
  pozS.add(puni(`varying vec2 v;uniform float t,asp,hor;uniform vec3 c;uniform vec2 g;${SUM}
    void main(){vec2 p=vec2(v.x*asp,v.y);vec2 q=p*.9+vec2(t*.018,-t*.012);float w=fb(q+1.7*fb(q*1.3+t*.02));
    float d=length((p-vec2(g.x*asp,g.y))*vec2(.62,.8));float gl=exp(-d*d*1.5);
    vec3 b=vec3(.0021,.0024,.0030);b+=mix(vec3(.03,.034,.042),c*.34,.55)*gl*(.18+1.35*smoothstep(.32,.8,w));
    b+=vec3(.010,.011,.014)*smoothstep(.45,.85,w);b*=mix(.35,1.,smoothstep(hor-.5,hor+.25,v.y));
    gl_FragColor=vec4(b,1.);
    #include <colorspace_fragment>
    gl_FragColor.rgb+=(h2(gl_FragCoord.xy+fract(t))-.5)/200.;}`, uP, false));

  // ---- unutrasnjost bocice: tecnost sa mjehuricima, preko cijelog ekrana
  const uL = { t: { value: 0 }, asp: { value: 1 }, k: { value: 0 }, o: { value: 0 }, c: { value: new T.Color() } };
  ulS.add(puni(`varying vec2 v;uniform float t,asp,k,o;uniform vec3 c;${SUM}
    void main(){vec2 p=vec2(v.x*asp,v.y);float r=length(p);
    float a=smoothstep(k*(1.25+asp),k*(1.25+asp)-.35,r+.10*fb(p*2.+t));
    float lin=-1.5+3.1*o+.13*sin(p.x*2.6+t*2.)+.10*fb(vec2(p.x*2.,t*.7));a*=smoothstep(lin-.012,lin+.012,v.y);
    float kau=fb(p*1.5+vec2(0.,t*.5)+fb(p*2.6-t*.25)*1.3);
    vec3 b=c*(.16+1.15*exp(-r*r*.7))+c*pow(kau,3.)*2.1;b+=vec3(1.,.82,.5)*.5*exp(-pow((v.y-lin)*13.,2.));
    for(int i=0;i<26;i++){float f=float(i);float s=.012+.045*h2(vec2(f,3.));vec2 m=vec2((h2(vec2(f,1.))*2.-1.)*asp,mod(h2(vec2(f,2.))*2.6+t*(.35+7.*s),2.6)-1.3);m.x+=.05*sin(t*2.+f);
      float d=length(p-m)/s;b+=vec3(1.,.86,.62)*(.55*smoothstep(.18,0.,abs(d-.88))+.9*smoothstep(.3,0.,length((p-m)/s-vec2(-.35,.4))));}
    gl_FragColor=vec4(b,a);
    #include <colorspace_fragment>
    }`, uL, true));

  // ---- pod
  const pod = new T.Mesh(new T.PlaneGeometry(70, 900), new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { m: { value: tex.mermer } },
    vertexShader: 'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader: `varying vec3 w;uniform sampler2D m;void main(){vec2 u=w.xz*.15;vec3 c=texture2D(m,u).rgb*.75+texture2D(m,u.yx*.37+.3).rgb*.25;float d=distance(w,cameraPosition);
      gl_FragColor=vec4(c*.62,mix(.84,0.,smoothstep(8.,30.,d)));
      #include <colorspace_fragment>
      }` }));
  pod.rotation.x = -Math.PI / 2; pod.position.z = -400; pod.renderOrder = 2; scena.add(pod);

  const mrlja = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(.35, 'rgba(255,255,255,.42)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
  const krug = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const mrljaNa = (g, x, z, sx, sz, c, op, dod) => { const m = new T.Mesh(krug, new T.MeshBasicMaterial({ map: mrlja, color: c, transparent: true, opacity: op, depthWrite: false, toneMapped: false, blending: dod ? T.AdditiveBlending : T.NormalBlending })); m.position.set(x, dod ? .004 : .008, z); m.scale.set(sx, 1, sz); m.renderOrder = dod ? 3 : 4; g.add(m); };

  // ---- velika bocica: fotografija na reljefnoj mrezi
  const bocicaMat = (map, boja, odraz, kadrirano) => new T.ShaderMaterial({
    transparent: true, side: odraz ? T.DoubleSide : T.FrontSide, depthWrite: !odraz,
    uniforms: { map: { value: map }, c: { value: new T.Color(boja) }, s: { value: -1 }, vid: { value: 1 }, dal: DAL },
    vertexShader: 'varying vec2 u;varying vec3 n;varying float d;void main(){u=uv;n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);d=-q.z;gl_Position=projectionMatrix*q;}',
    fragmentShader: `varying vec2 u;varying vec3 n;varying float d;uniform sampler2D map;uniform vec3 c;uniform float s,vid,dal;
      void main(){vec4 t=texture2D(map,u);float a=smoothstep(.12,.92,t.a);
      ${kadrirano ? 'a*=smoothstep(0.,.2,u.x)*smoothstep(1.,.8,u.x)*smoothstep(0.,.16,u.y)*smoothstep(1.,.84,u.y);' : ''}if(a<.02)discard;vec3 N=normalize(n);
      float g=exp(-pow((u.x+(u.y-.5)*.32-s)*6.5,2.));vec3 b=t.rgb*(1.06+1.25*g)+vec3(.012)*g;
      b+=(c*.5+.12)*pow(1.-abs(N.z),2.4)*(.05+t.rgb)*.9;
      float f=smoothstep(16.,44.,d);b*=1.-.72*f;a*=1.-smoothstep(dal-6.,dal,d);
      ${odraz ? 'a*=.75*pow(max(0.,1.-u.y*1.9),1.6);' : ''}
      a*=smoothstep(1.2,3.,d)*vid;gl_FragColor=vec4(b,a);
      #include <colorspace_fragment>
      }` });
  function reljef(slug, m) {
    const H = VIS[slug] || clamp(3.9 - 1.3 * m.w / m.h, 2.7, 3.45), W = H * m.w / m.h, NX = 40, NY = m.ext.length - 1, [vrsta, k] = OBLIK[slug] || ['o', .4];
    const g = new T.PlaneGeometry(W, H, NX, NY), p = g.attributes.position;
    const e = m.ext.map((_, j) => { let a = 0, b = 0, n = 0; for (let q = -1; q <= 1; q++) { const v = m.ext[clamp(j + q, 0, NY)]; a += v[0]; b += v[1]; n++; } return [a / n, b / n]; });
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
      const [l, d] = e[j], q = clamp((i / NX - l) / (d - l)), pol = (d - l) * W / 2;
      const z = vrsta === 'o' ? Math.sqrt(Math.max(0, 1 - (2 * q - 1) ** 2)) * pol * k : (q < k ? q / k : (1 - q) / (1 - k)) * pol * .85;
      p.setZ(j * (NX + 1) + i, z);
    }
    g.translate(0, H / 2, 0); g.computeVertexNormals(); return { g, H, W };
  }

  // ---- dekant bocica: staklo, tecnost, etiketa, cep
  const R = .245, lat = (pts, n = 56) => new T.LatheGeometry(pts.map((q) => new T.Vector2(q[0], q[1])), n);
  const luk = (cx, cy, ra, a0, a1, n = 7) => Array.from({ length: n + 1 }, (_, i) => { const a = mix(a0, a1, i / n); return [cx + Math.cos(a) * ra, cy + Math.sin(a) * ra]; });
  const P2 = Math.PI / 2;
  const geo = {}; for (const [ml, gh, ch] of [[10, 1.665, .885], [5, 1.17, .85]]) geo[ml] = {
    gh, ch,
    staklo: lat([[0, 0], ...luk(R - .05, .05, .05, -P2, 0), ...luk(R - .06, gh - .06, .06, 0, P2), [.165, gh], [.165, gh + .16], [.15, gh + .165], [.15, gh - .01], ...luk(R - .085, gh - .075, .05, P2, 0), [R - .034, .13], [R - .07, .095], [0, .085]]),
    tecnost: lat([[0, .092], [R - .075, .1], [R - .038, .135], [R - .038, gh - .13], [R - .05, gh - .118], [0, gh - .118]]),
    etiketa: new T.CylinderGeometry(R + .003, R + .003, gh * .76, 40, 1, true, -Math.PI / 3, Math.PI * 2 / 3).translate(0, gh * .49, 0),
    cep: lat([[.17, .012], [R - .012, .012], ...luk(R - .014, .03, .014, -P2, 0, 3), ...luk(R - .05, ch - .05, .05, 0, P2), [0, ch]])
  };
  naKraju(() => { for (const q of Object.values(geo)) for (const g of Object.values(q)) g.dispose?.(); });
  const grlo = new T.CylinderGeometry(.17, .17, .17, 40).translate(0, .1, 0);
  const cepM = new T.MeshPhysicalMaterial({ color: '#060607', roughness: .2, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: .95 });
  const navM = new T.MeshPhysicalMaterial({ color: '#1a1a1d', roughness: .5 });
  const staM = new T.MeshPhysicalMaterial({ color: '#0c0d0e', roughness: .025, ior: 1.52, specularIntensity: 1, transparent: true, opacity: .3, envMapIntensity: 3.4, depthWrite: false });
  const tecnostMat = (boja) => { const m = new T.MeshPhysicalMaterial({ color: new T.Color(boja).multiplyScalar(.25), roughness: .06, ior: 1.36, envMapIntensity: .5 }), u = { value: new T.Color(boja) }; m.userData.u = u;
    m.onBeforeCompile = (s) => { s.uniforms.uT = u; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uT;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat nv=abs(dot(normal,normalize(vViewPosition)));totalEmissiveRadiance+=uT*(.10+.72*pow(nv,1.6))+uT*uT*.5*smoothstep(.45,.2,nv);'); }; return m; };
  function etiketa(x, ml) {
    const c = document.createElement('canvas'); c.width = 424; c.height = 1024; const g = c.getContext('2d');
    g.fillStyle = '#e9e8e4'; g.fillRect(0, 0, 424, 1024); g.fillStyle = x.boja; g.fillRect(0, 0, 74, 1024);
    g.save(); g.translate(0, 1024); g.rotate(-P2); g.fillStyle = '#0b0c0e';
    g.font = '800 expanded 100px Archivo, sans-serif'; g.font = `800 expanded ${100 * 930 / g.measureText('DEKANTCE').width}px Archivo, sans-serif`; g.fillText('DEKANTCE', 44, 232);
    let v = 58; g.font = `600 ${v}px Archivo, sans-serif`; while (g.measureText(x.naziv).width > 690) g.font = `600 ${--v}px Archivo, sans-serif`; g.fillText(x.naziv, 48, 314);
    g.font = '400 36px Archivo, sans-serif'; g.fillText('dekant originalnog parfema', 48, 370);
    g.font = '700 62px Archivo, sans-serif'; g.textAlign = 'right'; g.fillText(ml + ' ml', 974, 370); g.restore();
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  function dekant(x, ml, tm) {
    const g = new T.Group(), q = geo[ml], em = new T.MeshPhysicalMaterial({ color: '#c4c4c4', map: etiketa(x, ml), roughness: .55, clearcoat: .3, clearcoatRoughness: .3, envMapIntensity: .42 });
    const dio = (cilj, od) => {
      const cep = new T.Group(); cep.add(new T.Mesh(q.cep, cepM), new T.Mesh(grlo, navM)); cep.position.y = q.gh;
      const t = new T.Mesh(q.tecnost, tm), e = new T.Mesh(q.etiketa, em); cilj.add(cep, t, e);
      if (!od) { const s = new T.Mesh(q.staklo, staM); s.renderOrder = 7; cilj.add(s); } return cep;
    };
    const go = new T.Group(), dolje = new T.Group(); g.add(go, dolje); dolje.scale.y = -1;
    g.userData = { go, dolje, cep: dio(go), cep2: dio(dolje, true), em, tm, ml, skok: 0, y: 0, rot: -.17 };
    mrljaNa(g, 0, 0, .95, .8, '#000', .85); return g;
  }

  // slika dekanta za set i korpu: isti 3D model, snimljen na providnoj pozadini
  const snimci = new Map();
  function snimi(x, ml) {
    const k = kljuc(x) + ml; if (snimci.has(k)) return snimci.get(k);
    const W = 100, V = 500, tm = tecnostMat(x.tecnost), g = dekant(x, ml, tm), s = new T.Scene(), c = new T.PerspectiveCamera(9, W / V, .1, 60), o = r.getPixelRatio(), out = document.createElement('canvas');
    g.children.forEach((q) => { q.visible = q === g.userData.go; }); g.userData.go.rotation.y = -.12; s.environment = scena.environment; const l = new T.DirectionalLight('#fff4e4', 1.5); l.position.set(-4, 7, 6); s.add(l, g);
    c.position.set(0, 1.45, 17.2); c.lookAt(0, 1.27, 0); r.setPixelRatio(1); r.setSize(W, V, false); r.setClearColor('#000', 0); r.clear(); r.render(s, c);
    out.width = W; out.height = V; out.getContext('2d').drawImage(platno, 0, 0, W, V); r.setPixelRatio(o); r.setSize(w, h, false); r.clear(); g.userData.em.map.dispose(); g.userData.em.dispose(); tm.dispose(); for (const q of g.children) if (q.isMesh) q.material.dispose();
    const u = out.toDataURL('image/webp', .9); snimci.set(k, u); return u;
  }

  // ---- hero grupa i devet stanica
  const hero = new T.Group(); scena.add(hero);
  function stanica(x, cilj) {
    const m = oblik(x), iz = !!m, { g, H, W } = iz ? reljef(x.slug, m) : { g: new T.PlaneGeometry(3.6, 4.8).translate(0, 1.75, 0), H: 3.4, W: 2.3 };
    const t = tex[put(x)] || tex.mermer, b = new T.Mesh(g, bocicaMat(t, x.boja, false, !iz)), o = new T.Mesh(g, bocicaMat(t, x.boja, true, !iz));
    o.scale.y = -1; o.visible = iz; o.renderOrder = 1; b.renderOrder = 6; cilj.add(b, o);
    mrljaNa(cilj, 0, .6, 9, 7, x.boja, .2, true); if (iz) mrljaNa(cilj, 0, W * .12, W * 1.35, W * .75, '#000', .9);
    const tm = tecnostMat(x.tecnost), d10 = dekant(x, 10, tm), d5 = dekant(x, 5, tm); cilj.add(d10, d5);
    const st = { x, bira: 10, g: cilj, b, o, d: { 10: d10, 5: d5 }, W, H, ul: 0, strana(k) { d10.position.set(k * (W / 2 + .5), 0, .75); d5.position.set(k * (W / 2 + 1.12), 0, 1.05); } };
    st.strana(1); return st;
  }
  const H0 = stanica(heroP, hero); H0.strana(-1); const DX = H0.d[10].position.x, DZ = H0.d[10].position.z;

  // Katalog u prostoru: lista se mijenja kad kupac izabere vrstu ili kad admin izmijeni parfem.
  let niz = [], stanice = [], boje = []; const gotove = new Map(), kljuc = (x) => [x.slug, x.slika ? x.slika.length + x.slika.slice(-40) : '', x.boja, x.tecnost, x.naziv].join('|');
  const smjesti = (s, x, i) => { s.x = x; s.g.position.set(i % 2 ? 2.2 : -2.2, 0, Z0 - i * RAZMAK); s.strana(i % 2 ? -1 : 1); s.ul = miran ? 1 : 0; return s; };
  function rasporedi(nova) {
    for (const s of stanice) if (s) s.g.visible = false;
    niz = nova; boje = niz.map((x) => new T.Color(x.boja));
    stanice = niz.map((x, i) => { const s = gotove.get(kljuc(x)); return s ? smjesti(s, x, i) : null; });
    if (studio) studio.position.z = zs();
  }
  const zs = () => Z0 - niz.length * RAZMAK - 4;
  let zahtjev = 0; naKraju(() => { zahtjev = -1; });
  // Bocice iz kataloga se ucitavaju tek kad kupac krene u njega, redom kojim ih kamera srece, i to
  // po jedna u kadru. Koja jos nije stigla, stanica joj je prazna (null) i pojavi se kad stigne.
  let trazen = false, kadarRed = Promise.resolve();
  const uKadru = () => (kadarRed = kadarRed.then(() => new Promise(requestAnimationFrame)));
  async function dopuni() {
    const moj = ++zahtjev; let red = 0;
    const radnik = async () => { while (red < niz.length) { const i = red++, x = niz[i]; if (stanice[i]) continue;
      await ucitaj(put(x)).catch(() => {}); if (moj !== zahtjev) return; await uKadru(); if (moj !== zahtjev) return;
      const k = kljuc(x); let s = gotove.get(k); if (!s) { const g = new T.Group(); scena.add(g); s = stanica(x, g); gotove.set(k, s); if (tex[put(x)]) r.initTexture(tex[put(x)]); }
      stanice[i] = smjesti(s, x, i); } };
    await Promise.all([radnik(), radnik(), radnik(), radnik()]);
  }
  function pripremi() { if (trazen) return; trazen = true; r.compile(ulS, ekran); void dopuni(); }
  async function postavi(nova) { rasporedi(nova); if (trazen) await dopuni(); }

  // ---- studio sa dekantima
  const studio = new T.Group(); scena.add(studio); rasporedi(lista);
  let sx = heroP; const stm = tecnostMat(sx.tecnost), S = { 10: dekant(sx, 10, stm), 5: dekant(sx, 5, stm) };
  studio.add(S[10], S[5]); mrljaNa(studio, 0, .4, 7, 5, '#ffffff', .1, true); let sml = 10, srot = -.17, sbrz = 0;

  const cH = new T.Color(H0.x.boja), cS = new T.Color(sx.boja), akc = cH.clone();
  uL.c.value.set('#a8540f');

  // ---- mjere
  let w = 1, h = 1, uzak = false, omjer = Math.min(devicePixelRatio || 1, 1.75);
  const mis = { x: 0, y: 0, cx: 0, cy: 0 };
  const prekid = new AbortController(); naKraju(() => prekid.abort());
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { mis.cx = e.clientX / innerWidth * 2 - 1; mis.cy = e.clientY / innerHeight * 2 - 1; } }, { passive: true, signal: prekid.signal });
  function mjeri() { w = platno.clientWidth; h = platno.clientHeight; uzak = w / h < .85; r.setPixelRatio(omjer); r.setSize(w, h, false); kam.aspect = w / h; kam.fov = uzak ? 41 : 2 * Math.atan(Math.tan(Math.PI / 12) * Math.max(1, 1.76 / (w / h))) * 180 / Math.PI; uP.asp.value = uL.asp.value = w / h; }
  mjeri(); addEventListener('resize', mjeri, { signal: prekid.signal });

  // ---- kadar: [px,py,pz, tx,ty,tz, pomakX, pomakY]
  const stajali = (i) => { const n = niz.length; if (i >= n) return [0, 1.5 + digni * .3, zs() + (uzak ? 8.4 : 8) + digni * 1.3, 0, (uzak ? 1.15 : 1.35) + digni * .3, zs(), uzak ? 0 : -.2, uzak ? .145 : 0];
    const x = i % 2 ? 2.2 : -2.2, sred = (i % 2 ? -1 : 1) * .42, z = Z0 - i * RAZMAK; return [x + sred, 1.75, z + UDALJ, x + sred, 1.5, z, uzak ? 0 : i % 2 ? .19 : -.19, uzak ? .19 : 0]; };
  function gdje(p) {                                       // p = { ron, stan }
    if (p.stan >= 0) { const n = niz.length, u = Math.min(p.stan, n), i = Math.floor(u), f = u - i, a = stajali(i); if (i >= n) return a; if (miran) return f > .6 ? stajali(i + 1) : a; const b = stajali(i + 1), k = ss(.34, 1, f), d = Math.min(f, .34) * 1.6;
      a[2] -= d; const q = a.map((v, j) => mix(v, b[j], k)); q[1] += Math.sin(k * Math.PI) * .35; return q; }
    const izb = uzak ? [-.9, 4.6, Z0 + 15.5, -.7, 1.2, Z0 - 4, 0, .2] : [0, 4.1, Z0 + 14, 0, 1.3, Z0 - 6, -.2, .02]; const pocetak = [-.35, 1.75, (uzak ? 9.8 : 10.5) + (1 - p.uvod) * 7, -.35, 1.42, 0, uzak ? 0 : -.235, uzak ? .19 : 0], s0 = stajali(0), t = p.ron;
    if (miran) return p.izb > .7 ? s0 : t < .5 ? pocetak : izb;
    if (t >= 1) { const k = ss(.42, 1, p.izb); return izb.map((v, j) => mix(v, s0[j], k)); }
    if (t < .71) return kadar([[0, pocetak], [.3, [DX, 4.9, 4.2, DX, 1.75, DZ, 0, 0]], [.52, [DX, 3.5, DZ + .42, DX, 1.4, DZ - .02, 0, 0]], [.71, [DX, 1.62, DZ + .02, DX, .2, DZ - .06, 0, 0]]], t);
    return kadar([[.71, [.4, 17, Z0 + 30, .2, 7, Z0 + 12, 0, 0]], [1, izb]], t);
  }
  const vidljivo = (v) => { let i = -1; stanice.forEach((s, k) => { if (!s) return; const d = kam.position.z - s.g.position.z; s.g.visible = v && d > -2 && d < DAL.value + 1; const m = 1 - ss(DAL.value - 6, DAL.value - 1.5, d); for (const e of Object.values(s.d)) { e.visible = m > .02; e.scale.setScalar(Math.max(.02, m)); } if (s.g.visible && d > 3 && i < 0) i = k; if (s.ul < 1) s.ul = Math.min(1, s.ul + .035); s.g.scale.setScalar(.6 + .4 * (1 - (1 - s.ul) ** 3)); }); return i; };

  let studioDrzi = false, otvoren = false, digni = 0;
  let sada = null, zadnje = 0, spori = 0, broj = 0;
  const V = new T.Vector3();
  let zadnjiP = null;
  function crtaj(ms, p) {
    zadnjiP = p;
    const dt = Math.min(.05, (ms - zadnje) / 1000 || .016), t = miran ? 4 : ms / 1000; zadnje = ms;
    if (!sada || miran || Math.abs(p.sirovo - sada.sirovo) > 4) sada = { ...p };
    else { const k = 1 - Math.exp(-dt * 7); for (const j of ['ron', 'stan', 'sirovo', 'uvod', 'izb']) sada[j] = (p[j] < 0) !== (sada[j] < 0) ? p[j] : mix(sada[j], p[j], k); }
    mis.x += (mis.cx - mis.x) * dt * 3; mis.y += (mis.cy - mis.y) * dt * 3; const mx = miran ? 0 : mis.x, my = miran ? 0 : mis.y;
    digni += ((otvoren ? 1 : 0) - digni) * (1 - Math.exp(-dt * 4));
    const q = gdje(sada), uKat = sada.stan >= 0 || sada.ron > .71 || (miran && sada.ron >= .5), mir = 1 - ss(0, .3, sada.stan >= 0 ? 0 : sada.ron) + (uKat ? ss(.85, 1, sada.ron) : 0);
    kam.position.set(q[0] + mx * .55 * mir, q[1] - my * .22 * mir, q[2]); kam.lookAt(q[3], q[4], q[5]);
    kam.setViewOffset(w, h, q[6] * w, q[7] * h, w, h);
    DAL.value = sada.stan >= 0 ? 21 : mix(44, 21, ss(.5, 1, sada.izb));
    hero.visible = !uKat; const f = vidljivo(uKat), uStudiju = sada.stan >= 0 && sada.stan > niz.length - .75; studio.visible = uStudiju;

    // hero: cep se podize i otvara put u bocicu
    if (hero.visible) { const d = H0.d[10].userData, k = miran ? 0 : ss(.04, .3, sada.ron); for (const [c, z] of [[d.cep, 1], [d.cep2, 1]]) { c.position.set(-k * 1.5, geo[10].gh + Math.sin(k * P2) * 1.5, k * .3); c.rotation.set(k * .5, k * 2, k * 1.1); } }
    // pokret bocica
    const njisi = (s, i, lok) => { const yaw = (miran ? 0 : Math.sin(t * .55 + i * 1.7) * .1) + mx * .16 + lok; s.b.rotation.y = s.o.rotation.y = clamp(yaw, -.36, .36);
      const sj = miran ? .3 : -.6 + ((t * .3 + i * .37) % 2.4); s.b.material.uniforms.s.value = s.o.material.uniforms.s.value = sj;
      if (s.skokB > 0) { s.skokB = Math.max(0, s.skokB - dt * 1.7); const y = Math.sin(s.skokB * Math.PI) * .38; s.b.position.y = y; s.o.position.y = -y; }
      for (const d of Object.values(s.d)) { const u = d.userData; if (uzak) { d.visible = d.visible && u.ml === s.bira; d.position.x = s.d[10].position.x; } else if (u.ml === 5) d.position.x = Math.sign(d.position.x) * (s.W / 2 + 1.12); if (u.skok > 0) { u.skok = Math.max(0, u.skok - dt * 1.5); u.y = Math.sin(u.skok * Math.PI) * .42; } u.go.position.y = u.y; u.dolje.position.y = -u.y; u.go.rotation.y = u.dolje.rotation.y = u.rot + (miran ? 0 : Math.sin(t * .5 + i + u.ml) * .16) + (1 - u.skok) * (u.skok > 0 ? Math.PI * 2 : 0); } };
    if (hero.visible) for (const d of Object.values(H0.d)) d.visible = true;
    if (hero.visible) njisi(H0, 0, 0);
    if (uKat) stanice.forEach((s, i) => { if (s?.g.visible) njisi(s, i, sada.stan >= 0 ? clamp((sada.stan - i) * .55, -.3, .3) * (i % 2 ? -1 : 1) : 0); });
    if (uStudiju) { if (!studioDrzi) { srot += sbrz * dt; sbrz *= Math.exp(-dt * 2.2); if (!miran) srot += Math.sin(t * .6) * .0016; } for (const ml of [10, 5]) { const d = S[ml], u = d.userData, on = ml === sml, k = 1 - Math.exp(-dt * 5); d.position.x += ((on ? 0 : ml === 5 ? .95 : -.95) - d.position.x) * k; d.position.z += ((on ? 1.6 : -.9) - d.position.z) * k; u.go.rotation.y = u.dolje.rotation.y = on ? srot : srot * .3 - .17; u.y += ((on && otvoren ? .6 : 0) - u.y) * k; u.cep.position.y = u.cep2.position.y = geo[ml].gh + u.y; } }

    // boja svjetla prati parfem ispred kamere
    const fi = sada.stan >= 0 ? sada.stan > niz.length - .45 ? cS : boje[clamp(Math.round(sada.stan + .02), 0, niz.length - 1)] : uKat && boje.length ? boje[0] : cH;
    akc.lerp(fi, miran ? 1 : 1 - Math.exp(-dt * 3)); uP.c.value.copy(akc); uP.t.value = uL.t.value = t;
    V.set(q[3], 1.7, q[5]).project(kam); uP.g.value.set(clamp(V.x, -1, 1), clamp(V.y, -1, 1));
    kam.getWorldDirection(V); uP.hor.value = clamp(-Math.tan(Math.asin(clamp(V.y, -.99, .99))) / Math.tan(kam.fov * Math.PI / 360) * -1 - q[7] * -2, -3, 3) - .1;
    klj.position.set(q[0] - 4, 7, q[5] + 6); klj.target.position.set(q[0], 1, q[5]);

    r.clear(); r.render(pozS, ekran); r.clearDepth(); r.render(scena, kam);
    if (!miran && sada.stan < 0 && sada.ron > .55 && sada.ron < .93) { uL.k.value = ss(.55, .69, sada.ron); uL.o.value = ss(.73, .9, sada.ron); if (sada.ron > .69) uL.k.value = 1.4; r.render(ulS, ekran); }
    // slabiji uredjaj: spusti rezoluciju umjesto da trza
    broj++; if (broj > 40) { spori = spori * .95 + dt * .05; if (spori > .03 && omjer > .8 && broj > 110) { omjer = Math.max(.8, omjer * .8); broj = 41; spori = .016; mjeri(); } }
    return f;
  }

  // prvi crtez unaprijed, da se nista ne ucitava usred skrola
  r.compile(scena, kam); Object.values(tex).forEach((t) => r.initTexture(t)); napredak(1);
  return {
    crtaj, postavi, pripremi, mjeri, snimi: (x, ml) => { const u = snimi(x, ml); if (zadnjiP) crtaj(performance.now(), zadnjiP); return u; },
    skoci: (i, ml) => { const s = stanice[i], d = s?.d[ml]; if (!s) return; if (d) s.bira = ml; if (!miran) { if (d) d.userData.skok = 1; else s.skokB = 1; } },
    studio: {
      velicina: (ml) => { sml = ml; }, otvori: (v) => { otvoren = v; },
      parfem: (x) => { sx = x; cS.set(x.boja); stm.userData.u.value.set(x.tecnost); stm.color.set(x.tecnost).multiplyScalar(.25); for (const ml of [10, 5]) { const m = S[ml].userData.em; m.map.dispose(); m.map = etiketa(x, ml); } },
      drzi: (v) => { studioDrzi = v; }, okreni: (dx, v) => { srot += dx; sbrz = v; }
    }
  };
}
