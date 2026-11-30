/* Validación estática de Pavones Natural.
 * Uso: node validar.mjs
 * No necesita dependencias ni servidor.
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const raiz = path.dirname(fileURLToPath(import.meta.url));
const errores = [];
const avisos = [];
const leer = (rel) => fs.readFileSync(path.join(raiz, rel), 'utf8');
const existe = (rel) => fs.existsSync(path.join(raiz, rel));
const error = (mensaje) => errores.push(mensaje);
const aviso = (mensaje) => avisos.push(mensaje);
const unicos = (lista) => new Set(lista).size === lista.length;

function cargarVentana(archivos) {
  const contexto = { window: {} };
  vm.createContext(contexto);
  archivos.forEach((archivo) => {
    vm.runInContext(leer(archivo), contexto, { filename: archivo });
  });
  return contexto.window;
}

function comprobarSintaxis(archivos) {
  archivos.forEach((archivo) => {
    try {
      new vm.Script(leer(archivo), { filename: archivo });
    } catch (e) {
      error('Sintaxis inválida en ' + archivo + ': ' + e.message);
    }
  });
}

function tamanoPng(archivo) {
  const buffer = fs.readFileSync(path.join(raiz, archivo));
  if (buffer.toString('ascii', 1, 4) !== 'PNG') return null;
  return { ancho: buffer.readUInt32BE(16), alto: buffer.readUInt32BE(20) };
}

/* ---------- archivos base ---------- */
const requeridos = [
  'index.html', 'styles.css', 'app.js', 'datos.js', 'catalogo.js',
  'bibliografia.js', 'creditos-imagenes.js', 'manifest.webmanifest',
  'service-worker.js', 'favicon.svg', 'robots.txt', '404.html',
  'imagenes/fotos/hero-golfo.jpg',
];
requeridos.forEach((archivo) => {
  if (!existe(archivo)) error('Falta el archivo requerido: ' + archivo);
});

/* ---------- sintaxis ---------- */
comprobarSintaxis([
  'app.js', 'datos.js', 'catalogo.js', 'bibliografia.js',
  'creditos-imagenes.js', 'service-worker.js',
]);

/* ---------- datos ---------- */
const ventana = cargarVentana(['datos.js', 'catalogo.js', 'bibliografia.js', 'creditos-imagenes.js']);
const D = ventana.DATOS || {};
const B = ventana.BIBLIOGRAFIA || [];
const C = ventana.CREDITOS_IMAGENES || [];
const fichas = D.fichas || [];
const colecciones = D.colecciones || [];
const esperado = { fichas: 42, colecciones: 6, referencias: 21, creditos: 27 };

if (fichas.length !== esperado.fichas) error('Se esperaban ' + esperado.fichas + ' fichas; hay ' + fichas.length + '.');
if (colecciones.length !== esperado.colecciones) error('Se esperaban ' + esperado.colecciones + ' colecciones; hay ' + colecciones.length + '.');
if (B.length !== esperado.referencias) error('Se esperaban ' + esperado.referencias + ' referencias; hay ' + B.length + '.');
if (C.length !== esperado.creditos) error('Se esperaban ' + esperado.creditos + ' créditos; hay ' + C.length + '.');

const idsFichas = fichas.map((f) => f.id);
if (!unicos(idsFichas)) error('Hay IDs de ficha duplicados.');
const idsColecciones = colecciones.map((c) => c.id);
if (!unicos(idsColecciones)) error('Hay IDs de colección duplicados.');

fichas.forEach((ficha) => {
  if (!ficha.id || !ficha.titulo || !ficha.coleccion) error('Ficha incompleta: ' + JSON.stringify(ficha.id || ficha.titulo));
  if (idsColecciones.indexOf(ficha.coleccion) < 0) error('La ficha ' + ficha.id + ' apunta a una colección inexistente.');
});

if (!unicos(B.map((r) => JSON.stringify([r.autor, r.anio, r.titulo, r.url])))) error('Hay referencias duplicadas.');
B.forEach((ref, i) => {
  if (!ref.autor || !ref.anio || !ref.titulo) error('Referencia incompleta en la posición ' + (i + 1) + '.');
  if (ref.url && !/^https?:\/\//.test(ref.url)) error('URL de referencia inválida: ' + ref.url);
});

if (!unicos(C.map((c) => c.archivo))) error('Hay créditos duplicados por archivo.');
if (!unicos(C.map((c) => c.url))) error('Hay URLs de crédito duplicadas.');
C.forEach((credito) => {
  if (!credito.archivo || !credito.autor || !credito.titulo) error('Crédito incompleto: ' + JSON.stringify(credito.archivo || credito.titulo));
  if (!existe('imagenes/fotos/' + credito.archivo)) error('El crédito apunta a una foto inexistente: ' + credito.archivo);
  if (!/^https:\/\/creativecommons\.org\//.test(credito.licenciaUrl || '')) error('Licencia no verificable en ' + credito.archivo + '.');
  if (!/^https:\/\/commons\.wikimedia\.org\//.test(credito.url || '')) error('Página de origen inválida en ' + credito.archivo + '.');
});

/* ---------- imágenes ---------- */
const respaldo = {
  lugares: 'fotos/golfo-dulce.jpg',
  animales: 'fotos/delfin.jpg',
  fauna: 'fotos/ballena.jpg',
  flora: 'fotos/manglar.jpg',
  rutas: 'fotos/sierpe.jpg',
  historia: 'fotos/corcovado.jpg',
};
const imagenesUsadas = new Set(C.map((c) => c.archivo));
Object.keys(D.imagenesFicha || {}).forEach((id) => {
  if (idsFichas.indexOf(id) < 0) error('D.imagenesFicha apunta a una ficha inexistente: ' + id);
});

fichas.forEach((ficha) => {
  const ruta = (D.imagenesFicha && D.imagenesFicha[ficha.id]) || respaldo[ficha.coleccion];
  if (!ruta) {
    error('La ficha ' + ficha.id + ' no tiene imagen ni respaldo de colección.');
    return;
  }
  if (!existe('imagenes/' + ruta)) error('Imagen inexistente para ' + ficha.id + ': ' + ruta);
  const archivo = ruta.split('/').pop();
  const tallo = archivo.replace(/\.jpe?g$/i, '');
  ['480', '960'].forEach((ancho) => {
    if (!existe('imagenes/fotos/' + ancho + '/' + tallo + '.webp')) {
      error('Falta la versión WebP ' + ancho + ' de ' + archivo + '.');
    }
  });
  if (!imagenesUsadas.has(archivo)) error('La imagen ' + archivo + ' no tiene crédito.');
});

Object.values(D.galerias || {}).forEach((galeria) => {
  (galeria || []).forEach((ruta) => {
    const rel = ruta.indexOf('imagenes/') === 0 ? ruta : 'imagenes/' + ruta;
    if (!existe(rel)) error('Imagen de galería inexistente: ' + ruta);
  });
});

const fotos = fs.readdirSync(path.join(raiz, 'imagenes/fotos')).filter((f) => /\.jpe?g$/i.test(f));
fotos.forEach((foto) => {
  if (!imagenesUsadas.has(foto)) error('La foto ' + foto + ' no tiene crédito.');
  const peso = fs.statSync(path.join(raiz, 'imagenes/fotos', foto)).size;
  if (peso > 800 * 1024) aviso('Foto pesada (' + Math.round(peso / 1024) + ' KB): ' + foto);
  const tallo = foto.replace(/\.jpe?g$/i, '');
  ['480', '960'].forEach((ancho) => {
    if (!existe('imagenes/fotos/' + ancho + '/' + tallo + '.webp')) {
      error('Falta la versión WebP ' + ancho + ' de ' + foto + '.');
    }
  });
});

/* ---------- HTML y accesibilidad ---------- */
const html = leer('index.html');
const app = leer('app.js');
const idsHtml = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
if (!unicos(idsHtml)) error('Hay IDs duplicados en index.html.');
const idsApp = [...app.matchAll(/\$\('([^']+)'\)/g)].map((m) => m[1]);
const idsAusentes = [...new Set(idsApp)].filter((id) => idsHtml.indexOf(id) < 0);
if (idsAusentes.length) error('app.js usa IDs que no existen en index.html: ' + idsAusentes.join(', '));

const metaRequerida = [
  ['<html lang="es">', 'idioma español'],
  ['name="description"', 'meta description'],
  ['property="og:title"', 'Open Graph'],
  ['name="twitter:card"', 'Twitter Card'],
  ['rel="manifest"', 'manifiesto PWA'],
  ['rel="icon"', 'favicon'],
  ['application/ld+json', 'datos estructurados'],
  ['class="saltar"', 'enlace para saltar al contenido'],
];
metaRequerida.forEach(([texto, nombre]) => {
  if (!html.includes(texto)) error('Falta ' + nombre + ' en index.html.');
});

const jsonLd = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
if (!jsonLd) {
  error('No se encontró JSON-LD.');
} else {
  try { JSON.parse(jsonLd[1]); } catch (e) { error('JSON-LD inválido: ' + e.message); }
}

/* ---------- recursos locales citados por index.html ---------- */
const recursos = new Set();
const limpiar = (valor) => valor.split(/[?#]/)[0].trim();
[...html.matchAll(/\b(?:src|href)="([^"]+)"/g)].forEach((m) => recursos.add(limpiar(m[1])));
[...html.matchAll(/\b(?:srcset|imagesrcset)="([^"]+)"/g)].forEach((m) => {
  m[1].split(',').forEach((candidato) => recursos.add(limpiar(candidato.trim().split(/\s+/)[0])));
});
recursos.forEach((recurso) => {
  if (!recurso || recurso.charAt(0) === '#') return;
  if (/^(?:https?:|mailto:|tel:|data:|javascript:)/i.test(recurso)) return;
  if (!existe(recurso)) error('index.html referencia un archivo inexistente: ' + recurso);
});

/* ---------- PWA ---------- */
let manifiesto = null;
try { manifiesto = JSON.parse(leer('manifest.webmanifest')); } catch (e) { error('manifest.webmanifest inválido: ' + e.message); }
if (manifiesto) {
  ['name', 'short_name', 'start_url', 'display', 'icons'].forEach((campo) => {
    if (!manifiesto[campo]) error('Falta ' + campo + ' en manifest.webmanifest.');
  });
  (manifiesto.icons || []).forEach((icono) => {
    if (!existe(icono.src)) error('Icono PWA inexistente: ' + icono.src);
    const tamano = tamanoPng(icono.src);
    if (!tamano || !icono.sizes.startsWith(tamano.ancho + 'x' + tamano.alto)) error('Tamaño de icono incorrecto: ' + icono.src);
  });
}
if (!app.includes('serviceWorker.register')) error('app.js no registra el service worker.');

const sw = leer('service-worker.js');
const versionSw = sw.match(/const VERSION = '([^']+)'/);
if (!versionSw) error('service-worker.js no declara VERSION.');
else {
  const paquete = JSON.parse(leer('package.json'));
  const versionLimpia = versionSw[1].replace(/^pavones-natural-v/, '');
  if (versionLimpia !== paquete.version) {
    error('La versión del service worker (' + versionLimpia + ') no coincide con package.json (' + paquete.version + ').');
  }
}
const bloqueCore = sw.match(/const CORE = \[([\s\S]*?)\];/);
if (!bloqueCore) error('service-worker.js no declara la lista CORE.');
else {
  [...bloqueCore[1].matchAll(/'([^']+)'/g)].forEach((m) => {
    const recurso = m[1].replace(/^\.\//, '');
    if (recurso && !existe(recurso)) error('El service worker precarga un archivo inexistente: ' + m[1]);
  });
}

/* ---------- CSS ---------- */
const css = leer('styles.css');
if ((css.match(/{/g) || []).length !== (css.match(/}/g) || []).length) error('Las llaves de styles.css no están balanceadas.');
['.sr-only', '.saltar', '.tarjeta-picture'].forEach((clase) => {
  if (!css.includes(clase)) error('Falta el estilo ' + clase + ' en styles.css.');
});

/* ---------- datos sensibles o textos retirados ---------- */
['datos.js', 'catalogo.js'].forEach((archivo) => {
  const contenido = leer(archivo);
  [/SurfCR/, /\bfuentes\s*:/i, /\bEvidencia\b/, /Visit Costa Rica/].forEach((patron) => {
    if (patron.test(contenido)) error('Texto retirado en ' + archivo + ': ' + patron);
  });
});

/* ---------- resultado ---------- */
console.log('Pavones Natural · validación estática');
console.log('Fichas: ' + fichas.length + ' · Colecciones: ' + colecciones.length +
  ' · Referencias: ' + B.length + ' · Créditos: ' + C.length + ' · Fotos: ' + fotos.length);
if (avisos.length) {
  console.log('\nAvisos:');
  avisos.forEach((a) => console.log('  - ' + a));
}
if (errores.length) {
  console.error('\nErrores (' + errores.length + '):');
  errores.forEach((e) => console.error('  - ' + e));
  process.exitCode = 1;
} else {
  console.log('\nTodo correcto.');
}
