from lib import *
async def main():
  async with async_playwright() as p:
    b=await browser(p); pg,er=await pagina(b); await save(pg,H={'visual':{'modelo':3,'cabelo':'#c63d3d','roupa':'#3fae5c','calca':'original','pele':'original'}})
    await pg.goto(B+'/partes/historia.html'); await asyncio.sleep(.7); await pg.click('#menuTitulo button >> nth=0'); await asyncio.sleep(1); await pg.screenshot(path='/home/claude/w/q0.png')
    await pg.click('#dock button >> text=Mais'); await pg.click('#mVis'); await asyncio.sleep(.5); await pg.screenshot(path='/home/claude/w/q1.png')
    await pg.click('[data-aba=roupa]'); await pg.click('#sorteio'); await pg.click('[data-g="1"]'); await asyncio.sleep(.4); await pg.screenshot(path='/home/claude/w/q2.png')
    await pg.click('[data-aba=acess]'); await pg.click('[data-o=acessorio] >> nth=1'); await asyncio.sleep(.2); await pg.screenshot(path='/home/claude/w/q3.png'); await pg.click('#pronto'); await asyncio.sleep(.6)
    await pg.evaluate("()=>{const s=JSON.parse(localStorage['ygo-goat-save-v1']);s.historia.tela='casa';s.historia.x=150;s.historia.y=122;localStorage['ygo-goat-save-v1']=JSON.stringify(s)}"); await pg.goto(B+'/partes/duelo.html?op=lia'); await asyncio.sleep(1.4); await pg.screenshot(path='/home/claude/w/q4.png')
    print(er); await b.close()
  from PIL import Image
  W=Image.new('RGB',(395*5,780))
  for i in range(5): W.paste(Image.open(f'/home/claude/w/q{i}.png').convert('RGB'),(i*395,0))
  W.resize((1580,624)).save('/home/claude/w/m.png')
asyncio.run(main())
