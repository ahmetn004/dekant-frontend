// Animacije dugmadi: talas na klik i kap koja leti u korpu. Ostalo je u styles/pokret.css.
export const miran = matchMedia('(prefers-reduced-motion:reduce)').matches;

export function talasNaKlik() {
  const naPritisak = (e: PointerEvent) => {
    const b = (e.target as Element).closest?.<HTMLButtonElement>('.dugme,.obrub,.vel button,.cipovi button,#setBiraj button');
    if (miran || !b || b.disabled) return;
    const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2, k = document.createElement('span');
    k.className = 'talas';
    k.setAttribute('aria-hidden', 'true');
    k.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    b.append(k);
    k.onanimationend = () => k.remove();
  };
  addEventListener('pointerdown', naPritisak, { passive: true });
  return () => removeEventListener('pointerdown', naPritisak);
}

export function leti(od: Element) {
  const cilj = document.getElementById('korpaDugme');
  if (miran || !cilj) return;
  const udar = () => cilj.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.14)' }, { transform: 'scale(1)' }], { duration: 340, easing: 'ease-out' });
  if (document.querySelector('dialog[open]')) { udar(); return; }
  const a = od.getBoundingClientRect(), b = cilj.getBoundingClientRect(), k = document.createElement('span');
  k.className = 'kap';
  document.body.append(k);
  const x0 = a.left + a.width / 2, y0 = a.top + a.height / 2, x1 = b.left + b.width / 2, y1 = b.top + b.height / 2;
  const t = (x: number, y: number, s: number, o: number) => ({ transform: `translate(${x}px,${y}px) scale(${s}) rotate(${o}deg)` });
  k.animate(
    [t(x0, y0, .4, -45), { ...t((x0 + x1) / 2, Math.min(y0, y1) - 60 + Math.abs(y0 - y1) * .25, 1.25, 20), offset: .5 }, t(x1, y1, .35, 60)],
    { duration: 760, easing: 'cubic-bezier(.45,.05,.35,1)' },
  ).onfinish = () => { k.remove(); udar(); };
}
