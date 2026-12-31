/** Izrezana bočica i njen oblik za reljef, ili null ako se ne može izdvojiti iz slike. */
export function izrezi(slika: HTMLImageElement | ImageBitmap): Promise<{ platno: HTMLCanvasElement; w: number; h: number; ext: [number, number][] } | null>;
