# tempos.json (align.py) -> timeline.json (render). Uso: timeline.py tempos.json timeline.json DUR "splits"
# splits: "3:e" = divide a linha 3 num novo shot na palavra "e" (primeira ocorrência após o início)
import json,sys,re
d=json.load(open(sys.argv[1])); out=sys.argv[2]; T=float(sys.argv[3]); splits=sys.argv[4] if len(sys.argv)>4 else ''
sp={int(a):b for a,b in (x.split(':') for x in splits.split(',') if x)}
starts=[]
for i,l in enumerate(d['lines']):
    starts.append(0.0 if i==0 else l['s']-0.12)
    if i in sp:
        w=[x for x in l['words'][1:] if x['w'].lower().strip('.,!?')==sp[i]][0]; starts.append(w['s']-0.1)
shots=[{'i':k,'s':round(s,3),'e':round(starts[k+1] if k+1<len(starts) else T,3)} for k,s in enumerate(starts)]
chunks=[]
import math
for l in d['lines']:
    ws=l['words']; phrases=[[]]
    for j,w in enumerate(ws):
        phrases[-1].append(w)
        if re.search(r'[.,!?…]$',w['w']) and j<len(ws)-1: phrases.append([])
    for ph in phrases:
        n=len(ph); g=math.ceil(n/3); sizes=[n//g+(1 if k<n%g else 0) for k in range(g)]; k0=0
        for sz in sizes:
            grp=ph[k0:k0+sz]; k0+=sz
            t=re.sub(r'[.,!?…]+','',' '.join(x['w'] for x in grp).lower()).strip()
            if t: chunks.append({'s':grp[0]['s'],'e':grp[-1]['e'],'t':t})
json.dump({'T':T,'shots':shots,'chunks':chunks},open(out,'w'),ensure_ascii=False,indent=0)
for s in shots: print('shot',s)
for c in chunks: print(f"{c['s']:6.2f} {c['t']}")
