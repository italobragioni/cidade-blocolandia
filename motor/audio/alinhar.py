# alinha a narracao final (narr.wav) ao guia e imprime inicio-fim de cada frase
import os,sys;os.chdir(sys.argv[1])
import json,numpy as np,soundfile as sf
from scipy.fftpack import dct
def feat(p):
    x,sr=sf.read(p);h=int(sr*.02);w=int(sr*.04);n=(len(x)-w)//h
    fr=np.stack([x[i*h:i*h+w] for i in range(n)])*np.hanning(w)
    P=np.abs(np.fft.rfft(fr,1024))**2;f=np.fft.rfftfreq(1024,1/sr)
    m=lambda f:2595*np.log10(1+f/700);c=np.linspace(m(80),m(7000),28);F=m(f)
    fb=np.maximum(0,1-np.abs(F[None]-c[:,None])/(c[1]-c[0]))
    M=dct(np.log(P@fb.T+1e-7),axis=1,norm='ortho')[:,:13];e=20*np.log10(np.sqrt((fr**2).mean(1))+1e-6)
    M=(M-M.mean(0))/(M.std(0)+1e-6);M[:,0]*=1.5;return M,e
B,eb=feat('guia.wav');A,ea=feat('narr.wav')
D=np.sqrt(((B[:,None]-A[None])**2).sum(2))
n,m=D.shape;C=np.full((n+1,m+1),1e18);C[0,0]=0;K=np.zeros((n+1,m+1),np.int8)
for i in range(1,n+1):
    r=C[i];p=C[i-1]
    for j in range(1,m+1):
        o=(p[j-1],p[j]+.6,r[j-1]+.6);k=0 if o[0]<=o[1] and o[0]<=o[2] else (1 if o[1]<=o[2] else 2)
        r[j]=o[k]+D[i-1,j-1];K[i,j]=k
i,j=n,m;mp=np.zeros(n+1)
while i>0 and j>0:
    mp[i-1]=j-1;k=K[i,j]
    if k==0:i-=1;j-=1
    elif k==1:i-=1
    else:j-=1
L=json.load(open('guia.json'));sil=ea<max(np.percentile(ea,10)+8,-48)
runs=[];q=0
while q<m:
    if sil[q]:
        z=q
        while z<m and sil[z]:z+=1
        if z-q>=5:runs.append((q*.02,z*.02))
        q=z
    else:q+=1
runs=[(0,0)]*(0)+runs;cut=[]
for a,b in zip(L,L[1:]):
    t=mp[min(n-1,int((a['e']+b['s'])/2/.02))]*.02
    r=min(runs,key=lambda r:abs((r[0]+r[1])/2-t)-.8*(r[1]-r[0]));cut.append((t,r))
end=max(np.where(~sil)[0])*.02+.05;s=.0;out=[]
for i,l in enumerate(L):
    e=cut[i][1][0] if i<len(cut) else end
    out.append(dict(s=round(s,3),e=round(e,3),text=l['text']))
    print(f"{s:6.2f}-{e:6.2f} cps {len(l['text'])/max(e-s,.01):5.1f} dtw {cut[i][0] if i<len(cut) else 0:6.2f} | {l['text']}")
    if i<len(cut): s=cut[i][1][1]
json.dump(out,open('lines.json','w'),ensure_ascii=False,indent=0)
