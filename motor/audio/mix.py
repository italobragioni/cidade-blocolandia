# python3 mix.py EP  -> out/EP/mix.wav (efeitos/musica do episodio em audio/EP.py)
import json,sys,os
HERE=os.path.dirname(os.path.abspath(__file__))
src=open(HERE+'/base1.py').read();m2=open(HERE+'/base2.py').read()
EP=sys.argv[1];O=HERE+'/../out/'+EP;_s=json.load(open(O+'/shots.json'));T=_s['T'];D=_s['D'];sys.argv=['x',O]
a=src.index("word=lambda i,fr");b=src.index("# musica: violaozinho");c=src.index("play(.05,T[13]");d=src.index("n0,r=sf.read")
exec(src[:a]);exec(src[b:c])
i=m2.index("def drop()");j=m2.index("CC={}");exec(m2[i:j]);i=m2.index("# mais climas");j=m2.index("E1=T[24]");exec(m2[i:j])
CC={}
def ev(t,n,g):
    if n not in CC:x=lib(n);CC[n]=x/np.percentile(np.abs(x)+1e-9,99.5)
    add(fx,t,CC[n],g)
def passos(t0,t1,r,g=.3):
    t=t0
    while t<t1:add(fx,t,thud(.12),g);t+=1/r
def zum(t,d=.6,g=.5):add(fx,t,whoosh(d,250,4500),g)
for t in T[1:]:add(fx,t-.13,whoosh(.26),.14)
exec(open(f'{HERE}/{EP}.py').read())
MG=.7
tail=src[d:].replace("sf.write(OUT","mf=mu*duck*MG+fx*.42*(1-.3*np.minimum(1,act*2));mf/=max(1,np.abs(mf).max()/.95);sf.write(O+'/trilha.wav',np.stack([mf,mf],1),sr);sf.write(OUT").replace("f=int(.35*sr)","f=int(.06*sr)")
exec(tail)
