#!/usr/bin/env python3
"""Genera las versiones WebP de 480 y 960 px usadas por la guía.

Requiere Pillow. Ejemplo:
    python3 -m venv /tmp/pavones-venv
    /tmp/pavones-venv/bin/pip install Pillow
    /tmp/pavones-venv/bin/python herramientas/optimizar-imagenes.py
"""
from pathlib import Path

try:
    from PIL import Image, ImageOps
except ImportError:
    raise SystemExit('Falta Pillow. Instálalo en un entorno virtual antes de ejecutar este script.')

raiz = Path(__file__).resolve().parent.parent
fotos = raiz / 'imagenes' / 'fotos'
salidas = {480: fotos / '480', 960: fotos / '960'}
for carpeta in salidas.values():
    carpeta.mkdir(parents=True, exist_ok=True)

for origen in sorted(fotos.glob('*.jpg')):
    imagen = ImageOps.exif_transpose(Image.open(origen)).convert('RGB')
    for ancho, carpeta in salidas.items():
        copia = imagen.copy()
        if copia.width > ancho:
            alto = round(copia.height * ancho / copia.width)
            copia = copia.resize((ancho, alto), Image.LANCZOS)
        destino = carpeta / (origen.stem + '.webp')
        copia.save(destino, 'WEBP', quality=78, method=6)
        print(destino.relative_to(raiz))
