#!/usr/bin/env python3
"""Genera los iconos PWA y el icono de iOS de Pavones Natural.

Requiere Pillow. Ejemplo:
    python3 -m venv /tmp/pavones-venv
    /tmp/pavones-venv/bin/pip install Pillow
    /tmp/pavones-venv/bin/python herramientas/generar-iconos.py

El icono maskable mantiene el contenido dentro de la zona segura del 80 %
para que Android no recorte la hoja, el sol ni las olas.
"""
from pathlib import Path

try:
    from PIL import Image, ImageDraw
except ImportError:
    raise SystemExit('Falta Pillow. Instálalo en un entorno virtual antes de ejecutar este script.')

raiz = Path(__file__).resolve().parent.parent
salida = raiz / 'iconos'
salida.mkdir(exist_ok=True)

FONDO = '#0c4436'
SOL = '#f2a93b'
HOJA = '#2f9c70'
ESPUMA = '#e7f5ed'
OLA_MEDIA = '#9ed8bd'
OLA_BAJA = '#2f9c70'


def dibujar(lado: int, zona_segura: float) -> Image.Image:
    escala = 4
    s = lado * escala
    imagen = Image.new('RGB', (s, s), FONDO)
    d = ImageDraw.Draw(imagen)

    margen = (s * (1 - zona_segura)) / 2
    x0, y0 = margen, margen
    x1, y1 = s - margen, s - margen
    ancho, alto = x1 - x0, y1 - y0

    # Sol
    sol = ancho * 0.13
    d.ellipse([x0 + ancho * 0.64, y0 + alto * 0.12,
               x0 + ancho * 0.64 + sol * 2, y0 + alto * 0.12 + sol * 2], fill=SOL)

    # Hoja
    d.ellipse([x0 + ancho * 0.10, y0 + alto * 0.08,
               x0 + ancho * 0.46, y0 + alto * 0.36], fill=HOJA)
    d.line([x0 + ancho * 0.28, y0 + alto * 0.22,
            x0 + ancho * 0.40, y0 + alto * 0.12],
           fill=FONDO, width=max(2, round(s * 0.012)))

    # Olas
    colores = (ESPUMA, OLA_MEDIA, OLA_BAJA)
    for i, color in enumerate(colores):
        y = y0 + alto * (0.52 + i * 0.13)
        grosor = max(2, round(s * 0.028))
        d.arc([x0 + ancho * 0.06, y - alto * 0.07,
               x0 + ancho * 0.94, y + alto * 0.10],
              200, 340, fill=color, width=grosor)

    return imagen.resize((lado, lado), Image.LANCZOS)


for lado, nombre, zona in (
    (192, 'icono-192.png', 0.94),
    (512, 'icono-512.png', 0.94),
    (512, 'icono-maskable-512.png', 0.80),
    (180, 'apple-touch-icon.png', 0.94),
):
    destino = salida / nombre
    dibujar(lado, zona).save(destino, 'PNG', optimize=True)
    print(destino.relative_to(raiz))
