#!/usr/bin/env bash
# Make simple sound effects (no downloads): whoosh, pop, click, ding, boom
ffmpeg -v error -y -f lavfi -i "anoisesrc=c=pink:d=0.35:a=0.6" -af "highpass=f=300,lowpass=f=4000,afade=t=in:d=0.12,afade=t=out:st=0.15:d=0.2" whoosh.wav
ffmpeg -v error -y -f lavfi -i "sine=f=520:d=0.09" -af "afade=t=out:d=0.09,volume=0.7" pop.wav
ffmpeg -v error -y -f lavfi -i "anoisesrc=c=white:d=0.03:a=0.7" -af "highpass=f=2000,afade=t=out:d=0.03" click.wav
ffmpeg -v error -y -f lavfi -i "aevalsrc=0.5*sin(2*PI*1320*t)*exp(-5*t)+0.3*sin(2*PI*1980*t)*exp(-6*t):d=0.6" ding.wav
ffmpeg -v error -y -f lavfi -i "aevalsrc=0.9*sin(2*PI*(70-30*t)*t)*exp(-4*t):d=0.8" boom.wav
echo "made whoosh.wav pop.wav click.wav ding.wav boom.wav"
