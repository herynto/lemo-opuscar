"""Measure the v15 listen draft: silences (ffmpeg silencedetect, d=0.2) between and inside takes, and the loop seam. Run after asm.py."""
import json,re,subprocess,sys,numpy as np,soundfile as sf,soxr
sys.path[:0]=['.','../../../../../core/tts']
import voice_check as V
from scipy.signal import resample_poly
from pauses import env
sr=48000; D='../../narration_draft_v15.wav'; Q='../../loop_test_v15.wav'; y,_=sf.read(D); x,_=sf.read(Q); K=json.load(open('takes.json')); T=json.load(open('timing.json'))['lines']; out={'total_s':len(y)/sr,'loop_test_s':len(x)/sr}
sil=lambda f,n,d:[(float(e)-float(u),float(u)) for e,u in re.findall(r'silence_end: ([\d.]+) \| silence_duration: ([\d.]+)',subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af',f'silencedetect=n={n}dB:d={d}','-f','null','-'],capture_output=True,text=True).stderr)]
for n in(-50,-45,-40,-35):
    be,ins=[],[]
    for s,u in sil(D,n,.2):
        m=s+u/2; b=[l['id'] for l in T if l['id']!='L1a' and l['start']-l['gap_before']-.02<=m<=l['start']+.02]
        (be if b else ins).append((round(u,3),'before '+b[0] if b else [l['id'] for l in T if l['start']<=m<=l['start']+l['dur']+.02][0],round(s,2)))
    out[f'silence_{n}dB']=dict(between=sorted(be,reverse=True)[:4],inside=sorted(ins,reverse=True)[:5],n_between=len(be),n_over_0_30=sum(u>.3 for u,*_ in be+ins),total_s=round(sum(u for u,*_ in be+ins),2))
out['seam_silences_-40dB_d0.05']=[(round(s-10,3),round(u,3)) for s,u in sil(Q,-40,.05) if -1<s-10<1]
o,_=sf.read(f"cand/LOOP_s{K['loop_seed']}.wav"); o=resample_poly(o,2,1); c=round(K['loop_cut_s']*sr); a=o[c-sr:c+sr]; b=x[9*sr:11*sr]; g=(a@b)/(a@a)
out['seam_vs_original_take']=dict(gain_db=round(20*np.log10(g),2),residual_db=round(10*np.log10(((b-g*a)**2).sum()/(b**2).sum()),1))
out['seam_step']=float(abs(x[10*sr]-x[10*sr-1])); r=lambda z:round(20*np.log10(np.sqrt(np.mean(z**2))),1)
def f(z):
    z=soxr.resample(z,sr,16000); fr=V.frames(z/np.abs(z).max()); ac=V.active(fr); p=V.yin(fr); v=p[ac&(p>0)]; return round(float(np.median(V.fold_octaves(v))),1)
for d in(.3,.5,1,2): A,B=x[int((10-d)*sr):10*sr],x[10*sr:int((10+d)*sr)]; out[f'seam_{d}s']=dict(rms=(r(A),r(B)),f0=(f(A),f(B)),st=round(12*np.log2(f(B)/f(A)),1))
json.dump(out,open('measure.json','w'),indent=1); [print(k,v) for k,v in out.items()]
