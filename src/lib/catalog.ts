import raw from '../data/catalog.json';

export type Estado = 'publicado' | 'programado' | 'borrador' | 'archivado';
export interface Autor { id: string; nombre: string; rol: string; bio: string }
export interface Categoria { id: string; nombre: string; descripcion: string }
export interface Etiqueta { id: string; nombre: string }
export interface Serie { id: string; nombre: string; descripcion: string }
export interface Articulo {
  id: string; slug: string; titulo: string; extracto: string;
  categoriaId: string; autorId: string; etiquetaIds: string[];
  serieId: string | null; ordenSerie: number | null;
  estado: Estado; fecha: string; minutos: number; relacionadosIds: string[];
}
export interface Catalogo {
  autores: Autor[]; categorias: Categoria[]; etiquetas: Etiqueta[];
  series: Serie[]; articulos: Articulo[];
}

/** Simula la respuesta de una API externa. En producción sería un fetch(). */
export async function getCatalogo(): Promise<Catalogo> {
  return raw as unknown as Catalogo;
}

const c = await getCatalogo();
export const { autores, categorias, etiquetas, series, articulos } = c;

const by = <T extends { id: string }>(list: T[]) => new Map(list.map((x) => [x.id, x]));
const mAutor = by(autores), mCat = by(categorias), mTag = by(etiquetas), mSerie = by(series);
const mArt = by(articulos);

export const autorDe = (a: Articulo) => mAutor.get(a.autorId)!;
export const categoriaDe = (a: Articulo) => mCat.get(a.categoriaId)!;
export const etiquetasDe = (a: Articulo) => a.etiquetaIds.map((id) => mTag.get(id)!);
export const serieDe = (a: Articulo) => (a.serieId ? mSerie.get(a.serieId)! : null);

export const ESTADOS: Record<Estado, { etiqueta: string; clase: string }> = {
  publicado: { etiqueta: 'Publicado', clase: 'bg-emerald-100 text-emerald-900' },
  programado: { etiqueta: 'Programado', clase: 'bg-sky-100 text-sky-900' },
  borrador: { etiqueta: 'Borrador', clase: 'bg-amber-100 text-amber-900' },
  archivado: { etiqueta: 'Archivado', clase: 'bg-slate-200 text-slate-700' },
};

export const porFechaDesc = (a: Articulo, b: Articulo) => b.fecha.localeCompare(a.fecha);

export const delAutor = (id: string) => articulos.filter((a) => a.autorId === id).sort(porFechaDesc);
export const deCategoria = (id: string) => articulos.filter((a) => a.categoriaId === id).sort(porFechaDesc);
export const deEtiqueta = (id: string) => articulos.filter((a) => a.etiquetaIds.includes(id)).sort(porFechaDesc);
export const deSerie = (id: string) =>
  articulos.filter((a) => a.serieId === id).sort((a, b) => (a.ordenSerie ?? 0) - (b.ordenSerie ?? 0));

export const fmtFecha = (iso: string) =>
  new Intl.DateTimeFormat('es-CL', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(iso));

/** Relacionados: primero los curados por la redacción, luego los más afines por puntaje. */
export function relacionadosDe(a: Articulo, n = 3) {
  const out: { articulo: Articulo; motivo: string }[] = [];
  for (const id of a.relacionadosIds) {
    const r = mArt.get(id);
    if (r && r.estado === 'publicado') out.push({ articulo: r, motivo: 'Elegido por la redacción' });
  }
  const candidatos = articulos
    .filter((x) => x.id !== a.id && x.estado === 'publicado' && !out.some((o) => o.articulo.id === x.id))
    .map((x) => {
      const comunes = x.etiquetaIds.filter((t) => a.etiquetaIds.includes(t));
      const mismaSerie = !!a.serieId && x.serieId === a.serieId;
      const puntaje = (mismaSerie ? 4 : 0) + comunes.length * 2 +
        (x.categoriaId === a.categoriaId ? 1 : 0) + (x.autorId === a.autorId ? 1 : 0);
      const motivo = mismaSerie ? 'Misma serie'
        : comunes.length ? `Comparte: ${comunes.map((t) => mTag.get(t)!.nombre).join(', ')}`
        : x.categoriaId === a.categoriaId ? 'Misma categoría' : 'Mismo autor';
      return { articulo: x, motivo, puntaje };
    })
    .filter((x) => x.puntaje > 0)
    .sort((p, q) => q.puntaje - p.puntaje || porFechaDesc(p.articulo, q.articulo));
  return [...out, ...candidatos].slice(0, n).map(({ articulo, motivo }) => ({ articulo, motivo }));
}
