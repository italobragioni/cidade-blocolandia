import json,sys,re
src=open('/home/claude/esse/mix.py').read()
sys.argv=['mix.py','c']
a=src.index("# musica: violaozinho");b=src.index("n0,r=sf.read")
head,mus,tail=src[:a],src[a:b],src[b:]
head=head.replace("import json,sys","import json,sys",1).replace("add(fx,T[22]+.25","add(fx,T[22]+.25",1)
g={}
exec(head,g)
globals().update({k:v for k,v in g.items() if not k.startswith('__')})
i0=mus.index("play(.05");exec(mus[:i0])
D=S['D'];EV=S['E']
def drop():return sweep(700,1500,.07,2.5)
def lib(n):
    nz=lambda d:rng.normal(size=int(d*sr))
    if n=='pop':return pop()
    if n=='bell':return bell(1568)
    if n=='tick':return tick(1700)
    if n=='thud':return thud()
    if n=='boing':return boing()
    if n=='whoosh':return whoosh(.38)
    if n=='clang':return clang()
    if n=='drop':return drop()*1.2
    if n=='splash':return bp(nz(.5),700,6000)*np.exp(-tt(.5)*9)
    if n=='rain':d=4.2;return lp(bp(nz(d),900,7000),6000)*np.minimum(1,np.minimum(tt(d)/.3,(d-tt(d))/1.))*.35
    if n=='thunder':d=1.8;return lp(nz(d),170)*np.exp(-tt(d)*2)*5
    if n=='cluck':
        o=np.zeros(int(.75*sr))
        for q,f in[(0,720),(.14,700),(.28,760),(.43,1050)]:
            t=tt(.11 if q<.4 else .26);ff=f*(1+.25*np.sin(np.pi*t/t[-1]));p=np.cumsum(ff)/sr;x=bp((p%1)*2-1,500,3200)*np.sin(np.pi*t/t[-1]);add(o,q,x,1.)
        return o
    if n=='squeak':t=tt(.22);return np.sin(2*np.pi*np.cumsum(1500+700*np.sin(np.pi*t/.22))/sr)*np.sin(np.pi*t/.22)*.5
    if n=='creak':
        t=tt(.5);p=np.cumsum(38+34*t/.5+8*np.sin(40*t))/sr;x=np.where((p%1)<.12,1.,0.)-.1;return bp(x,350,2600)*np.sin(np.pi*t/.5)*3
    if n=='snore':t=tt(1.1);p=np.cumsum(55+0*t)/sr;return lp((p%1)*2-1,420)*np.sin(np.pi*t/1.1)**2*(.7+.3*np.sin(2*np.pi*26*t))
    if n=='heart':o=np.zeros(int(.5*sr));add(o,0,thud(.22),1.);add(o,.19,thud(.22),.7);return o
    if n=='knock':return bp(nz(.09),300,2500)*np.exp(-tt(.09)*60)*2+sweep(260,150,.09,3)
    if n=='crowd':
        d=2.6;x=sum(bp(nz(d),f*.8,f*1.25)*(1+.5*np.sin(2*np.pi*rng.uniform(1.5,4)*tt(d)+i)) for i,f in enumerate([350,500,720,1000,1400]));return x*np.minimum(1,np.minimum(tt(d)/.25,(d-tt(d))/.9))*.4
    if n=='beans':return beans(1.)
    if n=='engine':return engine(1.8,58,72)
    if n=='roll':d=2.8;return lp(nz(d),320)*np.minimum(1,np.minimum(tt(d)/.2,(d-tt(d))/.4))*(1+.4*np.sin(2*np.pi*11*tt(d)))
    if n=='screech':t=tt(.85);return bp(nz(.85),1700,3300)*np.sin(np.pi*t/.85)*.9
    if n=='tada':
        o=np.zeros(int(1.3*sr))
        for q,ms in[(0,[60,64,67]),(.14,[60,64,67]),(.28,[65,69,72,77])]:
            for m in ms:
                t=tt(.8 if q>.2 else .12);f=440*2**((m-69)/12);add(o,q,lp(sum(np.sin(2*np.pi*f*k*t)/k for k in range(1,7)),3200)*np.exp(-t*3.2),.22)
        return o
    if n=='trom':
        o=np.zeros(int(1.2*sr))
        for q,m,d in[(0,58,.2),(.22,57,.2),(.44,56,.65)]:
            t=tt(d);f=440*2**((m-69)/12)*(1+.012*np.sin(2*np.pi*6*t));p=np.cumsum(f)/sr;add(o,q,lp((p%1)*2-1,1100)*np.minimum(1,(d-t)/.06),.7)
        return o
    if n=='choir':
        d=2.2;t=tt(d);return sum(np.sin(2*np.pi*440*2**((m-69)/12)*t+.6*np.sin(2*np.pi*5*t+i))*(.5+.2*np.sin(3*t+i)) for i,m in enumerate([60,64,67,72,76]))*np.sin(np.pi*t/d)*.3
    if n=='kick':return thud(.2)+bp(nz(.05),500,5000)[:0].sum()+np.pad(bp(nz(.05),500,5000)*np.exp(-tt(.05)*70),(0,int(.2*sr)-int(.05*sr)))
    if n=='clap':return bp(nz(.13),700,4500)*np.exp(-tt(.13)*38)*1.8
    if n=='whistle':t=tt(.5);return np.sin(2*np.pi*(2700+70*np.sin(2*np.pi*28*t))*t)*np.minimum(1,(.5-t)/.05)*.4
    if n=='whistle2':return whistle([79,0,83,81,79,76],.15)*.35
    if n=='fire':d=1.;return lp(nz(d),900)*np.sin(np.pi*tt(d)/d)*.8
    if n=='ring':
        o=np.zeros(int(1.*sr))
        for k in range(14):add(o,k*.06,bell(2093)[:int(.2*sr)],.4)
        return o
    if n=='ring12':
        o=np.zeros(int(2.6*sr))
        for k in range(2):add(o,k*1.,bell(262)*1.2+0,1.)
        return o
    if n=='slide':d=.45;return bp(nz(d),200,1500)*np.sin(np.pi*tt(d)/d)*.9
    if n=='fall':return sweep(1300,260,.75,.6)*.5
    if n=='cricket':return np.concatenate([np.sin(2*np.pi*4300*tt(.03))*np.hanning(int(.03*sr)),np.zeros(int(.025*sr))]*4)*.4
    if n=='neigh':t=tt(.9);p=np.cumsum((900-350*t/.9)*(1+.12*np.sin(2*np.pi*11*t)))/sr;return bp((p%1)*2-1,500,3500)*np.sin(np.pi*np.minimum(1,t/.9))*.6
    if n=='wind':d=2.6;t=tt(d);return bp(nz(d),250,900)*np.sin(np.pi*t/d)*(1+.4*np.sin(5*t))*.7
    raise Exception(n)
CC={}
for i,e in enumerate(EV):
    if i<24:continue
    add(fx,T[i]-.12,whoosh(.26),.10)
    for n,t,gn in e['fx']:
        if n not in CC:x=lib(n);CC[n]=x/np.percentile(np.abs(x)+1e-9,99.5)
        add(fx,T[i]+t,CC[n],gn*{'crowd':.35,'rain':.3,'tada':.45,'choir':.4,'snore':.45,'roll':.5,'engine':.4,'cluck':.5,'screech':.3,'squeak':.3,'heart':.8,'ring':.3,'trom':.45,'boing':.35,'whistle':.25,'neigh':.4,'wind':.5,'fall':.3,'creak':.6,'whoosh':.5,'cricket':.25,'fire':.4,'thunder':.8}.get(n,.5))
# mais climas: calmo, festa (baiao), alegre com variacoes
VAR=[([[60,64,67,72],[57,60,64,69],[53,57,60,65],[55,59,62,67]],[36,33,29,31],mel),
 ([[62,65,69,74],[55,59,62,67],[60,64,67,72],[57,61,64,69]],[38,31,36,33],[74,77,0,81,77,0,74,0,71,0,74,79,0,74,71,0,72,76,0,79,76,0,72,0,73,0,76,81,0,76,73,0]),
 ([[65,69,72,77],[60,64,67,72],[62,65,69,74],[58,62,65,70]],[29,36,38,34],[81,0,77,0,72,0,77,81,79,0,76,0,72,0,76,79,77,0,74,0,69,0,74,77,74,0,70,0,74,77,82,0])]
_play=play;nv=0
def play2(t0,t1,mode):
    global ch,ba,mel,nv
    if t1-t0<.2:return
    if mode=='alegre':
        ch,ba,mel=VAR[nv%3];nv+=1;_play(t0,t1,mode)
    elif mode=='calmo':
        n=0;B=60/84
        while t0+n*B/2<t1:
            bar=(n//8)%4;c4=[[57,60,64,69],[53,57,60,65],[60,64,67,72],[55,59,62,67]][bar];t=t0+n*B/2;add(mu,t,nt([c4[0]-12,c4[1],c4[2],c4[3],c4[2],c4[1],c4[2],c4[3]][n%8],1.3,.5),.34);n+=1
    elif mode=='festa':
        n=0;B=60/112
        zab=thud(.22);M=[72,72,74,76,0,74,72,69,67,0,69,72,0,69,67,64]
        while t0+n*B/4<t1:
            t=t0+n*B/4;e=n%16
            if e%8 in(0,3):add(mu,t,zab,.55)
            if e%8==6:add(mu,t,bp(rng.normal(size=int(.06*sr)),900,5000)*np.exp(-tt(.06)*60),.35)
            add(mu,t,np.sin(2*np.pi*5200*tt(.05))*np.exp(-tt(.05)*(30 if e%4==2 else 90)),.07)
            if e%2==0:
                m=M[(n//2)%16]
                if m:
                    tq=tt(B/2*.95);f=440*2**((m-69)/12);add(mu,t,lp(sum(((np.cumsum(np.full(len(tq),f*q))/sr)%1)*2-1 for q in(1,1.006)),2600)*np.minimum(1,np.minimum(tq/.01,(tq[-1]-tq)/.03)),.09)
            if e%4==0:
                for j,m in enumerate([[60,64,67],[60,64,67],[65,69,72],[67,71,74]][(n//16)%4]):add(mu,t+j*.008,nt(m,.3,.8),.12)
            n+=1
    elif mode!='0':_play(t0,t1,mode)
play=play2
E1=T[24]
play(.05,T[13],'alegre');play(T[13],T[16],'noite');play(T[16],qb-.05,'alegre');play(T[18],nd-.1,'tensao');play(T[19],T[20],'noite');play(T[20],T[21],'epico');play(T[22],es-.1,'noite')
seg=[];cur=None
for i in range(24,len(EV)):
    m=EV[i].get('mus') or cur
    if m!=cur:seg.append([T[i],None,m]);cur=m
for a,b in zip(seg,seg[1:]):a[1]=b[0]
seg[-1][1]=D-1.2
for a,b,m in seg:play(a+.02,b-.12,m)
MG=.7
tail=tail.replace("sf.write(OUT,np.stack([x,x],1),sr)","sf.write(OUT,np.stack([x,x],1),sr);mf=mu*duck*MG+fx*.42*(1-.3*np.minimum(1,act*2));mf/=max(1,np.abs(mf).max()/.95);sf.write('c/trilha.wav',np.stack([mf,mf],1),sr);sf.write('c/voz.wav',vo,sr)")
exec(tail)
