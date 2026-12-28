from lib import *
async def main():
  async with async_playwright() as p:
    b=await browser(p); pg,er=await pagina(b,1400,900); await pg.goto(B+'/personagens.html')
    await pg.evaluate("""async()=>{const G=await import('/js/gente.js');document.body.innerHTML='';document.body.style.background='#5a8a5a';
    const add=async(v,l)=>{const d=document.createElement('div');d.style.cssText='display:flex;height:84px;align-items:center;color:#fff;font:11px sans-serif';d.innerHTML='<span style="width:70px">'+l+'</span>';for(const dir of ['down','left','right','up'])for(const f of [0,1,2]){const i=new Image();i.src=await G.spriteURL(v,1,dir,f);i.style.cssText='height:80px;image-rendering:pixelated';d.append(i)}document.getElementById('g').append(d)};
    const g=document.createElement('div');g.id='g';g.style.cssText='display:grid;grid-template-columns:1fr 1fr';document.body.append(g);
    for(let m=0;m<6;m++){await add({modelo:m,cabelo:'original',roupa:'original',calca:'original',pele:'original'},'orig '+m);await add({modelo:m,cabelo:'#c63d3d',roupa:'#3fae5c',calca:'#d9d9e4',pele:'#7a4a30'},'cor '+m)}}""")
    await asyncio.sleep(1); await pg.screenshot(path='/home/claude/w/p1.png'); print(er); await b.close()
asyncio.run(main())
