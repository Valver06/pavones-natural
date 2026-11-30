#!/usr/bin/env python3
"""Servidor local de Pavones Natural, sin dependencias.

Uso:
    cd ~/SurfCR/guiapavones
    python3 servidor.py
    # abre http://127.0.0.1:8000/ y detén con Ctrl+C

Sirve los tipos MIME correctos para WebP y para el manifiesto PWA, y evita
que el navegador guarde HTML, CSS o JS en caché mientras editas.
"""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

RAIZ = Path(__file__).resolve().parent


class Manejador(SimpleHTTPRequestHandler):
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        '.html': 'text/html; charset=utf-8',
        '.css': 'text/css; charset=utf-8',
        '.js': 'text/javascript; charset=utf-8',
        '.mjs': 'text/javascript; charset=utf-8',
        '.json': 'application/json; charset=utf-8',
        '.webmanifest': 'application/manifest+json; charset=utf-8',
        '.webp': 'image/webp',
        '.svg': 'image/svg+xml',
    }

    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        self.send_header('Service-Worker-Allowed', '/')
        super().end_headers()


def main() -> None:
    parser = argparse.ArgumentParser(description='Sirve la guía Pavones Natural en local.')
    parser.add_argument('--puerto', type=int, default=8000, help='puerto (por defecto 8000)')
    parser.add_argument('--host', default='127.0.0.1', help='host (por defecto 127.0.0.1)')
    args = parser.parse_args()

    manejador = partial(Manejador, directory=str(RAIZ))
    with ThreadingHTTPServer((args.host, args.puerto), manejador) as servidor:
        print(f'Pavones Natural en http://{args.host}:{args.puerto}/ · Ctrl+C para detener')
        try:
            servidor.serve_forever()
        except KeyboardInterrupt:
            print('\nServidor detenido.')


if __name__ == '__main__':
    main()
