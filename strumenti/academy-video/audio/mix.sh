#!/bin/bash
# uso: mix.sh video_muto.mp4 voce.wav offset_voce_sec uscita.mp4
# Musica: MUSICA=percorso (default brani/Chill-Wave.mp3, Kevin MacLeod, CC BY 4.0: citare in descrizione, vedi CREDITI.md)
# Livelli: voce -16 LUFS; tappeto musicale -28 LUFS (12 dB sotto) e circa 5 dB in meno mentre la voce parla.
set -e
V=$1; A=$2; OFF=$3; O=$4; DIR=$(dirname "$0"); M=${MUSICA:-$DIR/brani/Chill-Wave.mp3}
VOCE_LUFS=${VOCE_LUFS:--16}; MUSICA_LUFS=${MUSICA_LUFS:--28}
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$V"); FO=$(python3 -c "print(max(0,$D-3.5))")
# catena voce: 48 kHz, taglio dei bassi, meno impasto, più presenza, meno «s», compressione leggera
VFX="aresample=48000:resampler=soxr,highpass=f=80,equalizer=f=220:t=q:w=1.2:g=-2,equalizer=f=3000:t=q:w=0.9:g=2.5,deesser=i=0.35,acompressor=threshold=0.1:ratio=3:attack=5:release=150:makeup=1.5"
# incavo della musica dove sta la voce
MFX="aresample=48000:resampler=soxr,highpass=f=35,equalizer=f=1000:t=q:w=1:g=-2,equalizer=f=2800:t=q:w=1:g=-5"
lufs(){ ffmpeg -nostats -i "$1" -af "$2,ebur128=framelog=quiet" -f null - 2>&1 | awk '/^ *I:/{v=$2} END{print v}'; }
GV=$(python3 -c "print($VOCE_LUFS-($(lufs "$A" "$VFX")))")
GM=$(python3 -c "print($MUSICA_LUFS-($(lufs "$M" "$MFX")))")
ffmpeg -y -loglevel error -i "$V" -itsoffset $OFF -i "$A" -i "$M" -filter_complex "\
[1:a]$VFX,volume=${GV}dB,apad,asplit=2[v1][sc];[v1]pan=stereo|c0=c0|c1=c0[vo];\
[2:a]$MFX,volume=${GM}dB,atrim=0:$D,afade=t=in:st=0:d=1.5,afade=t=out:st=$FO:d=3.5[mu];\
[mu][sc]sidechaincompress=threshold=0.05:ratio=2.5:attack=150:release=900:knee=6[duck];\
[vo][duck]amix=inputs=2:duration=first:normalize=0,atrim=0:$D,alimiter=limit=0.84:attack=5:release=60:level=false[a]" \
-map 0:v -map "[a]" -c:v copy -c:a aac -ar 48000 -b:a 192k -shortest "$O"
