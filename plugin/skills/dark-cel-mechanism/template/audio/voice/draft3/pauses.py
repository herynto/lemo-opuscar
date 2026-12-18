"""pauses.py file...: length of the trimmed take and every pause inside it (RMS under -38 dB of the take's peak RMS, >= 0.12 s)."""
import sys,numpy as np,soundfile as sf
def env(y,sr,w=.010,h=.002):
    n=int(w*sr);k=int(h*sr); c=np.cumsum(np.r_[0,y**2]); i=np.arange(0,len(y)-n,k); return np.sqrt((c[i+n]-c[i])/n),k
def trim(y,sr,pre=.03,post=.06):
    nz=np.where(np.abs(y)>.01*np.abs(y).max())[0]; return max(nz[0]-int(pre*sr),0),min(nz[-1]+int(post*sr),len(y))
def pauses(y,sr,db=-38,mn=.12):
    e,k=env(y,sr); q=e<e.max()*10**(db/20); out=[];s=None
    for i,v in enumerate(np.r_[q,False]):
        if v and s is None: s=i
        if not v and s is not None:
            if (i-s)*k/sr>=mn: out.append((s*k/sr,(i-s)*k/sr))
            s=None
    return out
if __name__=='__main__':
    for f in sys.argv[1:]:
        y,sr=sf.read(f); y=y if y.ndim==1 else y.mean(1); a,b=trim(y,sr); y=y[a:b]
        print(f.split('/')[-1],round(len(y)/sr,2),' '.join(f'{s:.2f}+{d:.2f}' for s,d in pauses(y,sr)))
