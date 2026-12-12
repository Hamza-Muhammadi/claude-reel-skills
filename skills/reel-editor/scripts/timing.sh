#!/usr/bin/env bash
# Print the speech segments of a voiceover (start end), from silence detection. Usage: bash timing.sh voice.mp3
ffmpeg -i "$1" -af silencedetect=noise=-35dB:d=0.2 -f null - 2>&1 | grep -E "silence_(start|end)" \
 | sed 's/.*silence_\(start\|end\): \([0-9.]*\).*/\1 \2/' | awk '$1=="end"{s=$2} $1=="start"&&s!=""{printf "speech %s -> %s\n", s, $2}'
