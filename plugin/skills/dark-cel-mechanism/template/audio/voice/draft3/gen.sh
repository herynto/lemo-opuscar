#!/bin/sh
# usage: gen.sh id seed out.wav   (id from lines.json, or LOOP for the one take that holds the last and the first line)
cd "$(dirname "$0")"
H=$HOME/.claude/lemo/lemo-voices
REF="$(python3 -c "import json;print(json.load(open('$H/voices/en-young-cheerful/ref.json'))['ref_text'])")"
if [ "$1" = LOOP ]; then T="So next time you hit the highway, just remember that at three thousand RPM, a car engine sets off a hundred bangs a second."
else T="$(python3 -c "import json;print([l for l in json.load(open('lines.json')) if l['id']=='$1'][0]['text'])")"; fi
"$H/venvs/mlxaudio/bin/python" "$H/engines/qwen3_tts/say.py" --variant base --ref "$H/voices/en-young-cheerful/ref.wav" --ref-text "$REF" --seed "${2:-7}" --lang en --text "$T" --out "$3" >/dev/null 2>"cand/gen_$1_$2.log" || echo FAIL "$1"
