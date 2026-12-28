# filtro dentro do deck
from lib import *
async def main():
  async with async_playwright() as p:
    b=await browser(p); pg,er=await pagina(b); await save(pg); k=0
    async def shot():
      nonlocal k; await asyncio.sleep(.3); await pg.screenshot(path=f'/home/claude/w/q{k}.png'); k+=1
    async def st(): return await pg.locator('#dbDeck .cc').count(), [x.replace('\n',' ') for x in await pg.locator('#dbDeck h3').all_inner_texts()], await pg.inner_text('#dbStatus'), await pg.inner_text('#dbConta')
    await pg.goto(B+'/partes/jogo.html?tab=deck'); await pg.wait_for_selector('.db'); print('inicio',await st()); bar=await pg.evaluate("document.querySelector('#dbBarra .mo').style.width"); await shot()
    await pg.click('#dbFilD'); await shot(); await pg.click('#dbBuscaD [data-v=Magia]'); print('magias',await st()); print('barra do total nao muda',bar==await pg.evaluate("document.querySelector('#dbBarra .mo').style.width")); await shot()
    await pg.click('#dbBuscaD [data-v=Magia]'); await pg.fill('#dq','dragao'); await asyncio.sleep(.3); print('busca dragao',await st())
    await pg.click('#dbDeck .cc >> nth=0'); await pg.click('#fxMenos'); print('tirar com filtro',await st()); await pg.click('#dbVolta')
    await pg.fill('#dq',''); await pg.click('#dbFiltro'); await shot(); await pg.click('.fpan [data-k=niv][data-v="4"]'); print('painel',await pg.inner_text('#fVer')); await pg.click('#fVer'); print('nivel 4',await st()); await pg.select_option('#dbOrdem','atk'); await shot()
    await pg.click('[data-vis=deck]'); await shot(); await pg.click('[data-vis=meio]'); print('continua',await st()); await pg.click('#dbBuscaD .limpa'); print('limpo',await st()); await pg.fill('#dq','zzzz'); await asyncio.sleep(.3); print('vazio',await pg.inner_text('.fdRes')); await pg.click('#fdLimpa'); await pg.click('[data-fb]'); await shot()
    await pg.set_viewport_size({'width':1200,'height':760}); await pg.click('#dbFilD'); await shot(); print(er); await b.close()
  from PIL import Image
  W=Image.new('RGB',(395*k+810,780))
  for i in range(k): W.paste(Image.open(f'/home/claude/w/q{i}.png').convert('RGB'),(i*395,0))
  W.resize((W.width*6//10,W.height*6//10)).save('/home/claude/w/m.png')
asyncio.run(main())
