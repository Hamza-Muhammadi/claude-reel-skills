---
name: reel-editor
description: Edit a faceless Instagram Reel or TikTok from a voiceover - word-by-word captions, bold animated typography, glass cards, screen-recording demos, sound effects and an Instagram-ready export. Use when the user uploads a voiceover or screen recording and asks to make, edit or render a reel, short or vertical video.
---

# Reel Editor

Turns a voiceover (plus optional screen recordings or clips) into a finished 1080x1920 reel.
The look: dark background with warm and blue glow, big uppercase headlines that blur in letter by
letter, a gold highlight word, glass cards, and captions that pop word by word.

Everything is drawn as an HTML page, filmed frame by frame with Playwright, and encoded with ffmpeg.
No paid tools, no downloads needed.

## What you need from the user

1. **The voiceover** (mp3, m4a, wav or a video with sound). Required.
2. **The script** they recorded, as text. It makes the captions accurate.
3. Optional: **screen recordings or clips** to show inside the reel.
4. Optional: their **handle**, **brand colours** and a **logo or avatar** (a PNG with no background).

Ask for the voiceover and script only if they are missing. Decide everything else yourself.

## Workflow

1. **Set up a project folder** and copy `templates/` into it (index.html + fonts).
   Check the tools: `ffmpeg -version`, `node -e "require('playwright')"`.
   If Playwright is missing: `npm i playwright && npx playwright install chromium`.

2. **Clean the voice.** Convert to wav: `ffmpeg -i voice.mp4 -vn -ac 1 -ar 44100 vo.wav`.
   If a line is recorded twice, cut the extra take with `atrim` + `concat` and tell the user.

3. **Time the speech.** Run `bash scripts/timing.sh vo.wav`. It prints each speech segment.
   Match every segment to a line of the script. Spread the words of a line across its segment
   (longer words get more time) and save `words.json` as `[[seconds, "word"], ...]`.

4. **Plan the scenes.** One scene per idea, a change on screen every 1.5 to 2 seconds.
   - Frame 1 must already show the hook text. No empty first second.
   - Headlines: 2 to 4 words, uppercase, one key word in gold (`gold:true`).
   - Land each big word on the exact second it is spoken (from words.json).
   - Keep text between y=230 and y=1400. Instagram covers the bottom and right edge.
   - Hide captions (`null`) in a scene whose headline says the same words.
   - One call to action at the end, for example "Comment KEYWORD".

5. **Add clips.** Extract frames for each clip:
   `ffmpeg -ss START -t 5 -i clip.mp4 -vf "fps=30,scale=720:-2" -q:v 4 project/c/NAME/%04d.jpg`
   and show them with `clip('NAME', localTime, 'left:..;top:..;width:..;height:..')` inside a `.glass` card.
   **Privacy first:** before using a screen recording, look at frames from it and blur or crop out
   emails, phone numbers, passwords, names of other people and anything the user would not want public:
   `crop=w:h:x:y,gblur=sigma=18` on that box, or crop the shot.

6. **Write the scenes** in `index.html` (the `SC` list). Use the helpers:
   `H(text,t,start,size,{y,gold,glow})`, `pop(t,start)`, `bin(t,start)`, `clip(...)`, `.glass`, `.chip`.

7. **Check stills before rendering:** `node scripts/render.js project stills 30 --stills 1,4,8,12`.
   Look at every still: nothing cut off, nothing overlapping, text readable, nothing private visible.
   Fix and check again.

8. **Sound effects:** `bash scripts/sfx.sh`, then mix with ffmpeg `adelay` + `amix` at the scene
   changes (whoosh, about 0.25 volume) and the big word hits (pop, about 0.3). Voice stays at 1.0.

9. **Render and export:**
   `node scripts/render.js project video.mp4 SECONDS`
   `bash scripts/export.sh video.mp4 mix.m4a final.mp4`
   The export is H.264, high profile, faststart, about 10 Mbps, so it plays on phones and Instagram.

## Rules

- Never invent numbers, reviews or results. Use only what the user said.
- Do not put the user's email, phone or private details on screen.
- No music is added: tell the user to add a trending sound inside Instagram at low volume.
- Give the user the final file and a one-line summary of what is in each part of the reel.
