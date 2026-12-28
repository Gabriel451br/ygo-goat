from lib import *
async def main():
  async with async_playwright() as p:
    b=await browser(p); pg,er=await pagina(b,1500,1080); await pg.goto(B+'/personagens.html'); await pg.set_viewport_size({'width':1500,'height':1090})
    await pg.evaluate("""async()=>{const m=await import('/js/boneco.js');document.body.innerHTML='<canvas id=c width=1500 height=1080 style="position:fixed;left:0;top:0;z-index:99"></canvas>';const g=c.getContext('2d');g.fillStyle='#82978c';g.fillRect(0,0,1500,1080);g.imageSmoothingEnabled=false;
     const d=(v,qs,x,y,k)=>qs.forEach((q,i)=>g.drawImage(m.folha(v),q*24,0,24,32,x+i*22*k,y,24*k,32*k));
     for(let i=0;i<13;i++){const v={...m.VISUAL0,cabelo:i,roupa:i%10,corCabelo:m.CORES.corCabelo[(i*3)%14][0],pele:m.CORES.pele[i%7][0],corRoupa:m.CORES.corRoupa[(i*5+4)%17][0],corDetalhe:m.CORES.corRoupa[(i*7+2)%17][0],corAcessorio:m.CORES.corRoupa[(i*3+4)%17][0]};d(v,[1,4,7],(i%5)*300,Math.floor(i/5)*165,4)}
     for(let i=0;i<13;i++){d({...m.VISUAL0,cabelo:i,acessorio:1+i%2},[1,4],(i%7)*210,500+Math.floor(i/7)*165,4)}
     d(m.VISUAL0,[0,1,2,3,4,5,6,7,8],0,840,5); for(let i=0;i<4;i++)d({...m.sortearVisual(),baixo:i},[1],1000+i*120,840,5)}""")
    await pg.screenshot(path='/home/claude/w/p2.png'); print(er); await b.close()
asyncio.run(main())
