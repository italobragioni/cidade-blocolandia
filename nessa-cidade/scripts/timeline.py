# tempos.json (align.py) -> timeline.json (render)
# Uso: timeline.py tempos.json timeline.json DURACAO "splits"
#   splits: "0:dorme,1:latindo,3:e" = novo plano começando nessa palavra da frase (pode repetir a mesma frase várias vezes)
#   Cada frase abre um plano; cada split abre mais um. Os planos são numerados em ordem (0,1,2...) = índices do SHOTS.
# Legendas: palavra por palavra (palavras de 1–2 letras grudam na seguinte), como nos vídeos de referência.
import json,sys,re
d=json.load(open(sys.argv[1])); out=sys.argv[2]; T=float(sys.argv[3]); splits=sys.argv[4] if len(sys.argv)>4 else ''
sp={}
for x in [x for x in splits.split(',') if x]:
    a,b=x.split(':'); sp.setdefault(int(a),[]).append(b.lower())
norm=lambda w: re.sub(r'[^\wà-ÿ]','',w.lower())
starts=[]
for i,l in enumerate(d['lines']):
    starts.append(0.0 if i==0 else l['s']-0.08)
    k=1
    for want in sp.get(i,[]):
        while k<len(l['words']) and norm(l['words'][k]['w'])!=norm(want): k+=1
        if k>=len(l['words']): sys.exit(f'split "{want}" não encontrado na frase {i}: {l["line"]}')
        starts.append(l['words'][k]['s']-0.06); k+=1
shots=[{'i':k,'s':round(s,3),'e':round(starts[k+1] if k+1<len(starts) else T,3)} for k,s in enumerate(starts)]
chunks=[]
for l in d['lines']:
    grp=[]
    for j,w in enumerate(l['words']):
        grp.append(w)
        if len(norm(w['w']))<=2 and j<len(l['words'])-1 and not re.search(r'[.,!?…]$',w['w']): continue
        t=re.sub(r'[.,!?…]+','',' '.join(x['w'] for x in grp).lower()).strip()
        if t: chunks.append({'s':grp[0]['s'],'e':grp[-1]['e'],'t':t})
        grp=[]
json.dump({'T':T,'shots':shots,'chunks':chunks},open(out,'w'),ensure_ascii=False,indent=0)
for s in shots: print('plano',s['i'],f"{s['s']:.2f}-{s['e']:.2f}",f"({s['e']-s['s']:.1f}s)")
print(' '.join(c['t'] for c in chunks))
