"""Assemble the v15 listen draft from the takes of takes.py. Run from draft3 with the library .venv, after takes.py and asr_check.py (words.json).
Film time 0 = first sample of L1a; the film's last sample = last sample of L14b. Gaps (silence between two takes' speech) 0.10-0.26 s."""
import json,re,difflib,numpy as np,soundfile as sf
from pauses import env
SR=48000; BAR=2*SR   # total length: whole bars at 120 bpm (2 s), so whole frames at 24 fps too; mean gap about 0.2 s
L=json.load(open('lines.json')); K=json.load(open('takes.json')); E=K['edges']; T={l['id']:sf.read(l['id']+'.wav')[0] for l in L}; ids=[l['id'] for l in L]
# relative weight of the gap BEFORE a line: after a question short, new thought longer, the turn longest, b after a running on
W={'L1b':1,'L2a':1.2,'L2b':.8,'L2c':.9,'L3a':1.2,'L3b':.8,'L3c':1,'L4a':1.2,'L4b':.9,'L4c':.9,'L5a':1.2,'L5b':.9,'L6':1.5,'L7a':1.2,'L7b':.8,'L8a':1.2,'L8b':.8,'L8c':.9,'L9a':1.2,'L9b':.8,
   'L10a':1.2,'L10b':1,'L11a1':1.2,'L11a2':.9,'L11b1':1.1,'L11b2':.9,'L11c':1.2,'L12':1.2,'L13a':1.2,'L13b':1.2,'L14a':1.3,'L14b':.9}
S=sum(E[i][1]-E[i][0] for i in ids); g=len(ids)-1
# soft: how much quieter than -36 dBFS a take's first and last sounds stay. The ear hears that as part of the gap, so it comes off the gap.
def soft(i):
    y=T[i][E[i][0]:E[i][1]]; e,k=env(y,SR); q=np.where(e>10**(-36/20))[0]; return q[0]*k/SR,max(0,(len(y)-q[-1]*k)/SR-.01)
F={i:soft(i) for i in ids}; hi={i:max(.10,min(.26,.36-F[p][1]-F[i][0])) for p,i in zip(ids,ids[1:])}
gaps=lambda k:[min(hi[i],max(.10,k*W[i])) for i in ids[1:]]
tot=round((S+.2*SR*g)/BAR)*BAR
while S+sum(gaps(9))*SR<tot: tot-=BAR
a,b=0,2
for _ in range(60):
    k=(a+b)/2; a,b=(k,b) if sum(gaps(k))*SR<tot-S else (a,k)
G=[int(round(x*SR)) for x in gaps(k)]; G[-2]+=tot-S-sum(G)
buf=np.zeros(tot); st={}; t=0
for n,i in enumerate(ids):
    if n: t+=G[n-1]
    st[i]=t; x=t-E[i][0]; y=T[i]; buf[max(x,0):min(x+len(y),tot)]+=y[max(-x,0):min(len(y),tot-x)]; t+=E[i][1]-E[i][0]
assert t==tot and st['L1a']==0
sf.write('../../narration_draft_v15.wav',buf.astype(np.float32),SR,subtype='PCM_24')
ten=10*SR; sf.write('../../loop_test_v15.wav',np.r_[buf[-ten:],buf[:ten]].astype(np.float32),SR,subtype='PCM_24')
# words: the script's own words with the times whisper heard (a stretch it wrote differently, like 3,000, is shared out by letters)
A=json.load(open('words.json')); n=lambda s:re.sub(r"[^a-z0-9]","",s.lower()); out=[]
for l in L:
    i=l['id']; off=E[i][0]/SR; d=(E[i][1]-E[i][0])/SR; w=l['text'].split(); h=[x for x in A[i] if n(x[0])]; ws=[None]*len(w)
    for op,a0,a1,b0,b1 in difflib.SequenceMatcher(None,[n(x) for x in w],[n(x[0]) for x in h],autojunk=False).get_opcodes():
        if op=='equal':
            for q in range(a1-a0): ws[a0+q]=(h[b0+q][1],h[b0+q][2],False)
        elif a1>a0:
            s0=h[b0][1] if b1>b0 else (ws[a0-1][1] if a0 else 0); s1=h[b1-1][2] if b1>b0 else s0+.1; c=np.cumsum([0]+[len(x) for x in w[a0:a1]]); 
            for q in range(a1-a0): ws[a0+q]=(s0+(s1-s0)*c[q]/c[-1],s0+(s1-s0)*c[q+1]/c[-1],True)
    cl=lambda v:min(d,max(0,v-off)); words=[dict(w=x,t0=round(st[i]/SR+cl(s[0]),3),t1=round(st[i]/SR+cl(s[1]),3),**({'est':True} if s[2] else {})) for x,s in zip(w,ws)]
    out.append(dict(id=i,shot=l['shot'],text=l['text'],src=l['src'],start=round(st[i]/SR,4),dur=round(d,4),file_offset=round(off,4),gap_before=round(G[ids.index(i)-1]/SR,4) if i!='L1a' else 0.0,words=words))
shots={}
for o in out: shots.setdefault(o['shot'],[o['start'],0])[1]=round(o['start']+o['dur'],3)
json.dump(dict(total=tot/SR,fps=24,frames=tot/2000,speech=round(S/SR,3),note='start/dur: the speech itself, in film seconds; a take file is placed at start - file_offset. Word times: whisper base.en, about +-0.1 s. est: shared out inside a number. L14b ends at total, L1a starts at 0, one take: no fade, no filter, no separate gain on either side.',
  shots=shots,lines=out,start={o['id']:o['start'] for o in out},dur={o['id']:o['dur'] for o in out}),open('timing.json','w'),indent=1)
print('total',tot/SR,'frames',tot/2000,'speech',round(S/SR,2),'gap min/max',min(G)/SR,max(G)/SR); print('shots',shots)
for o in out: print(o['id'],o['start'],round(o['start']+o['dur'],2),'gap',o['gap_before'],'|',' '.join(f"{x['w']}@{x['t0']}" for x in o['words']))
