#!/usr/bin/env bash
# Instagram-ready export: bash export.sh video.mp4 audio.m4a final.mp4
ffmpeg -v error -y -i "$1" -i "$2" -map 0:v -map 1:a -c:v libx264 -preset medium -crf 21 -maxrate 10M -bufsize 20M \
 -profile:v high -level 4.1 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$3" && echo "ready: $3"
