import { tr } from './jezik';
/**
 * Podaci o prodavcu. Prikazuju se u podnožju i u pravnim dokumentima.
 * Prazno polje se ne prikazuje, pa ga ovdje upiši čim ga imaš. Zakon o zaštiti potrošača (35/2026, čl. 12 i 27)
 * traži matični broj, adresu, telefon i email prije kupovine.
 */
export const FIRMA: Record<'naziv' | 'vlasnik' | 'ulica' | 'mjesto' | 'drzava' | 'maticniBroj' | 'pib' | 'email' | 'telefon', string> = {
  naziv: 'DEKANTCE',
  vlasnik: 'Ahmet Nisic',
  ulica: '',
  mjesto: '36310 Sjenica',
  drzava: tr('Srbija', 'Serbia'),
  maticniBroj: '',
  pib: '',
  email: '',
  telefon: '',
};

export const ADRESA_FIRME = [FIRMA.ulica, FIRMA.mjesto, FIRMA.drzava].filter(Boolean).join(', ');

/** Datum od kog važe dokumenti. Promijeni ga kad mijenjaš tekst. */
export const VAZI_OD = tr('31. 12. 2026.', '31 December 2026');
