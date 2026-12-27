"""Recorta a folha de personagens (células de 132x140) e gera public/img/gente.webp.
Uso: python3 tools/recortar_sprites.py <folha.png> <pasta_saida>"""
import sys, os, json, hashlib, colorsys
from PIL import Image
import numpy as np
ORIG, SAIDA = sys.argv[1], sys.argv[2]; os.makedirs(SAIDA, exist_ok=True)
im = np.array(Image.open(ORIG).convert('RGB')); bg = np.array([90, 170, 90])
def quadro(n, r, c):
    x0, y0 = (n % 8) * 132, (n // 8) * 140
    f = im[y0+10+32*r:y0+42+32*r, x0+4+32*c:x0+28+32*c].astype(int); a = np.abs(f - bg).sum(2) > 12
    o = np.zeros((32, 24, 4), np.uint8); o[..., :3] = f; o[..., 3] = a * 255; o[~a] = 0
    return o
NOM=dict(vovo=3,tristan=31,yugi=20,joey=6,lia=40,kenji=29,bruto=49,coveiro=38,npc_c=22,npc_a=30,npc_b=51,kaiba=11,ladrao=28,guarda=24,rex=7,weevil=8,mensageiro=25,dona=39)
MOD=[2,23,35,36,37,42]
ids=list(NOM.values())+MOD+[59]
Q=[(0,0),(0,1),(1,0),(1,1),(1,2),(3,0),(3,1)]
A=np.zeros((len(ids)//4*32+(32 if len(ids)%4 else 0),4*7*24,4),np.uint8)
for i,n in enumerate(ids):
    for k,(r,c) in enumerate(Q):
        X=(i%4)*168+k*24;Y=(i//4)*32; A[Y:Y+32,X:X+24]=quadro(n,r,c)
op=A[...,3]>0
q=Image.fromarray(A[op][:,:3].reshape(-1,1,3)).quantize(110,method=0,kmeans=4,dither=0).convert('RGB')
A[op,:3]=np.array(q).reshape(-1,3); e=(A[...,:3].max(2)<34)&op; A[e,:3]=(16,14,24)
Image.fromarray(A).save(SAIDA+'/gente.webp',lossless=True,quality=100,method=6)
b=open(SAIDA+'/gente.webp','rb').read(); print(A.shape,len(b),len(b)*4//3,hashlib.sha1(b).hexdigest())
# grupos de cor dos modelos: cabelo / roupa / calca / pele, pela altura em que a cor aparece
hx=lambda c:'%02x%02x%02x'%tuple(int(v) for v in c)
info={}
for n in MOD:
    i=ids.index(n); Y=(i//4)*32; T=A[Y:Y+32,(i%4)*168:(i%4)*168+168]
    cont={}
    for y in range(32):
        for x in range(168):
            if T[y,x,3]: cont.setdefault(tuple(T[y,x,:3]),[]).append(y)
    g={'cabelo':[],'roupa':[],'calca':[],'pele':[]}
    for c,ys in cont.items():
        if len(ys)<6 or max(c)<34: continue
        r,gg,b2=[int(v)/255 for v in c]; h,s,v=colorsys.rgb_to_hsv(r,gg,b2); m=np.median(ys); ys=np.array(ys)
        pele= v>.7 and .12<s<.55 and .03<h<.12
        z=(ys<15).mean(), ((ys>=15)&(ys<25)).mean(), (ys>=25).mean()
        k='pele' if pele else ['cabelo','roupa','calca'][int(np.argmax(np.array(z)/np.array([1,.8,.45])))]
        g[k].append((hx(c),len(ys)))
    info[n]=g; print(n,{k:v for k,v in g.items()})
json.dump({'nomes':{k:ids.index(v) for k,v in NOM.items()},'modelos':[ids.index(m) for m in MOD],'gato':ids.index(59)},open(SAIDA+'/gente.json','w'))
G={}
for k,n in enumerate(MOD):
    g=info[n]; G[k]={p:[c for c,_ in g[p] if not (p=='cabelo' and c in('f5f6f7','e6c518','a282ef','d5deee','eaa763' if n==2 else '-','644142')) and not(p=='pele' and False)] for p in g}
G[4]['cabelo']=['5f3910','94623d']; G[4]['pele']=['c8a874','f6deb4','fece81']
d=json.load(open(SAIDA+'/gente.json')); d['cores']=[G[k] for k in range(len(MOD))]; json.dump(d,open(SAIDA+'/gente.json','w'),separators=(',',':'))
print(json.dumps(d)[:3000])
