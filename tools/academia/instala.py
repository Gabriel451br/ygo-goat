from corta import recorta
from PIL import Image
import numpy as np, json
O='/home/claude/ygo-goat/public/img/'; ns=['teo','nara','livia','otto','bento']; W,H=348,408
def limpa(n,q):
    z=np.asarray(q).astype(float).copy(); r,g,b=z[...,0],z[...,1],z[...,2]
    if n in('teo','nara','otto'): m=(g>r*1.12)&(g>b*1.12)&(g-np.minimum(r,b)>14)
    elif n=='bento': m=(r>g*1.3)&(b>g*1.25)&(b-g>25)
    else: m=(r>g*1.8)&(b>g*1.6)&(b-g>40)&(r>110)
    forte=(np.abs(z[...,:3]-z[...,:3].mean(-1,keepdims=True)).max(-1)>70)
    v=z[...,:3].min(-1); z[...,:3]=np.where(m[...,None],np.repeat(v[...,None],3,-1),z[...,:3]); z[...,3]=np.where(m&forte,0,z[...,3]); return Image.fromarray(z.astype('uint8'))
T=Image.new('RGBA',(W*4,H*len(ns))); F=Image.new('RGB',(1024,384)); A=json.load(open(O+'atlas.json')); k=0
fundo={'teo':(150,86,48),'nara':(92,78,170),'livia':(58,140,138),'otto':(84,74,150),'bento':(52,128,126)}; cab={'teo':(62,2,290),'nara':(76,8,250),'livia':(42,8,318),'otto':(70,4,250),'bento':(72,0,270)}
for j,n in enumerate(ns):
    cs=recorta(n); yb=min(b[3] for _,b in cs); y0=min(b[1] for _,b in cs)
    for i,(q,b) in enumerate(cs):
        q=limpa(n,q); s=q.crop((0,max(0,b[1]-2),398,min(b[3],b[1]+478))); e=min((H-4)/s.height,W/ s.width*1.0); 
        r=s.resize((round(s.width*e),round(s.height*e)),Image.LANCZOS); T.alpha_composite(r,(i*W+(W-r.width)//2,j*H+H-r.height))
        x,y,l=cab[n]; h=q.crop((x,max(0,b[1]-6),x+l,max(0,b[1]-6)+l)).resize((128,128),Image.LANCZOS); c=Image.new('RGBA',(128,128),fundo[n]+(255,)); c.alpha_composite(h); F.paste(c.convert('RGB'),((k%8)*128,(k//8)*128)); A['retratos'][f'{n}_{i}']=[(k%8)*64,(k//8)*64,5]; k+=1
T.save(O+'bustos2.webp',quality=90,method=6)
x,y,_=A['retratos']['nara_2']; a=np.asarray(F.crop((x*2,y*2,x*2+128,y*2+128))).astype(float); l=(a@[.3,.59,.11])[...,None]; e=Image.fromarray((l*np.array([.62,.5,1.])*.78+a*.12).clip(0,255).astype('uint8')); F.paste(e,((k%8)*128,(k//8)*128)); A['retratos']['eco_nara_0']=[(k%8)*64,(k//8)*64,5]
F.save(O+'retratos5.webp',quality=90,method=6); json.dump(A,open(O+'atlas.json','w'),separators=(',',':'))
v=Image.new('RGBA',T.size,(60,70,120,255)); v.alpha_composite(T); v=v.convert('RGB').resize((T.width//2,T.height//2)); z=Image.new('RGB',(v.width+1030,v.height)); z.paste(v,(0,0)); z.paste(F,(v.width+6,0)); z.save('/home/claude/w/novo/z.png')
