# dado e moeda girando no duelo; voltar das outras telas cai direto no mapa
from lib import *
import urllib.parse
async def main():
  async with async_playwright() as p:
    b=await browser(p); ims=[]
    for nome,cen,tipo,troca in (('dado',{'0':{'hand':[504700124],'mz':[[70781052,1]]},'1':{'mz':[[70781052,1]]}},'mao',None),('seis dados',{'0':{'hand':[504700124],'mz':[[70781052,1]]},'1':{'mz':[[70781052,1]]}},'mao',[1,2,3,4,5,6]),('3 moedas',{'0':{'mz':[[81480460,1]]},'1':{'mz':[[70781052,1],[70781052,1]]}},'campo',None)):
      pg,er=await pagina(b); await pg.set_viewport_size({'width':390,'height':763}); await pg.emulate_media(reduced_motion='reduce'); await save(pg)
      await pg.add_init_script("window.__troca=%s;{const W=Worker;globalThis.Worker=class extends W{constructor(...a){super(...a);this.addEventListener('message',e=>{for(const m of e.data.events||[])if(m.results){(window.__r??=[]).push(m.results.join());if(__troca)m.results=__troca}})}}}"%json.dumps(troca))
      await pg.goto(B+'/partes/duelo.html?cenario='+urllib.parse.quote(json.dumps(cen))); await pg.wait_for_selector('.act',timeout=30000); await asyncio.sleep(1.5)
      if tipo=='mao': i=await pg.evaluate("[...document.querySelectorAll('#hand .h')].findIndex(h=>h.outerHTML.includes('504700124')||h.outerHTML.includes('126218'))"); await pg.locator('#hand .h').nth(max(i,0)).click()
      else: await pg.click('#s0 .z.m.act')
      await asyncio.sleep(.3); print(nome,(await pg.inner_text('#ctx')).replace('\n',' | ')[:140]); await pg.click('#ctx .btn >> text=Ativar')
      for _ in range(120):
        await asyncio.sleep(.05)
        if await pg.locator('#sorte.on').count(): break
        if await pg.locator('.z.escolha').count(): await pg.click('.z.escolha >> nth=0')
        elif await pg.locator('#sheet.on [data-i]').count():
          await pg.click('#panel [data-i] >> nth=0')
          if await pg.locator('#panel [data-ok]').count(): await pg.click('#panel [data-ok]')
      for t in (.35,.5,1.9 if troca else 1.4): await asyncio.sleep(t); f=f'/home/claude/w/g{len(ims)}.png'; await pg.screenshot(path=f); ims.append(f)
      print('  resultado real',await pg.evaluate('window.__r'),'| tela:',await pg.evaluate("document.querySelector('#sorte p')?.textContent")); await asyncio.sleep(2.5); print('  fechou',not await pg.locator('#sorte.on').count(),er); await pg.context.close()
    # voltar para o mapa
    pg,er=await pagina(b); await save(pg); await pg.goto(B+'/historia.html')
    async def fr(t):
      for _ in range(100):
        f=[x for x in pg.frames if x!=pg.main_frame and t in x.url]
        if f: return f[0]
        await asyncio.sleep(.1)
    onde="document.querySelector('#mundo.on')?'mapa':document.querySelector('#titulo.on')?'titulo':'?'"
    f=await fr('/historia'); await f.wait_for_selector('#menuTitulo button'); print('abrir o app:',await f.evaluate(onde)); await f.click('#menuTitulo button >> nth=0'); await asyncio.sleep(1)
    for u in ('/jogo.html?tab=deck','/jogo.html?tab=colecao','/jogo.html?tab=duelistas','/online.html','/duelo.html?op=lia&volta=historia'):
      f=await fr('/historia'); await f.evaluate(f"ir('{u}')"); f=await fr(u.split('.')[0]); await asyncio.sleep(1.2)
      if 'duelo' in u: await f.evaluate("ir('/historia.html')")
      else: await f.click('text=Mapa')
      f=await fr('/historia'); await f.wait_for_selector('#mundo.on,#titulo.on'); await asyncio.sleep(.6); print(' volta de',u,'->',await f.evaluate(onde))
    await pg.reload(); f=await fr('/historia'); await f.wait_for_selector('#mundo.on,#titulo.on'); print('reabrir o app:',await f.evaluate(onde),er); await b.close()
  from PIL import Image
  W=Image.new('RGB',(265*9,520))
  for n,f in enumerate(ims): W.paste(Image.open(f).convert('RGB').resize((260,509)),(n*265,0))
  W.save('/home/claude/w/mg.png')
asyncio.run(main())
