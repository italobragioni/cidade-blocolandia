import subprocess,re,json,sys,itertools
import numpy as np
wav,script,out=sys.argv[1:4]
lines=[l.strip() for l in open(script) if l.strip()]
# energy envelope 10ms
import wave
w=wave.open(wav); sr=w.getframerate(); x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float)
hop=int(sr*0.01); n=len(x)//hop
e=np.array([np.sqrt(np.mean(x[i*hop:(i+1)*hop]**2))+1e-6 for i in range(n)])
db=20*np.log10(e/32768)
thr=max(np.percentile(db,15)+6,-45)
sp=db>thr
# smooth: fill gaps <80ms in speech
idx=np.where(sp)[0]; T=n*0.01
# find silences >=150ms
sil=[];i=0
while i<n:
    if not sp[i]:
        j=i
        while j<n and not sp[j]: j+=1
        if (j-i)>=15: sil.append((i*0.01,j*0.01))
        i=j
    else: i+=1
start=sil[0][1] if sil and sil[0][0]==0 else 0
end=sil[-1][0] if sil and sil[-1][1]>=T-0.02 else T
cands=[s for s in sil if s[0]>start and s[1]<end]
# DP: choose len(lines)-1 cut silences (ordered) to minimize squared deviation of speech time per line from chars*rate
def weight(l): return len(re.sub(r'[^\wáéíóúãõâêôçà]','',l.lower()))+ 3*l.count('...')
wts=np.array([weight(l) for l in lines],float)
pts=[start]+[ (a+b)/2 for a,b in cands]+[end]
speech_before=[]  # speech time up to pt excluding silences
def speech(t0,t1):
    tot=t1-t0
    for a,b in cands:
        ov=max(0,min(b,t1)-max(a,t0)); tot-=ov
    return tot
total_speech=speech(start,end); rate=total_speech/wts.sum()
L=len(lines); P=len(pts)
INF=1e18
dp=np.full((L+1,P),INF); bk=np.zeros((L+1,P),int)
dp[0][0]=0
silen=[0]+[b-a for a,b in cands]+[0]
for k in range(1,L+1):
    for j in range(1,P):
        if k==L and j!=P-1: continue
        best=INF;bj=0
        for i in range(max(0,j-6),j):
            if dp[k-1][i]>=INF: continue
            d=speech(pts[i],pts[j]); exp=wts[k-1]*rate
            c=dp[k-1][i]+((d-exp)/max(exp,0.4))**2 - 1.2*silen[j]*(k<L)
            if c<best: best=c;bj=i
        dp[k][j]=best;bk[k][j]=bj
j=P-1;cuts=[]
for k in range(L,0,-1):
    i=bk[k][j]; cuts.append((pts[i],pts[j])); j=i
cuts=cuts[::-1]
res=[]
for (a,b),l in zip(cuts,lines):
    # tighten to speech
    s=a; e2=b
    for x0,x1 in cands:
        if abs((x0+x1)/2-a)<1e-6: s=x1
        if abs((x0+x1)/2-b)<1e-6: e2=x0
    # words with internal pauses: distribute by weight over speech regions inside
    words=l.split()
    # pausas internas casadas com a pontuação da frase (vírgula, dois-pontos, reticências): cada trecho entre
    # pausas casadas é alinhado separadamente, pra legenda não adiantar/atrasar em volta das pausas dramáticas
    inner=[c for c in cands if c[0]>s and c[1]<e2]
    punct=[k+1 for k,w in enumerate(words[:-1]) if re.search(r'[.,:;!?…]$',w)]
    ww=np.array([max(1,weight(w.replace('...',''))) for w in words],float)
    sp_t=lambda t0,t1: (t1-t0)-sum(max(0,min(y,t1)-max(x,t0)) for x,y in inner)
    r8=sp_t(s,e2)/ww.sum(); bestc=None
    for m in range(0,min(len(inner),len(punct))+1):
        for qs in itertools.combinations(inner,m):
            for ps in itertools.combinations(punct,m):
                tb=[s]+[v for q in qs for v in q]+[e2]; wb=[0,*ps,len(words)]
                segs=[(tb[2*i],tb[2*i+1],wb[i],wb[i+1]) for i in range(m+1)]
                c=sum((sp_t(t0,t1)-ww[w0:w1].sum()*r8)**2/max(ww[w0:w1].sum()*r8,0.3) for t0,t1,w0,w1 in segs)-9*sum(q[1]-q[0] for q in qs)
                if bestc is None or c<bestc[0]: bestc=(c,segs)
    wl=[]
    for t0,t1,w0,w1 in bestc[1]:
        regs=[]; cur=t0
        for x0,x1 in inner:
            if x0>t0 and x1<t1: regs.append((cur,x0)); cur=x1
        regs.append((cur,t1)); sw=ww[w0:w1]
        rt=sum(r[1]-r[0] for r in regs); cum=np.concatenate([[0],np.cumsum(sw)])/sw.sum()*rt
        def tmap(v):
            for r0,r1 in regs:
                if v<=r1-r0+1e-9: return r0+v
                v-=r1-r0
            return regs[-1][1]
        wl+=[{'w':words[w0+i],'s':round(tmap(cum[i]+(1e-6 if i else 0)),3),'e':round(tmap(cum[i+1]),3)} for i in range(w1-w0)]
    # snap: a word that starts right after an internal pause
    res.append({'line':l,'s':round(s,3),'e':round(e2,3),'words':wl})
json.dump({'duration':T,'lines':res},open(out,'w'),ensure_ascii=False,indent=0)
for r in res: print(f"{r['s']:7.2f}-{r['e']:7.2f} {r['line']}")
