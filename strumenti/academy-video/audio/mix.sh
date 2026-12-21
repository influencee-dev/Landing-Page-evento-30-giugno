#!/bin/bash
# uso: mix.sh video_muto.mp4 voce.wav offset_voce_sec uscita.mp4
V=$1; A=$2; OFF=$3; O=$4; D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$V")
FO=$(python3 -c "print(max(0,$D-3))")
ffmpeg -y -loglevel error -i "$V" -itsoffset $OFF -i "$A" -stream_loop -1 -i "$(dirname $0)/musica-base.flac" -filter_complex "\
[1:a]aresample=44100,aformat=channel_layouts=stereo,apad,volume=1.0,asplit=2[vo][sc];\
[2:a]atrim=0:$D,volume=0.55,afade=t=in:st=0:d=2.5,afade=t=out:st=$FO:d=3[mu];\
[mu][sc]sidechaincompress=threshold=0.03:ratio=6:attack=40:release=400[duck];\
[vo][duck]amix=inputs=2:duration=first:normalize=0,atrim=0:$D,loudnorm=I=-16:TP=-1.5[a]" \
-map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -shortest "$O"
