# Cuaderno Austral — Portal editorial (Astro + Tailwind CSS v4)

```bash
npm install
npm run dev      # http://localhost:4321
npm run build
```

## Arquitectura
- `src/data/catalog.json`: respuesta simulada de una API (26 artículos, 5 autores, 5 categorías, 14 etiquetas, 4 series, 4 estados).
- `src/lib/catalog.ts`: `getCatalogo()` (reemplazable por `fetch`), índices, helpers de relaciones y `relacionadosDe()`.
- `src/pages/index.astro`: explorador con filtros combinables y contadores dinámicos (URL compartible: `?categoria=ciencia&etiqueta=clima`).
- `src/pages/articulos/[slug].astro`: artículo con serie, anterior/siguiente, relacionados con motivo y más del autor.
- `src/pages/{autores,categorias,etiquetas,series}/[id].astro` y `directorio.astro`.

## Relaciones
Artículo → autor, categoría, etiquetas (N), serie (con orden) y relacionados.
Relacionados = curados (`relacionadosIds`) + puntaje (misma serie 4, etiqueta común 2 c/u, categoría 1, autor 1).
Solo los artículos publicados se sugieren como relacionados; borradores, programados y archivados tienen página con aviso.

## Tailwind v4
Sin `tailwind.config.js`: plugin `@tailwindcss/vite` en `astro.config.mjs`, `@import "tailwindcss"` y tokens en `@theme` (`src/styles/global.css`).
