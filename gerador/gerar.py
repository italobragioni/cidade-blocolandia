#!/usr/bin/env python3
"""Gera o vídeo do dia seguinte e coloca na fila.

Uso:  python3 gerador/gerar.py [AAAA-MM-DD]
Sem data: usa amanhã (fuso America/Sao_Paulo), que é o dia em que o vídeo será publicado às 9h.

Saída: fila/AAAA-MM-DD.mp4, .jpg (capa) e .json (título, descrição, tags, status).
"""
import json, os, sys, subprocess, tempfile, datetime, random
from zoneinfo import ZoneInfo

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
FILA = os.path.join(RAIZ, 'fila')
os.makedirs(FILA, exist_ok=True)

temas = json.load(open(os.path.join(AQUI, 'temas.json')))
estado_path = os.path.join(AQUI, 'estado.json')
estado = json.load(open(estado_path)) if os.path.exists(estado_path) else {'proximo': 0}

if len(sys.argv) > 1:
    data = sys.argv[1]
else:
    data = (datetime.datetime.now(ZoneInfo('America/Sao_Paulo')) + datetime.timedelta(days=1)).date().isoformat()

meta_path = os.path.join(FILA, f'{data}.json')
if os.path.exists(meta_path):
    print(f'JA_EXISTE {meta_path}')
    sys.exit(0)

i = estado['proximo'] % len(temas)
tema = temas[i]
rnd = random.Random(data)

# variações visuais e de ritmo por vídeo
paletas = [
    [1.0, 1.0, 1.0],      # neutro
    [1.06, 1.0, 0.92],    # quente
    [0.93, 0.98, 1.07],   # frio
    [1.04, 0.97, 0.97],   # avermelhado
    [0.97, 1.03, 0.98],   # esverdeado
]
cores = [[1.0, 0.22, 0.20], [1.0, 0.45, 0.10], [0.95, 0.20, 0.55], [1.0, 0.75, 0.10], [0.70, 0.35, 1.0]]
cfg = {
    'perde': tema['perde'].upper(),
    'vence': tema['vence'].upper(),
    'cor': cores[i % len(cores)],
    'grade': paletas[(i // len(cores)) % len(paletas)] if i else [1.0, 1.0, 1.0],
    't_queda': round(rnd.uniform(7.6, 8.4), 2),
    'seed': rnd.randint(1, 10_000),
}

tmp = tempfile.mkdtemp()
cfg_path = os.path.join(tmp, 'cfg.json')
json.dump(cfg, open(cfg_path, 'w'))
env = dict(os.environ, VIDEO_CFG=cfg_path)

video_tmp = os.path.join(tmp, 'v.mp4')
wav = os.path.join(tmp, 'm.wav')
subprocess.run([sys.executable, os.path.join(AQUI, 'audio.py'), wav], env=env, check=True)
subprocess.run([sys.executable, os.path.join(AQUI, 'render.py'), 'video', video_tmp], env=env, check=True)

final_tmp = os.path.join(FILA, f'{data}.tmp.mp4')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', video_tmp, '-i', wav, '-map', '0:v', '-map', '1:a',
                '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', final_tmp], check=True)
os.replace(final_tmp, os.path.join(FILA, f'{data}.mp4'))

P, V = tema['perde'].capitalize(), tema['vence'].capitalize()
ap, av = tema.get('g_perde', 'a'), tema.get('g_vence', 'a')
titulos = [
    f'{ap.upper()} {P.lower()} começou na frente… olha o final 😳 #shorts',
    f'{P} vs {V}: quem chega no topo? 🪜 #shorts',
    f'Ninguém esperava esse final 😱 {P} vs {V} #shorts',
    f'Por que {ap} {P.lower()} SEMPRE perde 💀 #shorts',
    f'Assista até o final… {P} vs {V} 🔥 #shorts',
    f'{ap.upper()} {P.lower()} correu… {av} {V.lower()} chegou 🏆 #shorts',
]
ganchos = [
    'COMEÇOU NA FRENTE…\nOLHA O FINAL',
    'NINGUÉM ESPERAVA\nESSE FINAL',
    'QUEM CHEGA\nNO TOPO?',
    'ASSISTA\nATÉ O FIM',
    f'{ap.upper()} {P.upper()}\nNÃO AGUENTOU',
    'SÓ UM CHEGA\nNO DEGRAU 20',
]
k = rnd.randrange(len(titulos))
titulo = tema.get('titulo') or titulos[k]
gancho = ganchos[rnd.randrange(len(ganchos))]
capa_tmp = os.path.join(tmp, 'capa.jpg')
subprocess.run([sys.executable, os.path.join(AQUI, 'capa.py'), capa_tmp, gancho], env=env, check=True)
os.replace(capa_tmp, os.path.join(FILA, f'{data}.jpg'))
descricao = (
    f'{ap.upper()} {P.lower()} começa na frente… mas {av} {V.lower()} é quem chega ao degrau 20. 🪜\n\n'
    f'{tema.get("frase", "Não é sobre velocidade, é sobre constância.")}\n\n'
    '👉 Se inscreve e ativa o sininho pra ver o próximo duelo amanhã.\n\n'
    f'#shorts #motivacao #disciplina #{tema["perde"].lower().replace(" ", "")} #{tema["vence"].lower().replace(" ", "")} #mentalidade'
)
meta = {
    'data': data,
    'tema_indice': i,
    'perde': P, 'vence': V,
    'titulo': titulo[:100],
    'descricao': descricao,
    'tags': ['shorts', 'motivação', 'disciplina', 'mentalidade', tema['perde'].lower(), tema['vence'].lower(), 'animação'],
    'capa': f'fila/{data}.jpg',
    'status': 'pendente',
}
json.dump(meta, open(meta_path, 'w'), ensure_ascii=False, indent=2)
estado['proximo'] = estado['proximo'] + 1
json.dump(estado, open(estado_path, 'w'), indent=2)
print(f'OK {data} {P} vs {V}')
