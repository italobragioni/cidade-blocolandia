import numpy as np, json, wave, sys
sr=44100; tl=json.load(open('timeline.json')); T=tl['T']+0.3
d=json.load(open('tempos.json'))['lines']
n=int(T*sr); out=np.zeros(n)
def add(sig,t,gain=1.0):
    i=int(t*sr); j=min(n,i+len(sig))
    if i<n: out[i:j]+=sig[:j-i]*gain
def mbox(f,dur=2.2):
    t=np.arange(int(dur*sr))/sr
    s=np.sin(2*np.pi*f*t)+0.35*np.sin(2*np.pi*f*3.01*t)*np.exp(-t*6)+0.2*np.sin(2*np.pi*f*5.4*t)*np.exp(-t*9)
    env=np.exp(-t*2.6)*(1-np.exp(-t*400))
    return s*env
def bell(f=220,dur=6):
    t=np.arange(int(dur*sr))/sr
    parts=[(1,1),(2.0,0.6),(2.76,0.45),(5.4,0.25),(0.5,0.5)]
    s=sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*(0.6+r*0.3)) for r,a in parts)
    return s*(1-np.exp(-t*300))
def knock():
    t=np.arange(int(0.25*sr))/sr
    return (np.random.randn(len(t))*0.5+np.sin(2*np.pi*180*t))*np.exp(-t*35)
midi=lambda m:440*2**((m-69)/12)
# lullaby in A minor (music box), 4/4 at 72 bpm, 8-bar loop
mel=[76,74,72,74,76,76,76,None, 74,74,74,None, 76,79,79,None, 76,74,72,74,76,76,76,76, 74,74,76,74,72,None,None,None]
mel=[76,None,72,None,74,76,71,None,72,None,69,None,71,72,74,None,76,None,77,76,74,None,72,71,69,None,None,None,None,None,None,None]
beat=60/72/2
import os
end_music=[l for l in d if l['line'].startswith(os.environ.get('ENDM','Boa noite'))][0]['s']-0.15 if os.environ.get('ENDM','Boa noite')!='none' else T
import os
creepy=[l for l in d if l['line'].startswith(os.environ.get('CREEPY','Naquela noite'))][0]['s']
t=0.4; k=0
while t<end_music-0.5:
    m=mel[k%len(mel)]
    if m:
        f=midi(m)
        if t>creepy: f*=2**(-0.35/12)*(1+0.004*np.sin(t))  # detuned, unsettling
        add(mbox(f),t,0.16 if t<creepy else 0.13)
        if k%8==0: add(mbox(midi(m-24),3.0),t,0.10)
    t+=beat; k+=1
# pad drone
tt=np.arange(n)/sr
pad=(np.sin(2*np.pi*55*tt)+0.6*np.sin(2*np.pi*82.4*tt+0.3*np.sin(tt*0.2))+0.4*np.sin(2*np.pi*110.3*tt))*(0.5+0.5*np.sin(tt*0.13))
padg=np.clip((tt-0.0)/3,0,1)*np.where(tt<creepy,0.035,0.06)*np.where(tt<end_music,1,np.exp(-(tt-end_music)*8))
out+=pad*padg
# low heartbeat-ish swell for the reveal
rev=[l for l in d if l['line'].startswith(os.environ.get('REV','Era uma coisa'))][0]['s']
add(bell(55,4),rev-0.1,0.25)
# bells
for key,g in ([('Ele toca de hora',0.22),('O sino tocou',0.3)] if not os.environ.get('NOBELLS') else []):
    l=[x for x in d if x['line'].startswith(key)][0]; add(bell(196),l['s']+0.1,g)
    if key=='O sino tocou': add(bell(196),l['s']+1.3,g*0.8)
if not os.environ.get('NOBELLS'):
    l=[x for x in d if x['line'].startswith('Alguém bateu')][0]
    for dt in (0.95,1.25): add(knock(),l['s']+dt,0.35)
# KNOCK="início da frase:dt1,dt2,dt3|..." = batidas de porta nesses instantes (s) depois do início da frase
for item in [k for k in os.environ.get('KNOCK','').split('|') if k]:
    key,dts=item.rsplit(':',1); l=[x for x in d if x['line'].startswith(key)][0]
    for dt in dts.split(','): add(knock(),l['s']+float(dt),0.35)
for key in [k for k in os.environ.get('RUMBLE','').split('|') if k]:
    l=[x for x in d if x['line'].startswith(key)][0]; add(bell(41,5),l['s'],0.35)
out=out/np.max(np.abs(out))*0.6
w=wave.open('trilha.wav','w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((out*32767).astype(np.int16).tobytes()); w.close()
print('ok',T, end_music)
