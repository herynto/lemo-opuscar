"""Build the v15 takes (48 kHz mono) from the chosen candidates and the reused draft2 takes. Run from draft3 with the library .venv.
Every take is trimmed to speech (pads: 40 ms before, 60 ms after), except the two halves of the loop take: L14b ends and L1a starts on the
same sample of cand/LOOP_s11.wav, so L14b followed directly by L1a is that take, untouched."""
import json,numpy as np,soundfile as sf
from scipy.signal import resample_poly
from pauses import env,pauses
SR=48000; MAXP=.28      # a pause inside a take longer than .30 s is shortened to this
PICK=dict(L1b=8,L2b=8,L2c=10,L3b=7,L3c=8,L4a=8,L4b=8,L4c=8,L5b=7,L6=8,L7b=108,L8c=8,L9b=8); LOOP=11; CUT=2.250
def load(f):
    y,sr=sf.read(f); y=y if y.ndim==1 else y.mean(1); return resample_poly(y,SR//sr,1) if sr!=SR else y
def edges(y):           # first and last sample of speech: RMS over -38 dB of the take's loudest, at least 20 ms long
    e,k=env(y,SR); q=e>e.max()*10**(-38/20); r=np.convolve(q,np.ones(10),'valid')==10; i=np.where(r)[0]; return i[0]*k,(i[-1]+10)*k+int(.01*SR)
def fade(y,a,b):
    y=y.copy(); 
    if a: n=int(a*SR); y[:n]*=np.linspace(0,1,n)
    if b: n=int(b*SR); y[-n:]*=np.linspace(1,0,n)
    return y
def tighten(y,log,name):
    for s,d in reversed(pauses(y,SR)):
        if d>.30 and s>.1 and s+d<len(y)/SR-.1:
            cut=d-MAXP; m=s+d/2; a,b=int((m-cut/2)*SR),int((m+cut/2)*SR); x=int(.01*SR); w=np.linspace(0,1,x)
            y=np.r_[y[:a-x],y[a-x:a]*(1-w)+y[b-x:b]*w,y[b:]]; log.append((name,round(s,2),round(d,2),MAXP))
    return y
L=json.load(open('lines.json')); T={}; E={}; log=[]
y=load(f'cand/LOOP_s{LOOP}.wav'); a,b=edges(y)
from pauses import trim
t0=trim(*(lambda z:(z[0] if z[0].ndim==1 else z[0].mean(1),z[1]))(sf.read(f'cand/LOOP_s{LOOP}.wav')))[0]*2   # CUT was measured on the 1 % trim
n=t0+int(CUT*SR); z=[j for j in range(n-96,n+96) if y[j-1]<0<=y[j]]; n=min(z,key=lambda j:abs(j-n))
p0=max(a-int(.04*SR),0); T['L14b']=fade(y[p0:n],.01,0); E['L14b']=(a-p0,n-p0); T['L1a']=fade(y[n:b+int(.06*SR)],0,.02); E['L1a']=(0,b-n)
print('loop cut at sample',n,'=',round(n/SR,3),'s, values',y[n-1],y[n])
for l in L:
    i=l['id']
    if l['src']=='loop': continue
    f=f"cand/{i}_s{PICK[i]}.wav" if l['src']=='new' else f"../draft2/{(l['src'].split(':')+[i])[1]}.wav"
    y=tighten(load(f),log,i); a,b=edges(y); p0=max(a-int(.04*SR),0); T[i]=fade(y[p0:b+int(.06*SR)],.01,.02); E[i]=(a-p0,b-p0)
# level: each take at most +-2 dB toward the median (as gen_mix.py); one gain for both loop halves
sp=lambda i:np.sqrt(np.mean(T[i][E[i][0]:E[i][1]]**2)); r={i:sp(i) for i in T}; r['L1a']=r['L14b']=np.sqrt((r['L1a']**2+r['L14b']**2)/2); med=np.median(list(r.values()))
G={i:float(np.clip(med/r[i],.79,1.26)) for i in T}; pk=max(np.abs(T[i]*G[i]).max() for i in T)
for i in T: sf.write(i+'.wav',(T[i]*G[i]*.7/pk).astype(np.float32),SR,subtype='FLOAT')
json.dump(dict(edges={i:[int(x) for x in E[i]] for i in E},gain_db={i:round(20*np.log10(G[i]),2) for i in G},tightened=log,picked=PICK,loop_seed=LOOP,loop_cut_s=n/SR),open('takes.json','w'),indent=1)
S=sum((E[i][1]-E[i][0])/SR for i in E); g=len(L)-1
print('speech',round(S,2),'gaps',g,'range',round(S+.1*g,1),'-',round(S+.3*g,1)); print('tightened',log); print('gain',{i:round(20*np.log10(G[i]),1) for i in G})
