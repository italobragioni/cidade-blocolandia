#!/usr/bin/env bash
# Monta o vídeo final a partir de: narração (mp3), roteiro (1 frase por linha) e motor/shotsN.js (1 plano por frase).
# Uso: produzir.sh <pasta_trabalho> <shotsN.js> <narracao.mp3> <roteiro.txt> [splits]
#   splits (opcional): "0:dorme,3:e" = novo plano a partir dessa palavra da frase (ver scripts/timeline.py)
# Variáveis da trilha (opcionais): CREEPY="início da frase onde a música fica sinistra", REV="início da frase da revelação", RUMBLE="frase1|frase2"
# Saída: <pasta_trabalho>/final.mp4 (1080x1920, duração = narração + 1,0s)
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
PROD="$(realpath -m "$1")"; SHOTS="$2"; MP3="$(realpath "$3")"; ROT="$(realpath "$4")"; SPLITS="${5:-}"
mkdir -p "$PROD"; cd "$PROD"
[ -d "$HERE/motor/node_modules/three" ] || (cd "$HERE/motor" && npm ci --silent >/dev/null 2>&1 || npm i --silent three@0.170.0 playwright@1.63.0 @fontsource/lilita-one >/dev/null)
ffmpeg -v error -y -i "$MP3" -af "silenceremove=start_periods=1:start_threshold=-45dB" -ar 44100 -ac 1 narracao.wav
python3 "$HERE/scripts/align.py" narracao.wav "$ROT" tempos.json
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 narracao.wav)
# vídeo termina ~1s após a última palavra (final fechado segura o último plano, sem tela preta). Defina T=... para forçar outra duração.
T=${T:-$(python3 -c "print(round($DUR+1.0,2))")}
python3 "$HERE/scripts/timeline.py" tempos.json timeline.json "$T" "$SPLITS"
N=$(python3 -c "import json;print(len(json.load(open('timeline.json'))['shots']))")
# render em 3 processos paralelos (o último plano, que é o mais longo, fica sozinho)
A=$(python3 -c "n=$N-1;print([i for i in range(n) if i%2==0])"); B=$(python3 -c "n=$N-1;print([i for i in range(n) if i%2==1])")
rm -rf shots
export PROD SHOTS
node "$HERE/motor/render.mjs" "$A" > r1.log 2>&1 & P1=$!
node "$HERE/motor/render.mjs" "$B" > r2.log 2>&1 & P2=$!
node "$HERE/motor/render.mjs" "[$((N-1))]" > r3.log 2>&1
wait $P1 $P2
cat r1.log r2.log r3.log
[ "$(ls shots/shot_*.mp4 | wc -l)" = "$N" ] || { echo "ERRO: faltam planos"; exit 1; }
ENDM=none NOBELLS=1 CREEPY="${CREEPY:-$(sed -n 3p "$ROT" | cut -c1-12)}" REV="${REV:-$(tail -n1 "$ROT" | cut -c1-8)}" RUMBLE="${RUMBLE:-}" python3 "$HERE/scripts/music.py"
ls shots/shot_*.mp4 | sed "s/^/file '/;s/$/'/" > list.txt
ffmpeg -v error -y -f concat -safe 0 -i list.txt -c copy video.mp4
ffmpeg -v error -y -i video.mp4 -i narracao.wav -i trilha.wav -filter_complex "[1:a]apad[n];[2:a]volume=0.4[m];[n][m]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.95[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -t "$T" -movflags +faststart final.mp4
echo "OK $PROD/final.mp4 $(ffprobe -v error -show_entries format=duration -of csv=p=0 final.mp4)s"
