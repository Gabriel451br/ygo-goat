from lib import *
async def main():
  async with async_playwright() as p:
    b=await browser(p); pg,er=await pagina(b); await save(pg,extra={'moedas':60000}); k=0
    async def shot():
      nonlocal k; await asyncio.sleep(.35); await pg.screenshot(path=f'/home/claude/w/q{k}.png'); k+=1
    await pg.goto(B+'/partes/jogo.html?tab=deck'); await pg.wait_for_selector('.db'); await shot()
    await pg.click('#dbCol .cc >> nth=2'); await shot()
    n=await pg.inner_text('#dbStatus'); await pg.click('#fxMais') if await pg.is_enabled('#fxMais') else await pg.click('#fxMenos'); print(n,'->',await pg.inner_text('#dbStatus')); await pg.click('#dbVolta'); print('desfeito',await pg.inner_text('#dbStatus'))
    await pg.click('#bFiltro'); await shot(); await pg.click('.fpan [data-k=niv][data-v="4"]'); await pg.click('.fpan [data-k=attr][data-v=TREVAS]'); await pg.click('.fpan [data-k=todas]'); await pg.fill('[data-fx=atk][data-i="0"]','1500'); print(await pg.inner_text('#fVer')); await pg.click('#fVer'); await shot()
    await pg.click('#dbCol .cc.nao >> nth=0'); await pg.click('#fxCompra'); await pg.click('#fxCompra'); await asyncio.sleep(.1); print('comprada',await pg.inner_text('#dbFaixa')); await pg.click('#fxMais'); await pg.click('.rapidos .limpa'); 
    await pg.click('[data-k=combina]'); print('combina',await pg.inner_text('#dbConta')); await pg.click('[data-k=combina]')
    await pg.fill('#q','dragao'); await asyncio.sleep(.3); print('dragao',await pg.inner_text('#dbConta')); await pg.fill('#q',''); 
    await pg.click('#dbAn'); await shot(); await pg.click('#anMao'); await shot(); await pg.click('#mtC'); await pg.click('#mtX')
    await pg.click('#fxVer'); await shot(); await pg.click('#fecharCarta')
    await pg.click('#dbDecks'); await pg.click('#novoDeck'); await shot(); await pg.click('#vzAuto'); await asyncio.sleep(.2); print('auto',await pg.inner_text('#dbStatus')); await pg.click('[data-vis=deck]'); await shot()
    await pg.click('#dbDecks'); await shot(); await pg.click('[data-op="1"]'); await pg.fill('#nomeDeck','Teste'); await pg.click('#odNome'); await pg.click('[data-op="1"]'); await pg.click('#odApaga'); await pg.click('#odSim'); await asyncio.sleep(.2); print('decks',await pg.locator('[data-deck]').count())
    await pg.mouse.click(200,20); await pg.click('#nav [data-tab=colecao]'); await shot(); await pg.click('#g .cc >> nth=3'); await shot(); await pg.click('#fecharCarta')
    await pg.click('#nav [data-tab=duelistas]'); await shot(); await pg.click('#nav [data-tab=deck]'); await pg.click('[data-vis=cartas]'); await shot()
    # segurar abre a carta
    bx=await pg.locator('#dbCol .cc >> nth=5').bounding_box(); await pg.mouse.move(bx['x']+20,bx['y']+30); await pg.mouse.down(); await asyncio.sleep(.6); await pg.mouse.up(); print('segurar abre',await pg.is_visible('#fecharCarta')); await pg.click('#fecharCarta')
    await pg.set_viewport_size({'width':1200,'height':760}); await asyncio.sleep(.4); await pg.screenshot(path='/home/claude/w/larga.png')
    print(er); await b.close()
  from PIL import Image
  import glob
  W=Image.new('RGB',(395*7,1570))
  for i in range(k): W.paste(Image.open(f'/home/claude/w/q{i}.png').convert('RGB'),((i%7)*395,(i//7)*785))
  W.resize((1935,1099)).save('/home/claude/w/m.png'); print(k)
asyncio.run(main())
