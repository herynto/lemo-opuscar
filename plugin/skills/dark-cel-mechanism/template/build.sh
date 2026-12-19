#!/bin/sh
# Rebuilds <folder>-<version>.mp4, poster.jpg and subtitles_en.srt from the source and the approved narration (audio/narration_draft_v15.wav, never re-made here):
#   sh films/<name>/build.sh            --sound: keep the drawn picture, redo the sound
# Needs the library's node_modules and .venv, ffmpeg, and the CC0 sound packs in ~/.claude/lemo/lemo-sfx.
set -e
cd "$(dirname "$0")"; F=$(pwd); LIB=$(cd ../.. && pwd); PY=$LIB/.venv/bin/python; NAME=$(basename "$F"); V=v1; SILENT=$F/render/film_${V}_silent.mp4   # raise V every round
cd "$LIB"
node core/storyboard/storyboard.mjs "films/$NAME" --check                       # the storyboard the user approved, unchanged since
node "$F/render/events.mjs"                                                  # picture -> audio/events_v3.json
"$PY" "$F/audio/gen_music.py"; "$PY" "$F/audio/gen_sfx_v9.py" | tail -1; "$PY" "$F/audio/gen_mix.py" | tail -1
"$PY" "$F/audio/check_sync.py"
"$PY" "$F/audio/key_hits.py"                                                  # no important sound too faint
if [ "$1" != --sound ] || [ ! -f "$SILENT" ]; then
  node "$F/render/gate.mjs" --subs; node "$F/render/gate.mjs" --passed        # the gate: no full render with an open finding
  node core/render/video.mjs "films/$NAME" --size 1080x1920 --fps 24 --workers 4 --out "$SILENT" | tail -1
fi
"$PY" "$F/render/mux_loop.py" "$SILENT" "$F/$NAME-$V.mp4"
node "$F/render/stills.mjs"                                                  # poster.jpg, subtitles_en.srt
"$PY" "$F/render/check_final.py" "$F/$NAME-$V.mp4"
