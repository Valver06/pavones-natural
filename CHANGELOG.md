# Cambios

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/).
La guía usa versiones `MAYOR.MENOR.PARCHE`.

## [1.1.2] — 2026-11-30

- `canonical`, `og:url`, `og:image` y `twitter:image` absolutos para
  `https://valver06.github.io/pavones-natural/`.
- JSON-LD con URL e `isAccessibleForFree`.
- `sitemap.xml` generado y `Sitemap:` añadido a `robots.txt`.
- `.nojekyll`, `.gitignore` y `.gitattributes` para publicar en GitHub Pages.

## [1.1.1] — 2026-11-30

### Rendimiento

- Versiones WebP de 480 y 960 px para las 27 fotografías, con respaldo JPEG.
- `srcset`, `sizes`, `loading="lazy"`, `decoding="async"` y dimensiones
  explícitas en las tarjetas.
- Portada precargada en WebP y servida con `<picture>`.
- Miniatura del modal en WebP de 480 px; visor a 960 px.

### Accesibilidad

- Enlace “Saltar al contenido”.
- Etiqueta accesible para el buscador.
- Foco atrapado y fondo `inert` en el modal y en el visor.
- Devolución del foco al control que abrió cada diálogo.
- Botón “Leer” independiente en cada tarjeta, sin controles anidados.
- Tema inicial según `prefers-color-scheme`, `color-scheme` y `theme-color`
  sincronizados.

### Navegación

- `pushState` al abrir una ficha y `replaceState` al navegar entre fichas.
- Atrás y Adelante del navegador abren y cierran fichas de forma coherente.
- Cierre con `history.back()` cuando corresponde, sin duplicar entradas.

### PWA y SEO

- `manifest.webmanifest`, iconos 192/512 y máscara, y service worker con caché
  versionada.
- Open Graph, Twitter Card, canonical, favicon, `robots.txt` y página 404.
- Datos estructurados JSON-LD de tipo `WebSite` y `TouristDestination`.
- Fecha de actualización visible en el pie.

### Calidad

- `validar.mjs`: fichas, colecciones, referencias, créditos, fotos, WebP,
  recursos citados por `index.html`, JSON-LD, manifiesto, iconos, versión del
  service worker y CSS.
- `package.json` con `npm run check`.
- Flujo de GitHub Actions en `.github/workflows/validar.yml`.
- `herramientas/optimizar-imagenes.py` para regenerar las versiones WebP.
- `noscript` explicativo y `CHANGELOG.md`.
- `servidor.py` opcional con MIME correctos para WebP y manifiesto PWA.
- Generador de `sitemap.xml` y actualización de `robots.txt` con la URL pública.
- Iconos regenerables y máscara PWA con zona segura del 80 %.
- Sincronización de guardadas y tema entre pestañas.

## [1.1.0] — 2026-11-29

- 27 fotografías reales con créditos Creative Commons.
- Visor de imagen completa y miniaturas ampliadas.
- Pestaña Visita, glosario y consejos por colección.
- Tema claro/noche persistente y guardado rápido con estrella.
- Búsqueda con resaltado, filtros, checklist, PDF y enlaces compartibles.
