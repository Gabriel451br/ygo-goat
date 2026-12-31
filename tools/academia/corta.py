# Folhas geradas (2x2, fundo liso) -> bustos recortados com transparência, sem franja da cor do fundo
from PIL import Image
import numpy as np, sys
from scipy import ndimage as nd
def recorta(n):
    im=Image.open(n+'.jpg').convert('RGB'); im=im.crop((102,0,898,992)); a=np.asarray(im).astype(float); bg=np.median(np.concatenate([a[3:480,2:6].reshape(-1,3),a[500:980,2:6].reshape(-1,3)]),0)
    d=np.sqrt(((a-bg)**2).sum(2)); 
    # croma: distância na cor sem o brilho, para não furar preto nem branco
    c=lambda v:v-v.mean(-1,keepdims=True); u=c(bg)/np.linalg.norm(c(bg)); p=(c(a)@u)/np.linalg.norm(c(bg)); r=np.linalg.norm(c(a)-(c(a)@u)[...,None]*u,axis=-1)
    fundo=(d<75)&(p>.62); l,k=nd.label(fundo); tam=nd.sum(fundo,l,range(1,k+1)); bom=np.isin(l,[i+1 for i,t in enumerate(tam) if t>25])
    al=1-np.clip((p-.18)/(.72-.18),0,1); perto=nd.binary_dilation(bom,iterations=3); al=np.where(bom,0,np.where(perto,al,1))
    rgb=a.copy(); m=perto&~bom&(al>0.02); A=np.clip(al,.15,1)[...,None]; rgb=np.where(m[...,None],np.clip((a-bg*(1-A))/A,0,255),rgb)
    # tira o resto de tinta do fundo na borda
    q=np.clip(c(rgb)@u,0,None)[...,None]*u; borda=nd.binary_dilation(bom,iterations=4)&~bom; rgb=np.where(borda[...,None],np.clip(rgb-q*.9,0,255),rgb)
    o=Image.fromarray(np.dstack([rgb,al*255]).astype('uint8'),'RGBA'); H=[(0,0,398,494),(398,0,796,494),(0,495,398,992),(398,495,796,992)]
    out=[]
    for b in H:
        q=o.crop(b); al2=np.asarray(q)[...,3]>40; L,k=nd.label(al2); s=nd.sum(al2,L,range(1,k+1)); g=np.isin(L,[i+1 for i,t in enumerate(s) if t>400]); z=np.asarray(q).copy(); z[~g]=0
        ys,xs=np.where(g); out.append((Image.fromarray(z),(xs.min(),ys.min(),xs.max()+1,ys.max()+1)))
    return out
if __name__=='__main__':
    ns=sys.argv[1:]; V=Image.new('RGBA',(400*4,496*len(ns)),(70,80,130,255))
    for j,n in enumerate(ns):
        for i,(q,b) in enumerate(recorta(n)): print(n,i,b); V.alpha_composite(q,(i*400,j*496))
    V.convert('RGB').resize((1200,372*len(ns))).save('v.png')
