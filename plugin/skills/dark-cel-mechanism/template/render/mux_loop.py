"""Delivery file of the looping film (run from the library root with .venv/bin/python):
  films/dark-cel-mechanism-test/render/mux_loop.py <video.mp4> <out.mp4> [--audio-only]     (--audio-only: keep the picture of <out.mp4>, replace its sound)
The picture is encoded as core/render/mux.sh does it (grain 2, x264 slow, crf 19) and the sound as it does (AAC 256 kb/s). Its loudnorm and limiter are left
out: they start from rest, which would be heard at the seam; audio/gen_mix.py masters the film as a ring instead.
AAC needs one packet before the first sound (its encoder delay). Here the encoder runs round the ring, so that packet holds the end of the film, not silence, and
the first and last packets are coded with their real neighbours. The container skips it and ends the track on the last sample: 86.0 s exactly."""
import os, subprocess, sys, tempfile
import numpy as np
from scipy.io import wavfile
film = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); vid, out = sys.argv[1:3]; only = '--audio-only' in sys.argv
ff = lambda *a: subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *map(str, a)], check=True)
sr, x = wavfile.read(film + '/audio/mix.wav'); n = len(x); P = 48; K = 1024
with tempfile.TemporaryDirectory() as d:
    wavfile.write(d + '/ring.wav', sr, np.concatenate([x[-P * K:], x, x[:P * K]])); ff('-i', d + '/ring.wav', '-c:a', 'aac', '-b:a', '256k', '-f', 'adts', d + '/ring.aac')
    b = open(d + '/ring.aac', 'rb').read(); pk = []; i = 0
    while i < len(b): L = ((b[i + 3] & 3) << 11) | (b[i + 4] << 3) | (b[i + 5] >> 5); pk.append(b[i:i + L]); i += L
    m = -(-n // K)                                                # packets the film fills; the last one is used only in part
    open(d + '/cut.aac', 'wb').write(b''.join(pk[P:P + 1 + m]))  # packet P decodes to the block before the film: the pre-roll
    if only: os.replace(out, d + '/v.mp4')
    else: ff('-i', vid, '-vf', 'fps=24,noise=c0s=2:allf=t,format=yuv420p', '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-r', '24', d + '/v.mp4')
    ff('-i', d + '/v.mp4', '-itsoffset', '%.9f' % (-K / sr), '-i', d + '/cut.aac', '-map', '0:v:0', '-map', '1:a:0', '-c', 'copy', '-bsf:a', "aac_adtstoasc,setts=duration='if(eq(N,%d),%d,%d)/SR/TB'" % (m, n - (m - 1) * K, K),
       '-movflags', '+faststart', d + '/o.mp4')
    subprocess.run(['cp', d + '/o.mp4', out], check=True)
print(out, n / sr, 's of sound,', m, '+ 1 packets')
