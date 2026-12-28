from lib import *
from PIL import Image
S='/home/claude/w/s_'
async def main():
  async with async_playwright() as p:
    b=await browser(p); pg,er=await pagina(b)
    await pg.goto(B+'/partes/historia.html'); await asyncio.sleep(1); await pg.screenshot(path=S+'0.png')
    await pg.click('#menuTitulo button >> text=Entrar'); await asyncio.sleep(.4); await pg.screenshot(path=S+'1.png')
    await pg.mouse.click(200,20); await pg.click('#menuTitulo button >> text=Jogar sem conta'); await asyncio.sleep(1); await pg.screenshot(path=S+'2.png')
    await save(pg, extra={'vitorias':{'lia':2,'kenji':1,'bruto':1,'yugi':2},'xp':3000}); await pg.goto(B+'/partes/historia.html'); await asyncio.sleep(.8)
    await pg.click('#menuTitulo button >> nth=0'); await asyncio.sleep(1.2); await pg.screenshot(path=S+'3.png')
    for i,t in enumerate(['Duelista','Loja','Missões','Mais']):
      await pg.click(f'#dock button >> text={t}'); await asyncio.sleep(.5); await pg.screenshot(path=S+f'{4+i}.png'); await pg.evaluate("document.getElementById('sheet').classList.remove('on')")
    await pg.click('[data-treino] >> nth=0'); await asyncio.sleep(.4); await pg.screenshot(path=S+'8.png'); await pg.evaluate("document.getElementById('sheet').classList.remove('on')")
    await pg.evaluate("()=>{const s=JSON.parse(localStorage['ygo-goat-save-v1']);s.historia.cap=2;s.historia.estrelas=4;localStorage['ygo-goat-save-v1']=JSON.stringify(s)}"); await pg.goto(B+'/partes/historia.html'); await asyncio.sleep(.8); await pg.click('#menuTitulo button >> nth=0'); await asyncio.sleep(1.2); await pg.screenshot(path=S+'9.png')
    await pg.evaluate("()=>{const s=JSON.parse(localStorage['ygo-goat-save-v1']);s.historia.cap=3;s.historia.flags.bc=true;localStorage['ygo-goat-save-v1']=JSON.stringify(s)}"); await pg.goto(B+'/partes/historia.html'); await asyncio.sleep(.8); await pg.click('#menuTitulo button >> nth=0'); await asyncio.sleep(1.2); await pg.screenshot(path=S+'10.png')
    print('ERROS',er); await b.close()
  W=Image.new('RGB',(6*395,2*785))
  for i in range(11): W.paste(Image.open(S+f'{i}.png').convert('RGB'),((i%6)*395,(i//6)*785))
  W.resize((W.width*3//4,W.height*3//4)).save('/home/claude/w/m.png')
asyncio.run(main())
