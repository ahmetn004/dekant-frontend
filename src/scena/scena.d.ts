export interface ScenaParfem {
  slug: string;
  naziv: string;
  boja: string;
  tecnost: string;
  slika?: string;
}

/** Položaj skrola pretvoren u kadar kamere. */
export interface Kadar {
  ron: number;
  izb: number;
  stan: number;
  sirovo: number;
  uvod: number;
}

export interface Scena {
  crtaj(ms: number, kadar: Kadar): number;
  postavi(lista: ScenaParfem[]): Promise<void>;
  /** Počinje učitavanje bočica iz 3D kataloga. Poziva se kad kupac krene u njega. */
  pripremi(): void;
  mjeri(): void;
  snimi(parfem: ScenaParfem, ml: number): string;
  skoci(redni: number, ml: number): void;
  studio: {
    velicina(ml: number): void;
    otvori(otvoren: boolean): void;
    parfem(parfem: ScenaParfem): void;
    drzi(drzi: boolean): void;
    okreni(pomak: number, brzina: number): void;
  };
  dispose(): void;
}

export function napraviScenu(opcije: {
  platno: HTMLCanvasElement;
  svi: ScenaParfem[];
  lista: ScenaParfem[];
  napredak: (udio: number) => void;
  miran: boolean;
  signal?: AbortSignal;
}): Promise<Scena>;
