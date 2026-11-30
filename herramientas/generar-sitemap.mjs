#!/usr/bin/env node
/* Genera sitemap.xml y actualiza robots.txt con la URL pública.
 *
 * Uso:
 *   node herramientas/generar-sitemap.mjs https://usuario.github.io/pavones-natural/
 *
 * Es el único paso que necesita la URL definitiva. Ejecútalo una vez al
 * publicar y otra vez si cambias de dominio.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const entrada = process.argv[2];

if (!entrada || !/^https?:\/\/[^/\s]+/i.test(entrada)) {
  console.error('Uso: node herramientas/generar-sitemap.mjs https://usuario.github.io/pavones-natural/');
  process.exit(1);
}

const base = entrada.replace(/\/+$/, '') + '/';
const hoy = new Date().toISOString().slice(0, 10);
const escaparXml = (texto) => texto
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&apos;');

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${escaparXml(base)}</loc>
    <lastmod>${hoy}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`;

fs.writeFileSync(path.join(raiz, 'sitemap.xml'), sitemap, 'utf8');

const rutaRobots = path.join(raiz, 'robots.txt');
let robots = fs.existsSync(rutaRobots) ? fs.readFileSync(rutaRobots, 'utf8') : 'User-agent: *\nAllow: /\n';
robots = robots.replace(/^Sitemap:.*\n?/gim, '').trimEnd() + `\n\nSitemap: ${base}sitemap.xml\n`;
fs.writeFileSync(rutaRobots, robots, 'utf8');

console.log('sitemap.xml → ' + base);
console.log('robots.txt actualizado con la misma URL.');
