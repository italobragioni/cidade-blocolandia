#!/bin/bash
# ./narracao.sh EP URL_DO_MP3   (precisa de out/EP/roteiro.txt, uma frase por linha)
cd "$(dirname "$0")" && O=out/$1 && mkdir -p $O && { [ -z "$2" ] || curl -sS -o $O/raw.mp3 "$2"; } && ffmpeg -v error -y -i $O/raw.mp3 -af "silenceremove=start_periods=1:start_threshold=-45dB" -ar 24000 -ac 1 $O/narr.wav && python3 audio/guia.py $O && python3 audio/alinhar.py $O
