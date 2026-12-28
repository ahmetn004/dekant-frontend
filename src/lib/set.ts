import type { SetDiscount } from '../types/perfume';

// Isti račun kao na serveru (orderController.js). Konačnu cijenu uvijek određuje server.
export const popustZa = (pragovi: SetDiscount[], komada: number) =>
  pragovi.reduce((p, a) => (komada >= a.minItems ? Math.max(p, a.percent) : p), 0);

export const cijenaUSetu = (cijena: number, popust: number) =>
  popust ? Math.round((cijena * (100 - popust)) / 1000) * 10 : cijena;
