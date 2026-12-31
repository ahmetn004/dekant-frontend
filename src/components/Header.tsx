import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent, MouseEvent, PointerEvent } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { jezik, tr } from '../lib/jezik';
import { Zastava } from './Jezik';
import { DIJELOVI, useMeni } from './Meni';
import type { Dio } from './Meni';
import { SRCE } from './Srce';

const crta = { viewBox: '0 0 24 24', width: 24, height: 24, 'aria-hidden': true, fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
const IVICA = 12;
const okidacOd = (e: EventTarget) => (e as Element).closest<HTMLElement>('[data-okidac]')?.dataset.okidac as Dio | undefined;
const uPanelu = (e: EventTarget) => !!(e as Element).closest('#meniPanel');

export function Header() {
  const { user, cartCount, wishlistIds, products, jeAdmin: admin, jeKupac, setIsCartOpen, setIsSearchOpen, cart, zatvoriDodato } = useStore();
  const { pathname } = useLocation();
  const omiljenih = products.filter((p) => wishlistIds.includes(p._id)).length;

  // Jedan panel za cijelo zaglavlje: kad se pređe na drugu stavku, on se pomjeri i promijeni veličinu.
  // dio ostaje i poslije zatvaranja, da sadržaj ne nestane prije panela.
  const [meni, setMeni] = useState<{ dio: Dio | null; vidi: boolean }>({ dio: null, vidi: false });
  // sadržaj (i njegove slike) nastaje tek kad se taj dio menija prvi put otvori
  const [vidjeni, setVidjeni] = useState<Dio[]>([]);
  if (meni.dio && !vidjeni.includes(meni.dio)) setVidjeni([...vidjeni, meni.dio]);
  const vrh = useRef<HTMLElement>(null), panel = useRef<HTMLDivElement>(null);
  const blokiran = useRef<Element | null>(null), tajmer = useRef(0), biloVidljivo = useRef(false), fokusiraj = useRef(false);
  const sadrzaj = useMeni();
  const otvoren = meni.vidi ? meni.dio : null;

  const pokazi = (dio: Dio, cekaj = 0) => { clearTimeout(tajmer.current); tajmer.current = window.setTimeout(() => { if (dio === 'korpa') zatvoriDodato(); setMeni({ dio, vidi: true }); }, cekaj); };
  const zatvori = (cekaj = 0) => { clearTimeout(tajmer.current); tajmer.current = window.setTimeout(() => setMeni((m) => ({ ...m, vidi: false })), cekaj); };
  useEffect(() => () => clearTimeout(tajmer.current), []);

  // Kad se zatvori korpa ili drugi prozor, miš ostane iznad onoga što je bilo ispod. To dugme se ne otvara dok miš ne ode s njega.
  useEffect(() => {
    let x = -1, y = -1;
    const pomak = (e: globalThis.PointerEvent) => { x = e.clientX; y = e.clientY; };
    const zatvoren = (e: Event) => {
      if (!(e.target instanceof HTMLDialogElement) || x < 0) return;
      clearTimeout(tajmer.current);
      blokiran.current = document.elementFromPoint(x, y)?.closest('[data-okidac]') ?? null;
    };
    document.addEventListener('pointermove', pomak, { passive: true });
    document.addEventListener('close', zatvoren, true);
    return () => { document.removeEventListener('pointermove', pomak); document.removeEventListener('close', zatvoren, true); };
  }, []);

  useLayoutEffect(() => {
    const p = panel.current, okidac = vrh.current?.querySelector(`[data-okidac="${otvoren}"]`);
    const s = p?.querySelector<HTMLElement>(`[data-dio="${otvoren}"]`);
    if (!otvoren || !p || !s || !okidac) { biloVidljivo.current = false; return; }
    const o = okidac.getBoundingClientRect(), sirina = s.offsetWidth, desno = document.documentElement.clientWidth - IVICA;
    const x = Math.max(IVICA, Math.min(desno - sirina, o.left + o.width / 2 - sirina / 2));
    // prvo otvaranje: panel se pojavi na pravom mjestu, umjesto da doleti sa prošlog
    p.classList.toggle('odmah', !biloVidljivo.current);
    p.style.cssText = `width:${sirina}px;height:${s.offsetHeight}px;transform:translateX(${x}px)`;
    void p.offsetWidth;
    p.classList.remove('odmah');
    biloVidljivo.current = true;
    if (fokusiraj.current) { fokusiraj.current = false; s.querySelector<HTMLElement>('a,button')?.focus(); }
  }, [otvoren, products, cart, vidjeni]);

  useEffect(() => {
    if (!otvoren) return;
    const zatvoriOdmah = () => setMeni((m) => ({ ...m, vidi: false }));
    const pored = (e: globalThis.PointerEvent) => { if (!panel.current?.contains(e.target as Node) && !(e.target as Element).closest('[data-okidac],.zavjesa')) zatvoriOdmah(); };
    // na telefonu se pri skrolu mijenja samo visina prozora, pa se gleda širina
    const sirina = innerWidth, promjena = () => { if (innerWidth !== sirina) zatvoriOdmah(); };
    document.addEventListener('pointerdown', pored);
    addEventListener('resize', promjena);
    return () => { document.removeEventListener('pointerdown', pored); removeEventListener('resize', promjena); };
  }, [otvoren]);

  // Jedan slušalac za cijelo zaglavlje. Mišem se otvara prelaskom, dodirom i tastaturom klikom ili strelicom dolje.
  // Korpa u panelu je mala, za brz pogled. Klik na ikonicu uvijek otvara veliku.
  const naPrelazak = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || otvoren === 'meni') return;
    const dugme = (e.target as Element).closest('[data-okidac]');
    if (dugme && dugme === blokiran.current) return;
    blokiran.current = null;
    const dio = okidacOd(e.target);
    if (dio && dio !== 'meni') pokazi(dio, otvoren ? 0 : 90);
    else if (otvoren) { if (uPanelu(e.target)) pokazi(otvoren); else zatvori(220); }
  };
  const naKlik = (e: MouseEvent) => {
    const dio = okidacOd(e.target);
    if (dio !== 'jezik' && dio !== 'meni') { if ((e.target as Element).closest('a,button,.zavjesa')) zatvori(); return; }
    // miš je jezik već otvorio prelaskom, pa ga klik ne zatvara
    if (otvoren === dio && !(dio === 'jezik' && (e.nativeEvent as globalThis.PointerEvent).pointerType === 'mouse')) { zatvori(); return; }
    fokusiraj.current = e.detail === 0; // klik sa tastature
    pokazi(dio);
  };
  const naTaster = (e: KeyboardEvent) => {
    const dio = okidacOd(e.target);
    if (e.key === 'ArrowDown' && dio) { e.preventDefault(); fokusiraj.current = true; pokazi(dio); }
    if (e.key === 'Escape' && otvoren) {
      if (uPanelu(e.target)) e.currentTarget.querySelector<HTMLElement>(`[data-okidac="${otvoren}"]`)?.focus();
      zatvori();
    }
  };
  const veza = (dio: Dio) => ({ 'data-okidac': dio, 'aria-expanded': otvoren === dio, 'aria-controls': 'meniPanel' });

  return (
    <header
      id="vrh" ref={vrh} className={[pathname !== '/' && 'puna', otvoren && 'saMenijem'].filter(Boolean).join(' ') || undefined}
      onPointerOver={naPrelazak} onPointerLeave={(e) => { blokiran.current = null; if (e.pointerType === 'mouse' && otvoren && otvoren !== 'meni') zatvori(220); }}
      onClick={naKlik} onKeyDown={naTaster}
      onBlur={(e) => { if (otvoren && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) zatvori(); }}
    >
      {/* na telefonu dodir pored menija samo zatvara meni, a ne otvara ono ispod */}
      <div className="zavjesa" hidden={otvoren !== 'meni'} />
      <Link className="znak" to="/#hero">DEKANTCE</Link>
      <nav aria-label={tr('Glavni meni', 'Main menu')}>
        <Link to="/#izbor" className="sirok" {...veza('katalog3d')}>{tr('3D katalog', '3D catalogue')}</Link>
        <NavLink to="/katalog" {...veza('parfemi')}>{tr('Parfemi', 'Shop')}</NavLink>
        {!admin && <Link to="/#set" className="sirok" {...veza('set')}>{tr('Složi set', 'Build a set')}</Link>}
        <NavLink to="/savjetnik" className="sirok" {...veza('savjetnik')}>{tr('Savjetnik', 'Advisor')}</NavLink>
      </nav>
      <div className="ikone">
        {jeKupac && (
          <NavLink className="ikona" to="/lista-zelja" aria-label={omiljenih ? `${tr('Omiljeni', 'Favourites')}, ${omiljenih}` : tr('Omiljeni', 'Favourites')}>
            <svg {...crta}><path d={SRCE} /></svg>
            {omiljenih > 0 && <span>{omiljenih}</span>}
          </NavLink>
        )}
        <NavLink className="ikona" to={admin ? '/admin' : '/profil'} aria-label={admin ? tr('Admin panel', 'Admin panel') : user ? `${tr('Moj nalog', 'My account')}, ${user.name}` : tr('Prijava', 'Sign in')}>
          <svg {...crta}><circle cx="12" cy="8" r="4" /><path d="M4 20.500c.8-4 4-6 8-6s7.200 2 8 6" /></svg>
        </NavLink>
        <button type="button" className="ikona trazi" aria-label={tr('Pretraga', 'Search')} onClick={() => setIsSearchOpen(true)}>
          <svg {...crta}><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.500 15.500 21 21" /></svg>
          <em>{tr('Pretraga', 'Search')}</em>
        </button>
        {!admin && (
          <button id="korpaDugme" type="button" className="ikona" {...veza('korpa')} style={{ visibility: jeKupac ? undefined : 'hidden' }} aria-label={`${tr('Korpa', 'Cart')}, ${cartCount}`} onClick={() => setIsCartOpen(true)}>
            <svg {...crta}><path d="M5 8.500h14l1 12H4z" /><path d="M8.500 11V7a3.500 3.500 0 0 1 7 0v4" /></svg>
            {cartCount > 0 && <span>{cartCount}</span>}
          </button>
        )}
        <button type="button" className="jezik" {...veza('jezik')} aria-label={tr('Jezik: bosanski', 'Language: English')}>
          <Zastava j={jezik} /><em>{jezik.toUpperCase()}</em><svg {...crta} width={16} height={16}><path d="m6 9 6 6 6-6" /></svg>
        </button>
        <button type="button" className="ikona meniDugme" {...veza('meni')} aria-label={tr('Meni', 'Menu')}>
          <svg {...crta}><path d="M4 8.500h16" /><path d="M4 15.500h16" /></svg>
        </button>
      </div>
      <div id="meniPanel" ref={panel} className={meni.vidi ? 'vidi' : undefined} inert={!meni.vidi}>
        {meni.dio && DIJELOVI.map((d, i) => vidjeni.includes(d) && (
          <div key={d} data-dio={d} inert={d !== meni.dio} className={d === meni.dio ? 'sad' : i < DIJELOVI.indexOf(meni.dio!) ? 'prije' : 'poslije'}>{sadrzaj[d]}</div>
        ))}
      </div>
    </header>
  );
}
