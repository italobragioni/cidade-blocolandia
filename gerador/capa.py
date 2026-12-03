#!/usr/bin/env python3
"""Gera a capa (thumbnail) vertical 1080x1920 em JPEG (<2 MB).

Uso: VIDEO_CFG=cfg.json python3 gerador/capa.py saida.jpg "LINHA DE GANCHO"
Usa um quadro do final do vídeo (vencedor no topo, perdedor caído) + texto grande.
"""
import os, sys, math, subprocess
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.argv, ARGS = ['x', 'capa'], sys.argv[1:]
import importlib.util
spec = importlib.util.spec_from_file_location('r', os.path.join(AQUI, 'render.py'))
R = importlib.util.module_from_spec(spec); spec.loader.exec_module(R)
import cairo

saida = ARGS[0]
gancho = ARGS[1] if len(ARGS) > 1 else 'QUEM CHEGA NO TOPO?'
W, H = R.W_OUT, R.H_OUT

F = int(15.8 * R.FPS)
T = F / R.FPS
cx, cy, z = R.CAM[F]
z2 = z * 0.84
cy2 = cy - 150
R.CAM[F] = (cx - 110, cy2, z2)
surf = R.render(F)
ctx = cairo.Context(surf)
def scr(p):
    return (W * 0.5 + (p[0] - (cx - 110)) * z2, H * 0.46 + (p[1] - cy2) * z2)
caido = scr(R.prone_joints(T)['hip'])
caido_cab = scr(R.prone_joints(T)['head'])
vencedor = scr(R.walk_joints(T, 'D')['head'])

# escurece o topo e a base para o texto saltar
g = cairo.LinearGradient(0, 0, 0, H)
g.add_color_stop_rgba(0, 0, 0, 0, 0.88); g.add_color_stop_rgba(0.27, 0, 0, 0, 0.25)
g.add_color_stop_rgba(0.62, 0, 0, 0, 0.0); g.add_color_stop_rgba(1, 0, 0, 0, 0.80)
ctx.set_source(g); ctx.paint()

FONT = "Montserrat"
def fit_size(text, maxw, start, weight=cairo.FONT_WEIGHT_BOLD):
    s = start
    ctx.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, weight)
    while s > 30:
        ctx.set_font_size(s)
        if ctx.text_extents(text).x_advance <= maxw: break
        s -= 4
    return s

def big_text(text, cy, size_start, fill, stroke=(0, 0, 0), sw=16, tilt=0.0, glow=None):
    s = fit_size(text, W * 0.9, size_start)
    ctx.set_font_size(s)
    e = ctx.text_extents(text)
    ctx.save()
    ctx.translate(W / 2, cy); ctx.rotate(tilt)
    x, y = -e.x_advance / 2, e.height / 2
    if glow:
        for w_, a_ in ((60, 0.10), (36, 0.18), (22, 0.30)):
            ctx.new_path(); ctx.move_to(x, y); ctx.text_path(text)
            ctx.set_source_rgba(*glow, a_); ctx.set_line_width(w_); ctx.set_line_join(cairo.LINE_JOIN_ROUND); ctx.stroke()
    # sombra
    ctx.new_path(); ctx.move_to(x + 8, y + 10); ctx.text_path(text)
    ctx.set_source_rgba(0, 0, 0, 0.6); ctx.fill()
    ctx.new_path(); ctx.move_to(x, y); ctx.text_path(text)
    ctx.set_source_rgb(*stroke); ctx.set_line_width(sw); ctx.set_line_join(cairo.LINE_JOIN_ROUND); ctx.stroke_preserve()
    ctx.set_source_rgb(*fill); ctx.fill()
    ctx.restore()
    return W / 2 + e.x_advance / 2

def badge(cx, cy, r, ok):
    ctx.new_path(); ctx.arc(cx, cy, r, 0, 2 * math.pi)
    ctx.set_source_rgb(0, 0, 0); ctx.set_line_width(14); ctx.stroke_preserve()
    ctx.set_source_rgb(*((0.15, 0.78, 0.30) if ok else (0.92, 0.12, 0.12))); ctx.fill()
    ctx.set_source_rgb(1, 1, 1); ctx.set_line_width(r * 0.28); ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    ctx.new_path()
    if ok:
        ctx.move_to(cx - r * 0.45, cy + 0.02 * r); ctx.line_to(cx - r * 0.1, cy + r * 0.38); ctx.line_to(cx + r * 0.5, cy - r * 0.35)
    else:
        ctx.move_to(cx - r * 0.4, cy - r * 0.4); ctx.line_to(cx + r * 0.4, cy + r * 0.4)
        ctx.move_to(cx + r * 0.4, cy - r * 0.4); ctx.line_to(cx - r * 0.4, cy + r * 0.4)
    ctx.stroke()

perde, vence = R.LABEL_O, R.LABEL_D
YELLOW = (1.0, 0.86, 0.10)

# topo: PERDE ✗  /  VS  /  VENCE ✓
r1 = big_text(perde, 200, 170, R.ACCENT, glow=R.ACCENT, tilt=-0.03)
big_text('VS', 330, 110, (1, 1, 1))
r2 = big_text(vence, 460, 170, (1, 1, 1), glow=(1, 1, 0.85), tilt=0.02)
badge(min(W - 75, r1 + 40), 95, 58, False)
badge(min(W - 75, r2 + 40), 545, 58, True)

# base: gancho em amarelo
linhas = gancho.split('\n')
y0 = H - 290 if len(linhas) > 1 else H - 200
for k, ln in enumerate(linhas):
    big_text(ln, y0 + k * 150, 140, YELLOW, sw=18)

# círculo vermelho no caído + brilho no vencedor
mx, my = (caido[0] + caido_cab[0]) / 2, (caido[1] + caido_cab[1]) / 2
ctx.save(); ctx.translate(mx, my); ctx.rotate(-0.6); ctx.scale(1.0, 0.62)
ctx.new_path(); ctx.arc(0, 0, 200, 0, 2 * math.pi)
ctx.restore()
ctx.set_source_rgb(0, 0, 0); ctx.set_line_width(26); ctx.stroke_preserve()
ctx.set_source_rgb(0.95, 0.12, 0.12); ctx.set_line_width(16); ctx.stroke()
ctx.save(); ctx.set_operator(cairo.OPERATOR_ADD)
g = cairo.RadialGradient(vencedor[0], vencedor[1] + 80, 10, vencedor[0], vencedor[1] + 80, 260)
g.add_color_stop_rgba(0, 1, 0.95, 0.7, 0.22); g.add_color_stop_rgba(1, 1, 0.95, 0.7, 0)
ctx.set_source(g); ctx.paint(); ctx.restore()

png = saida + '.png'
surf.write_to_png(png)
q = 3
while True:
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', png, '-q:v', str(q), saida], check=True)
    if os.path.getsize(saida) < 1_900_000 or q > 15: break
    q += 2
os.remove(png)
print('CAPA', saida, os.path.getsize(saida))
