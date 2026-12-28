from lib import *
import urllib.parse
async def main():
  async with async_playwright() as p:
    b=await browser(p); pg,er=await pagina(b); await save(pg,H={'tela':'rua','x':120,'y':110,'visual':{'b':1,'cabelo':0,'roupa':0,'corRoupa':'#3b74dc','pele':'#f9cfa4','corCabelo':'#4b2e1e'}})
    await pg.goto(B+'/partes/historia.html'); await asyncio.sleep(.7); await pg.click('#menuTitulo button >> nth=0'); await asyncio.sleep(2); await pg.screenshot(path='/home/claude/w/v0.png')
    cen={'0':{'mz':[[70781052,1],[70781052,8]],'sz':[[53129443,10]]},'1':{'mz':[[70781052,8],[70781052,1]],'sz':[[53129443,10],[53129443,10]]}}
    await pg.goto(B+'/partes/duelo.html?cenario='+urllib.parse.quote(json.dumps(cen))); await pg.wait_for_selector('#hand .h.act',timeout=30000); await asyncio.sleep(2.5); await pg.screenshot(path='/home/claude/w/v1.png'); print(er); await b.close()
  from PIL import Image
  W=Image.new('RGB',(1190,780)); [W.paste(Image.open(f'/home/claude/w/v{i}.png').convert('RGB'),(i*395,0)) for i in (0,1)]; W.paste(Image.open('/home/claude/w/v1.png').convert('RGB').crop((0,80,390,330)).resize((400,256)),(790,0)); W.save('/home/claude/w/m.png')
asyncio.run(main())
