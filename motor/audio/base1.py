import json,sys,numpy as np,soundfile as sf
from scipy.signal import lfilter,butter,sosfilt
V=sys.argv[1];MG=float(sys.argv[2]) if len(sys.argv)>2 else .85;OUT=sys.argv[3] if len(sys.argv)>3 else f'{V}/mix.wav';sr=48000;L=json.load(open(f'{V}/lines.json'));S=json.load(open(f'{V}/shots.json'));T=S['T'];D=S['D']
N=int(D*sr);rng=np.random.default_rng(3);fx=np.zeros(N+sr*4);mu=np.zeros(N+sr*4)
def add(b,t,x,g=1.):
    i=int(max(t,0)*sr)
    if i<len(b):x=x[:len(b)-i];b[i:i+len(x)]+=x*g
tt=lambda d:np.arange(int(d*sr))/sr
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=sr,output='sos'),x);lp=lambda x,a:sosfilt(butter(2,a,fs=sr,output='sos'),x)
def pluck(f,d=1.,br=.5,dec=.996):
    p=int(sr/f);x=np.zeros(int(d*sr));x[:p]=lp(rng.uniform(-1,1,p),2500+br*5000);a=np.zeros(p+2);a[0]=1;a[p]=-dec*.5;a[p+1]=-dec*.5;y=lfilter([1],a,x);return y/np.abs(y).max()*np.minimum(1,(len(y)-np.arange(len(y)))/(sr*.03))
def sweep(f0,f1,d,c=3):
    t=tt(d);f=f0+(f1-f0)*(t/d);return np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-c*t/d)
def whoosh(d=.35,lo=500,hi=3500):
    n=rng.normal(size=int(d*sr));t=np.linspace(0,1,len(n));return bp(n,lo,hi)*np.sin(np.pi*t)**2
def pop(f=520):return sweep(f,f*2.1,.09,3)
def clang():
    t=tt(.5);return sum(np.sin(2*np.pi*f*t)*np.exp(-t*k)*a for f,k,a in[(820,9,1),(1330,12,.8),(2170,16,.6),(3410,22,.45),(5150,30,.3)])*.35+bp(rng.normal(size=len(t)),2000,9000)*np.exp(-t*80)*.6
def thud(d=.4):t=tt(d);return np.sin(2*np.pi*(95*np.exp(-t*9)+42)*t)*np.exp(-t*9)+lp(rng.normal(size=len(t)),500)*np.exp(-t*30)*1.5
def tick(f=1900):t=tt(.05);return np.sin(2*np.pi*f*t)*np.exp(-t*90)
def bell(f=1568):t=tt(.9);return(np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*f*2.01*t))*np.exp(-t*5)*.6
def boing():t=tt(.6);return np.sin(2*np.pi*np.cumsum(230+90*np.sin(2*np.pi*13*t)*np.exp(-t*4)+180*t)/sr)*np.exp(-t*5)
def beans(d):
    x=np.zeros(int((d+.1)*sr))
    for _ in range(int(d*85)):
        t=tt(.018);c=np.sin(2*np.pi*rng.uniform(1300,3600)*t)*np.exp(-t*260);add(x,rng.uniform(0,d),c,rng.uniform(.15,.6))
    return x
def whistle(ns,d=.17):
    o=[];
    for m in ns:t=tt(d);f=440*2**((m-69)/12);o.append(np.sin(2*np.pi*f*t+.5*np.sin(2*np.pi*6*t))*np.sin(np.pi*np.minimum(t/d,1))**.5 if m else t*0)
    return np.concatenate(o)
def engine(d,f0,f1):
    t=tt(d);f=np.linspace(f0,f1,len(t));p=np.cumsum(f)/sr;return lp(((p%1)*2-1)+.5*rng.normal(size=len(t)),700)*np.minimum(1,np.minimum(t/.1,(d-t)/.25))
word=lambda i,fr:L[i]['s']+(L[i]['e']-L[i]['s'])*fr
E=lambda i:T[i+1] if i+1<len(T) else D
for i in range(1,len(T)):add(fx,T[i]-.12,whoosh(.28),.22 if i not in(12,13,14) else .08)
for i in range(5):add(fx,.25+i*.33,tick(900+i*60),.18)
add(fx,T[1]+.75,bell(2093),.3);add(fx,T[2]+.15,pop(),.35)
h=2*np.pi/22
t=T[3]+.62
while t<T[5]-.25:add(fx,t,clang(),.30 if t<T[4] else .2);t+=h if t<T[4] else 2*np.pi/24
add(fx,T[4],thud(),.5);add(fx,T[4]+.05,boing(),.28)
add(fx,T[5]+.1,beans(1.8),.35);add(fx,L[4]['s']+(L[4]['e']-L[4]['s'])*.85,tick(1200),.5)
for i in range(6):add(fx,T[6]+.2+i*.32,tick(1500 if i%2 else 1900),.22)
for i in range(12):add(fx,T[7]+(L[6]['e']-T[7])*.72*(i+1)/12,pop(480+i*28),.16)
add(fx,T[8],beans(T[9]-T[8]),.4)
for i in range(int((T[9]-T[8])/.11)):add(fx,T[8]+i*.11,whoosh(.1,1200,6000),.16)
add(fx,T[9]+.05,whistle([72,76]*5,.09),.10);add(fx,T[9]+1.2,sweep(900,180,.35,1),.22);add(fx,T[9]+1.5,thud(),.4)
add(fx,T[10]+.05,pop(),.35);add(fx,word(9,.72),pop(600),.35)
for i in range(4):add(fx,T[11]+.1+i*.45,thud(.2),.3)
add(fx,T[12]+.25,bp(rng.normal(size=int(.9*sr)),1500,7000)*np.linspace(1,0,int(.9*sr)),.16);add(fx,T[12]+.45,bell(1047),.25)
for i in range(int((T[15]-T[13])/.5)):
    c=np.concatenate([np.sin(2*np.pi*4300*tt(.03))*np.hanning(int(.03*sr)),np.zeros(int(.025*sr))]*3);add(fx,T[13]+i*.5,c,.05)
for i in range(4):add(fx,T[14]+.2+i*.36,tick(420),.25)
pd=word(14,.52);add(fx,pd-.05,sweep(700,250,.28,.6),.16);add(fx,pd+.27,thud(),.9);add(fx,pd+.5,bell(1319),.3)
add(fx,T[16]+.35,whistle([79,81,83,86,0,83,86,88],.2),.13)
qb=word(16,.6);add(fx,T[17],engine(max(.3,qb-T[17]+.1),75,50),.35);add(fx,qb,thud(),1.);add(fx,qb,bp(rng.normal(size=int(.35*sr)),300,3000)*np.exp(-tt(.35)*12),.6);add(fx,qb+.15,bp(rng.normal(size=int(1.*sr)),2500,8000)*np.linspace(1,0,sr)**2,.12)
nd=word(17,.78);add(fx,T[18],lp(rng.normal(size=int(sr*(nd-T[18]))),260),.5);add(fx,nd,sweep(330,160,.5,1.5),.35)
add(fx,T[19]+.75,bell(1760),.4)
add(fx,T[20],engine(E(20)-T[20]+.2,60,190),.42);add(fx,T[20],whoosh(1.1,300,5000),.6)
for i in range(3):add(fx,T[20]+.3+i*.12,thud(.25),.5)
for i in range(3):add(fx,T[21]+.05+i*.09,pop(300+i*90),.4)
add(fx,T[22]+.25,tick(2300),.3);es=word(22,.28);add(fx,es,whoosh(.25,800,6000),.5);add(fx,es+.35,whistle([84,83,81,79,81],.16),.13)
# musica: violaozinho + baixo + ganza
bpm=118;b=60/bpm;cache={}
def nt(m,d,br=.5):
    k=(m,d,br)
    if k not in cache:cache[k]=pluck(440*2**((m-69)/12),d,br)
    return cache[k]
ch=[[60,64,67,72],[57,60,64,69],[53,57,60,65],[55,59,62,67]];ba=[36,33,29,31];mel=[76,0,79,76,74,0,72,0,72,0,76,72,69,0,67,0,69,0,72,69,65,0,69,0,71,0,74,71,67,0,71,74]
def play(t0,t1,mode):
    n=0
    while t0+n*b/2<t1:
        t=t0+n*b/2;bar=(n//8)%4;e=n%8
        if mode=='alegre':
            if e in(0,4):add(mu,t,nt(ba[bar]+12,.7,.1),.5)
            if e in(2,6,3,7):
                for j,m in enumerate(ch[bar]):add(mu,t+j*.012,nt(m,.45,.8),.17 if e in(2,6) else .1)
            m=mel[n%32]
            if m:add(mu,t,nt(m,.5,1.),.24)
            s=bp(rng.normal(size=int(.05*sr)),5000,12000)*np.exp(-tt(.05)*70);add(mu,t,s,.10 if e%2 else .05)
        elif mode=='noite':
            m=[45,0,48,0,51,0,48,0,44,0,47,0,50,0,47,0][n%16]
            if m:add(mu,t,nt(m+12,.35,.3),.42)
            if n%16 in(6,14):add(mu,t,nt(75 if n%16==6 else 74,.6,.7),.16)
        elif mode=='tensao':
            add(mu,t,nt(41 if e%2==0 else 48,.3,.4),.42)
        elif mode=='epico':
            for j,m in enumerate([48,55,60,64,67]):add(mu,t+j*.004,nt(m+(5 if (n//4)%2 else 0),.4,1.),.2)
            if e%2==0:add(mu,t,thud(.25),.35)
        n+=1
play(.05,T[13],'alegre');play(T[13],T[16],'noite');play(T[16],qb-.05,'alegre');play(T[18],nd-.1,'tensao');play(T[19],T[20],'noite');play(T[20],T[21],'epico')
play(T[22]+.0,es-.1,'noite');play(es+.9,D-.5,'alegre')
add(mu,D-.5,nt(60,1.,.6),.4);add(mu,D-.5,nt(72,1.,.6),.4)
n0,r=sf.read(f'{V}/{"narr" if V=="b" else "narr"}.wav');n0=np.interp(np.arange(int(len(n0)/r*sr))/sr,np.arange(len(n0))/r,n0)
sos=butter(2,75,'high',fs=sr,output='sos');n0=sosfilt(sos,n0);env=np.convolve(np.abs(n0),np.ones(int(.02*sr))/int(.02*sr),'same');n0/=np.percentile(env[env>.01],75);n0*=.17;n0=np.tanh(n0*1.15)/1.15
vo=np.zeros(N);vo[:min(N,len(n0))]=n0[:N];k=int(.12*sr);act=np.convolve((np.abs(vo)>.02).astype(float),np.ones(k)/k,'same');duck=1-.45*np.minimum(1,act*2.5)
mu=mu[:N];fx=fx[:N];mu/=np.sqrt((mu**2).mean())/.045;x=vo+mu*duck*MG+fx*.42*(1-.3*np.minimum(1,act*2))
f=int(.35*sr);x[-f:]*=np.linspace(1,0,f);x/=max(1,np.abs(x).max()/.95);sf.write(OUT,np.stack([x,x],1),sr);print(V,D,'voz rms',20*np.log10(np.sqrt((vo[act>.3]**2).mean())),'musica',20*np.log10(np.sqrt(((mu*duck*MG)[act>.3]**2).mean())),'fx pico',np.abs(fx*.42).max())
