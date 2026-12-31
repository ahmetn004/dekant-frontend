import { tr } from './jezik';
const SIRINA = 864, VISINA = 1152;
const NAJVISE = 2 * 1024 * 1024;

const uBlob = (c: HTMLCanvasElement, tip: string) => new Promise<Blob | null>((da) => c.toBlob(da, tip, .85));

/** Svaka slika se prije slanja izreže na 864 x 1152, kao i postojeće fotografije, i ostaje ispod 2 MB. */
export async function pripremiSliku(fajl: File): Promise<Blob> {
  let b: ImageBitmap;
  try { b = await createImageBitmap(fajl); } catch { throw new Error(tr('Ova datoteka nije slika koju pregledač može otvoriti.', 'This file is not an image the browser can open.')); }
  const c = document.createElement('canvas');
  c.width = SIRINA; c.height = VISINA;
  const k = Math.max(SIRINA / b.width, VISINA / b.height), g = c.getContext('2d')!;
  g.fillStyle = '#0c0d10'; g.fillRect(0, 0, SIRINA, VISINA); // providna slika dobija tamnu pozadinu
  g.drawImage(b, (SIRINA - b.width * k) / 2, (VISINA - b.height * k) / 2, b.width * k, b.height * k);
  b.close();
  // pregledač koji ne zna praviti WebP vrati PNG, pa se tada koristi JPEG
  let slika = await uBlob(c, 'image/webp');
  if (slika?.type !== 'image/webp') slika = await uBlob(c, 'image/jpeg');
  if (!slika || slika.size > NAJVISE) throw new Error(tr('Slika se ne može pripremiti. Probaj drugu.', 'The image can’t be processed. Try another one.'));
  return slika;
}
