"""Checks the finished film (run from the library root with .venv/bin/python): films/engine-four-stroke/render/check_final.py"""
import json, os, re, subprocess, sys
import numpy as np, soundfile as sf
F = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); V = sys.argv[1]; SR = 48000; bad = 0
def say(ok, s): global bad; bad += not ok; print(('ok    ' if ok else 'FAIL  ') + s)
run = lambda *a: subprocess.run(a, capture_output=True, text=True)
p = json.loads(run('ffprobe', '-v', 'error', '-count_frames', '-show_streams', '-show_format', '-of', 'json', V).stdout); v, a = p['streams'][0], p['streams'][1]
say((v['width'], v['height'], v['r_frame_rate'], int(v['nb_read_frames'])) == (1080, 1920, '24/1', 2064), '%sx%s, %s fps, %s frames, %s, %s' % (v['width'], v['height'], v['r_frame_rate'], v['nb_read_frames'], v['codec_name'], v['pix_fmt']))
say(abs(float(v['duration']) - 86) < .001 and abs(float(a['duration']) - 86) < .001, 'picture %s s, sound %s s, file %s s' % (v['duration'], a['duration'], p['format']['duration']))
r = run('ffmpeg', '-hide_banner', '-nostats', '-i', V, '-map', '0:a', '-af', 'ebur128=peak=true', '-f', 'null', '-').stderr; I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1]); tp = float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', r)[-1])
say(abs(I + 14) <= .3 and tp <= -1, 'loudness %.1f LUFS, true peak %.1f dBFS' % (I, tp))
r = run('ffmpeg', '-hide_banner', '-nostats', '-i', V, '-an', '-vf', 'blackdetect=d=0.04:pix_th=0.04:pic_th=0.995', '-f', 'null', '-').stderr; say('black_start' not in r, 'no black frames')
dec = lambda *pre: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', *pre, '-i', V, '-map', '0:a', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout, np.float32).reshape(-1, 2).astype(float)
y = dec(); mix = sf.read(F + '/audio/mix.wav')[0]; n = len(mix); say(len(y) == n, '%d decoded samples, the mix has %d' % (len(y), n))
e = np.sqrt(np.mean((y[:n] - mix) ** 2, 1)); w = 2400; c = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9); near = np.r_[e[-w:], e[:w]]; sig = c(np.r_[mix[-w:], mix[:w]])
say(c(near) < sig - 15, 'round the seam the decoded sound differs from the mix by %.1f dB, over the film %.1f dB (signal there %.1f dB)' % (c(near), c(e), sig))
st = np.abs(np.diff(np.r_[y[-w:], y[:w]], axis=0)).max(1); say(st[w - 1] <= np.delete(st, w - 1).max(), 'sample step over the looped seam %.4f; neighbours: median %.4f, max %.4f' % (st[w - 1], np.median(st), np.delete(st, w - 1).max()))
h = [c(np.r_[y[-w * 4:], y[:w * 4]][k * 480:(k + 1) * 480]) for k in range(40)]; say(min(h[18:22]) > -45, 'no hole at the seam: 10 ms levels %s dB' % ' '.join('%.0f' % q for q in h[15:25]))
print('%d failed' % bad); sys.exit(bad > 0)
