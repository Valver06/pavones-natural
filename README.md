# 🌿 Pavones Natural

Guía natural profesional y ligera de **Pavones, Punta Banco, Zancudo, Golfito e
Isla del Caño**. **42 fichas** divididas en seis colecciones:

| Colección | Fichas | Qué responde |
|---|---:|---|
| 📍 Lugares | 10 | historia, cultura, qué ver, cómo llegar y por qué importa |
| 🧬 Animales | 17 | taxonomía, comportamiento, papel ecológico y conservación |
| 🌍 Fauna | 5 | comunidades por ecosistema: golfo, manglar, arrecife, selva y aves |
| 🌿 Flora | 4 | manglar, ceiba, cocotero y arrecifes |
| 🧭 Rutas | 3 | recorridos por la costa sur, el golfo y la isla |
| 📜 Historia | 3 | hitos de conservación y memoria cultural |

Las fichas son de consulta: no repiten citas ni enlaces dentro del texto.
Todas las referencias se concentran al final en una **bibliografía APA 7.ª
edición**. Es divulgación turística, no una guía de campo para identificación
precisa.

## Verla

Sin instalar nada: abre `index.html` en el navegador.

Con URL local:

```bash
cd ~/SurfCR/guiapavones
python3 servidor.py
```

Abre `http://127.0.0.1:8000/` y detén con `Ctrl+C`. `servidor.py` no tiene
dependencias, sirve los tipos MIME correctos para WebP y el manifiesto, y evita
la caché del navegador mientras editas. También funciona:

```bash
python3 -m http.server 8000
```

Servida por HTTP, la guía se puede instalar como aplicación desde el navegador
y queda disponible sin conexión gracias al service worker. Abierta como
`file://`, sigue funcionando, pero sin instalación PWA.

## Funciones

- Navegación por colecciones con conteo real, explicación y consejo de visita.
- Búsqueda con resaltado en títulos y resúmenes.
- Filtros por tema dentro de la colección, orden por tema o A–Z.
- Modo **Solo guardadas**, checklist persistente en `localStorage`
  (`pavonesnatural_guardadas`), estrella rápida en cada tarjeta y barra de
  progreso en la cabecera.
- **🎲 Sorpréndeme** dentro de la colección activa.
- Fotografías reales locales: portada del golfo, una imagen por colección y
  27 fotos específicas para lugares, animales, fauna, flora y rutas. Incluye
  tortugas, raya, pulpo, medusa, jaguar, ocelote, monos, oso hormiguero, tucán,
  colibríes, aves acuáticas, ceiba, cocotero y arrecifes. Sin peticiones de red.
- Botón **🔍** en cada tarjeta y imagen ampliable en el modal: abre un visor a
  pantalla completa con imágenes `object-fit: contain`, navegación con flechas
  del teclado, contador y acceso directo a los créditos.
- Créditos fotográficos separados, con autor, fecha, título, licencia Creative
  Commons y enlace al archivo original. Los SVG de `imagenes/` quedan como
  respaldo ligero.
- Ficha modal con pestañas dinámicas: Resumen, Visita, Historia, Cultura,
  Especies, Taxonomía, Importancia y Datos.
- Glosario de términos clave y bibliografía global en APA 7.ª edición, con
  sangría francesa y URLs cuando aplica.
- Tema **claro / noche** con preferencia guardada en `pavonesnatural_tema`;
  si no hay preferencia, respeta el tema del sistema.
- Las fichas de Fauna enlazan a las fichas de Animales y cambian de colección.
- Navegación con `←` / `→`, pestañas con `↑` / `↓`, `Esc` para cerrar.
- Enlace compartible por ficha (`#/id-de-la-ficha`), con historial real:
  Atrás y Adelante del navegador abren y cierran fichas.
- **Guardar guía en PDF** con las fichas filtradas en dos columnas.
- Imágenes con `srcset` WebP de 480/960 px, `loading="lazy"`, dimensiones
  explícitas y respaldo JPEG; la portada se precarga en WebP.
- Accesibilidad: enlace para saltar al contenido, etiqueta de búsqueda, foco
  atrapado en modales, fondo `inert` mientras hay un diálogo abierto y botón
  “Leer” independiente en cada tarjeta para no anidar controles.
- PWA instalable con manifiesto, iconos y caché offline versionada.
- Metadatos sociales (Open Graph y Twitter Card), favicon, `robots.txt`, página
  404 y datos estructurados JSON-LD.
- Sin framework, sin build, sin GPU, sin rastreadores y funciona sin conexión.

## Validar antes de publicar

No requiere dependencias:

```bash
cd ~/SurfCR/guiapavones
node validar.mjs
```

Comprueba fichas, colecciones, referencias, créditos, fotos, versiones WebP,
IDs del HTML, recursos citados por `index.html`, JSON-LD, manifiesto PWA,
iconos, versión del service worker, CSS y textos retirados. También puedes
ejecutar:

```bash
npm run check
```

El flujo de GitHub Actions en `.github/workflows/validar.yml` hace la misma
validación en cada `push` y `pull_request`.

## Bibliografía

La guía se apoya en organismos oficiales, informes técnicos, artículos
académicos y guías de campo. Las referencias se muestran solo en la sección
**Bibliografía** de `index.html`, ordenadas alfabéticamente y formateadas
según APA 7.ª edición. No hay citas sueltas dentro de las fichas. Las fotos
tienen su propia sección de créditos por requisitos de licencia.

## Publicar gratis en GitHub Pages

1. Crea un repositorio público, por ejemplo `pavones-natural`.
2. Sube la carpeta completa: `index.html`, `404.html`, `robots.txt`,
   `styles.css`, `app.js`, `datos.js`, `catalogo.js`, `bibliografia.js`,
   `creditos-imagenes.js`, `manifest.webmanifest`, `service-worker.js`,
   `favicon.svg`, `servidor.py`, `validar.mjs`, `package.json`, `CHANGELOG.md`,
   `.github/`, `herramientas/`, `iconos/` e `imagenes/` con `fotos/`,
   `fotos/480/` y `fotos/960/`.
3. En GitHub: **Settings → Pages → Source: Deploy from a branch → main / root**.
4. En unos minutos queda en `https://TU-USUARIO.github.io/pavones-natural/`.
5. Cuando publiques, cambia las URLs relativas de `og:image` y `canonical` por
   la URL absoluta del sitio para que las vistas previas sociales sean fiables.
6. Genera el sitemap y actualiza `robots.txt` con la URL definitiva:

   ```bash
   node herramientas/generar-sitemap.mjs https://TU-USUARIO.github.io/pavones-natural/
   ```

## Mantenimiento de la PWA

- Si cambias HTML, CSS, JS, iconos o la portada, sube `VERSION` en
  `service-worker.js` (`pavones-natural-v1.1.1` → `v1.1.2`) y la versión de
  `package.json`. La validación falla si no coinciden.
- El service worker solo se registra en `http://` o `https://`; en `file://`
  la guía funciona igual, sin instalación.
- Para probar una actualización, recarga con `Ctrl+Shift+R` o cierra y vuelve
  a abrir la app instalada.

## Imágenes

Las fotos originales viven en `imagenes/fotos/`. Las versiones que usa la
interfaz están en `fotos/480/` y `fotos/960/` como WebP. Si agregas una foto:

1. Guarda el JPEG en `imagenes/fotos/`.
2. Genera sus dos versiones WebP con
   `herramientas/optimizar-imagenes.py`.
3. Añade su crédito en `creditos-imagenes.js`.
4. Ejecuta `node validar.mjs`; la validación avisa si falta una versión o un
   crédito.

Los iconos PWA se regeneran con `herramientas/generar-iconos.py`; el icono
maskable deja el contenido dentro de la zona segura del 80 %.

## Agregar contenido

- Fichas nuevas: `datos.js`.
- Colecciones, fauna por ecosistema, cultura de lugares, taxonomía, consejos
  de visita y glosario: `catalogo.js`.
- Fotografías: `imagenes/fotos/`; las rutas específicas se definen en
  `D.imagenesFicha` dentro de `catalogo.js`.
- Créditos nuevos: agrégalos en `creditos-imagenes.js` con `archivo`, `autor`,
  `fecha`, `titulo`, `licencia`, `licenciaUrl` y `url`.
- Campos recomendados: `coleccion`, `categoria`, `icono`, `titulo`, `nombre`,
  `zona`, `estado`, `texto`, `historia`, `importancia`, `curiosidad`, `datos`,
  `cuando`, `donde`, `detalles`.
- Referencias nuevas: agrégalas en `bibliografia.js` con `autor`, `anio`,
  `titulo`, `resto` y, si aplica, `url`.
