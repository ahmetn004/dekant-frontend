import { engleski } from './jezik';

// Note su u bazi na bosanskom. Nota koje ovdje nema prikazuje se kako je upisana, pa novu samo dopiši.
const NOTE: Record<string, string> = {
  Amareto: 'Amaretto', Amber: 'Amber', Ambra: 'Ambergris', Ambroksan: 'Ambroxan', Ananas: 'Pineapple', Benzoin: 'Benzoin',
  Bergamot: 'Bergamot', Biber: 'Pepper', 'Bijeli mošus': 'White musk', 'Bijelo cvijeće': 'White flowers', Bosiljak: 'Basil', Breskva: 'Peach',
  Breza: 'Birch', 'Burbon vanila': 'Bourbon vanilla', Cimet: 'Cinnamon', Citrusi: 'Citruses', 'Crna ribizla': 'Blackcurrant', 'Crni biber': 'Black pepper',
  Čokolada: 'Chocolate', 'Damascenska ruža': 'Damask rose', Drvo: 'Wood', Duvan: 'Tobacco', Đumbir: 'Ginger', Djumbir: 'Ginger', Đurđevak: 'Lily of the valley',
  Elemi: 'Elemi', Grejp: 'Grapefruit', Grejpfrut: 'Grapefruit', Gvajak: 'Guaiac wood', Hrast: 'Oak', 'Hrastova mahovina': 'Oakmoss', Hurma: 'Dates', Iris: 'Iris',
  Jabuka: 'Apple', Jagoda: 'Strawberry', Jasmin: 'Jasmine', Kadulja: 'Sage', Kafa: 'Coffee', Kakao: 'Cocoa', Kajsija: 'Apricot', Karamela: 'Caramel',
  Kardamom: 'Cardamom', Karanfilić: 'Clove', Kašmir: 'Cashmere', Kedar: 'Cedar', Kokos: 'Coconut', Konjak: 'Cognac', Koža: 'Leather', Kruška: 'Pear',
  Kumarin: 'Coumarin', Labdanum: 'Labdanum', Lavanda: 'Lavender', Limun: 'Lemon', Lješnjak: 'Hazelnut', Magnolija: 'Magnolia', Malina: 'Raspberry',
  Mandarina: 'Mandarin', Med: 'Honey', Menta: 'Mint', 'Mineralne note': 'Mineral notes', Mlijeko: 'Milk', 'Morske note': 'Marine notes', Mošus: 'Musk',
  'Muškatni orah': 'Nutmeg', 'Narandžin cvijet': 'Orange blossom', Narandža: 'Orange', Neroli: 'Neroli', Orhideja: 'Orchid', Oud: 'Oud', Pačuli: 'Patchouli',
  Pajasmin: 'Mock orange', Pralina: 'Praline', 'Puderaste note': 'Powdery notes', 'Roze biber': 'Pink pepper', Rum: 'Rum', Ruža: 'Rose', Ruzmarin: 'Rosemary',
  Sandalovina: 'Sandalwood', Smola: 'Resin', 'Svijetla drva': 'Blonde woods', Šafran: 'Saffron', Šećer: 'Sugar', 'Šećerna trska': 'Sugar cane', Šljiva: 'Plum',
  Tamjan: 'Incense', 'Tamni rum': 'Dark rum', Timijan: 'Thyme', Tonka: 'Tonka bean', Tuberoza: 'Tuberose', Trešnja: 'Cherry', Vanila: 'Vanilla', Vetiver: 'Vetiver',
  Višnja: 'Sour cherry', Viski: 'Whisky', 'Ylang-ylang': 'Ylang-ylang', 'Zelena jabuka': 'Green apple', 'Zeleni čaj': 'Green tea', Začini: 'Spices', Ljubičica: 'Violet',
};
const PO_NAZIVU = new Map(Object.entries(NOTE).map(([bs, en]) => [bs.toLowerCase(), en]));

const prevedena = (n: string) => PO_NAZIVU.get(n.trim().toLowerCase()) ?? n;

export const nota = (n: string) => (engleski ? prevedena(n) : n);

/** Za pretragu: nota se nalazi po oba naziva, na bilo kom jeziku sajta. */
export const obaNaziva = (n: string) => `${n} ${prevedena(n)}`;
