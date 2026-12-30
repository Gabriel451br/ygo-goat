# Monta os bustos (corpo + rosto + boca) e as tiras de andar a partir das folhas enviadas pelo Gabriel. Só recorta e encaixa; não redesenha nada.
from PIL import Image
import numpy as np, json
from scipy import ndimage as nd
R={ # corpo (recorte), encaixe do rosto e da boca, tamanhos, e expressões: normal, alegre, bravo, surpreso
 'alexis':dict(corpo=(54,94,226,349),u=(96,141,64,64),m=(112,189,32,32),e=[((284,14),(300,84)),((284,128),(444,84)),((522,242),(610,312)),((760,14),(848,84))]),
 'bastion':dict(corpo=(20,94,240,352),u=(96,128,64,48),m=(96,176,64,48),e=[((257,13),(257,67)),((257,127),(329,67)),((257,241),(329,295)),((733,127),(733,181))]),
 'chazz':dict(corpo=(5,5,261,277),u=(107,57,64,64),m=(107,121,64,36),x=((274,64),(171,61),32,32),e=[((316,18),(316,86)),((316,134),(460,202)),((536,18),(680,86)),((536,134),(680,202))]),
 'jaden':dict(corpo=(12,74,242,319),u=(88,135,80,36),m=(96,171,64,44),e=[((279,26),(287,68)),((279,124),(463,166)),((564,26),(748,68)),((564,124),(660,166))]),
 'syrus':dict(corpo=(5,5,261,261),u=(101,93,64,64),m=(101,157,64,32),e=[((276,26),(276,94)),((276,138),(420,206)),((496,26),(640,94)),((716,26),(860,94))]),
}
W,H=232,272; tot=Image.new('RGBA',(W*4,H*5))
for j,(k,d) in enumerate(R.items()):
    s=Image.open(k+'_r.png').convert('RGBA'); 
    for i,(u,m) in enumerate(d['e']):
        c=s.copy()
        def poe(o,q,w,h):
            p=s.crop((o[0],o[1],o[0]+w,o[1]+h)); c.alpha_composite(p,q)
        poe(u,d['u'][:2],*d['u'][2:]); poe(m,d['m'][:2],*d['m'][2:])
        if 'x' in d: poe(d['x'][0],d['x'][1],*d['x'][2:])
        b=c.crop(d['corpo']); 
        a=np.array(b)[...,3]; ys,xs=np.where(a>0); b=b.crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1))
        if b.width>W: b=b.crop(((b.width-W)//2,0,(b.width-W)//2+W,b.height))
        tot.alpha_composite(b,(i*W+(W-b.width)//2,j*H+max(0,H-b.height)))
tot.save('bustos.png'); f=Image.new('RGBA',tot.size,(60,70,120,255)); f.alpha_composite(tot); f.save('bustos_v.png')
# tiras de andar: linhas da folha → quadros em ordem
def quadros(k):
    im=Image.open(k+'_m.png').convert('RGBA'); a=np.array(im); m=(a[...,3]>0)&(np.abs(a.astype(int)-a[0,0]).sum(2)>0)
    a[~m]=0; l,n=nd.label(nd.binary_dilation(m,iterations=1)); bs=[(s[1].start,s[0].start,s[1].stop,s[0].stop) for s in nd.find_objects(l)]; bs=[b for b in bs if b[3]-b[1]>45]
    bs.sort(key=lambda b:(round(b[1]/84),b[0])); im=Image.fromarray(a); return [(b,im.crop(b)) for b in bs]
if __name__=='__main__':
    from PIL import ImageDraw
    for k in ['alexis','chazz','jaden','aluno']:
        q=quadros(k); w=14; S=Image.new('RGBA',(w*60,-(-len(q)//w)*86),(200,210,220,255)); D=ImageDraw.Draw(S)
        for i,(b,im) in enumerate(q): S.alpha_composite(im,((i%w)*60+4,(i//w)*86+10)); D.text(((i%w)*60+2,(i//w)*86),str(i),fill=(200,0,0,255))
        S.save(f'q_{k}.png'); print(k,len(q))
    # --- saída para o jogo ---
    O='/home/claude/ygo-goat/public/img/'; ordem=list(R)
    tot.save(O+'bustos.webp',quality=92,method=6)
    # rostos quadrados (128 px numa folha de 1024, lidos como 64 px em 512)
    F=Image.new('RGBA',(1024,384),(0,0,0,0)); at={}; cores={'alexis':(52,70,150),'bastion':(150,120,50),'chazz':(44,50,90),'jaden':(140,48,44),'syrus':(150,56,52)}
    corte={'alexis':(28,136),'bastion':(48,136),'chazz':(26,166),'jaden':(38,150),'syrus':(26,168)}
    n=0
    for j,k in enumerate(ordem):
        cel=tot.crop((0,j*H,W,j*H+H)); top=np.where(np.array(cel)[...,3].any(1))[0][0]
        for e in range(4):
            x0,l=corte[k]; y0=max(0,top-4)+(14 if k=='chazz' else 0); p=tot.crop((e*W+x0,j*H+y0,e*W+x0+l,j*H+y0+l)).resize((128,128),Image.LANCZOS)
            f=Image.new('RGBA',(128,128),cores[k]+(255,)); f.alpha_composite(p); F.paste(f,((n%8)*128,(n//8)*128)); at[f'{k}_{e}']=[(n%8)*64,(n//8)*64,4]; n+=1
    F.convert('RGB').save(O+'retratos4.webp',quality=92,method=6)
    A=json.load(open(O+'atlas.json')); A['retratos'].update(at); json.dump(A,open(O+'atlas.json','w'),separators=(',',':'))
    # andar: 4 direções (baixo, esquerda, cima, direita) x 7 quadros (6 passos + parado), célula 56x76 com os pés embaixo no centro
    cw,ch=56,76; pes=['jaden','alexis','chazz','aluno']; T=Image.new('RGBA',(cw*7,ch*4*len(pes)))
    padrao=[list(range(a,a+7)) for a in (0,7,14,21)]; al=[list(range(10,17)),[17,18,19,30,31,32,33],[34,35,36,37,38,39,48],list(range(49,56))]
    for q0,k in enumerate(pes):
        q=quadros(k); assert len(q)==56,(k,len(q))
        for d,ls in enumerate(al if k=='aluno' else padrao):
            for f,i in enumerate(ls):
                b,im=q[i]; T.alpha_composite(im,(f*cw+(cw-im.width)//2,(q0*4+d)*ch+ch-im.height))
    T.save(O+'visitantes.webp',lossless=True,method=6); T2=Image.new('RGBA',T.size,(200,210,220,255)); T2.alpha_composite(T); T2.save('vis.png'); F.save('ret4.png')
