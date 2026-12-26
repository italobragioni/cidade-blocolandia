# python3 guia.py out/EP : voz-guia por codigo (Kokoro) SO para sincronizar; nao vai para o video
import sys,os,json,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
T=os.environ.get('KOKORO','/tmp/kokoro');k=Kokoro(T+'/kokoro.onnx',T+'/voices.bin');os.chdir(sys.argv[1])
L=[l.strip() for l in open('roteiro.txt') if l.strip()];out=[np.zeros(2400)];t=.1;res=[]
for l in L:
    a,sr=k.create(l,voice='pm_alex',speed=1.12,lang='pt-br');e=np.where(np.abs(a)>.01)[0];a=a[max(0,e[0]-300):e[-1]+900];d=len(a)/sr
    res.append(dict(s=round(t,3),e=round(t+d,3),text=l));out+=[a,np.zeros(int(.2*sr))];t+=d+.2
sf.write('guia.wav',np.concatenate(out),sr,subtype='PCM_16');json.dump(res,open('guia.json','w'),ensure_ascii=False,indent=0);print('guia',round(t,1),'s')
