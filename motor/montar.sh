#!/bin/bash
# ./montar.sh EP   -> out/EP/final.mp4 e out/EP/capa.jpg (renderiza fundos, quadros, trilha e junta)
set -e; cd "$(dirname "$0")"; O=out/$1; node run.mjs $1 info; python3 audio/mix.py $1
[ "$2" = semfundo ] || node run.mjs $1 bg
node run.mjs $1 video 0 2 & A=$!; node run.mjs $1 video 1 2 & B=$!; wait $A; wait $B; node run.mjs $1 capa
printf "file part0.mp4\nfile part1.mp4\n" > $O/l.txt; ffmpeg -v error -y -f concat -i $O/l.txt -c copy $O/v.mp4
M=$(ffmpeg -i $O/mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p'); g(){ echo "$M" | grep "\"$1\"" | sed 's/.*: "//;s/".*//'; }
ffmpeg -v error -y -i $O/v.mp4 -i $O/mix.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset)" -ar 48000 -c:v copy -c:a aac -b:a 256k -movflags +faststart -shortest $O/final.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,duration,nb_frames -of csv=p=0 $O/final.mp4; ls -la $O/final.mp4 $O/capa.jpg
