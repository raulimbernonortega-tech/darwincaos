# Pantalla de arranque de Android igual que la portada de la web:
# logo redondo (img/logo.png recortado al círculo azul, 80 %) de 96 dp con su aro y su brillo azul,
# centrado sobre un lienzo transparente de 300 dp (el fondo lo pone Android: backgroundColor).
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import os, sys
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
logo = Image.open(os.path.join(RAIZ, 'img/logo.png')).convert('RGB')
for carpeta, f in [('mdpi', 1), ('hdpi', 1.5), ('xhdpi', 2), ('xxhdpi', 3), ('xxxhdpi', 4)]:
    N = int(300 * f); D = 96 * f; c = N / 2; SS = 4
    # logo: el círculo visible es el 80 % central de img/logo.png
    lw = int(round(D * 1.25))
    L = logo.resize((lw, lw), Image.LANCZOS)
    capa = Image.new('RGBA', (N, N), (0, 0, 0, 0))
    capa.paste(L, (int(round(c - lw / 2)), int(round(c - lw / 2))))
    m = Image.new('L', (N * SS, N * SS), 0)
    ImageDraw.Draw(m).ellipse([(c - D / 2) * SS, (c - D / 2) * SS, (c + D / 2) * SS, (c + D / 2) * SS], fill=255)
    m = m.resize((N, N), Image.LANCZOS)
    capa.putalpha(m)
    # brillo azul (box-shadow 0 0 40px rgba(56,189,248,.45)) y aro (0 0 0 2px rgba(56,189,248,.85))
    g = Image.new('L', (N, N), 0)
    ImageDraw.Draw(g).ellipse([c - D / 2, c - D / 2, c + D / 2, c + D / 2], fill=255)
    g = np.array(g.filter(ImageFilter.GaussianBlur(20 * f))).astype(np.float32) / 255 * 0.45 * 1.6
    aro = Image.new('L', (N * SS, N * SS), 0); r2 = (D / 2 + 2 * f) * SS
    ImageDraw.Draw(aro).ellipse([c * SS - r2, c * SS - r2, c * SS + r2, c * SS + r2], fill=255)
    aro = np.array(aro.resize((N, N), Image.LANCZOS)).astype(np.float32) / 255 * 0.85
    a_logo = np.array(m).astype(np.float32) / 255
    base = np.zeros((N, N, 4), np.float32)
    azul = np.array([56, 189, 248], np.float32)
    a1 = np.clip(g, 0, 1); base[..., :3] = azul; base[..., 3] = a1
    # aro encima del brillo
    a2 = aro + a1 * (1 - aro); base[..., :3] = azul; base[..., 3] = a2
    # logo encima de todo
    lg = np.array(capa).astype(np.float32)
    out_a = a_logo + base[..., 3] * (1 - a_logo)
    out_rgb = (lg[..., :3] * a_logo[..., None] + base[..., :3] * (base[..., 3] * (1 - a_logo))[..., None]) / np.maximum(out_a, 1e-6)[..., None]
    out = np.dstack([out_rgb, out_a * 255]).clip(0, 255).astype(np.uint8)
    dst = os.path.join(RAIZ, f'android/app/src/main/res/drawable-{carpeta}/splash.png')
    Image.fromarray(out, 'RGBA').save(dst, optimize=True)
    print(dst, N)
