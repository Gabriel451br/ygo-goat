# Drillago direto, fichas, soma do ritual, efeitos na etapa de dano, invocação saindo do deck
from lib import *
import urllib.parse,sys
async def abre(b,C,w=390,h=763):
  pg,er=await pagina(b); await pg.set_viewport_size({'width':w,'height':h}); await save(pg)
  await pg.goto(B+'/partes/duelo.html?cenario='+urllib.parse.quote(json.dumps(C))); await pg.wait_for_selector('#actions .btn',timeout=60000); await asyncio.sleep(1.5); return pg,er
folha=lambda pg: pg.evaluate("document.querySelector('#sheet.on')?document.querySelector('#panel').innerText.replace(/\\n+/g,' | ').slice(0,260):''")
async def main():
  async with async_playwright() as p:
    b=await browser(p); S='/home/claude/w/t_'
    # 1 Drillago
    pg,er=await abre(b,{'turno':3,'0':{'mz':[[99050989,1]]},'1':{'mz':[[70781052,1]]}}); await pg.click('#actions .btn >> text=Batalha'); await asyncio.sleep(2)
    await pg.click('#s0 .z.m:has(.card)'); await asyncio.sleep(.3); print('1',(await pg.inner_text('#ctx')).replace('\n',' | ')); await pg.click('#ctx [data-a="0"]'); await asyncio.sleep(1.2); print('  ',await folha(pg)); await pg.screenshot(path=S+'0.png'); await pg.click('#panel [data-o="0"]'); await asyncio.sleep(4); print('   PV rival',await pg.inner_text('#lp1'),er); await pg.context.close()
    # 2 com armadilha: explica
    pg,er=await abre(b,{'turno':3,'0':{'mz':[[99050989,1]]},'1':{'mz':[[70781052,1]],'sz':[[12607053,10]]}}); await pg.click('#actions .btn >> text=Batalha'); await asyncio.sleep(2)
    await pg.click('#s0 .z.m:has(.card)'); await asyncio.sleep(.3); print('2',(await pg.inner_text('#ctx')).replace('\n',' | '),er); await pg.screenshot(path=S+'1.png'); await pg.context.close()
    # 3 fichas
    pg,er=await abre(b,{'0':{'hand':[504700123],'sz':[[29843091,10]]},'1':{}}); i=await pg.evaluate("[...document.querySelectorAll('#hand .h')].findIndex(h=>h.outerHTML.includes('73915051')||h.outerHTML.includes('504700123'))"); await pg.locator('#hand .h').nth(i).click(); await pg.click('#ctx .btn >> text=Ativar'); await asyncio.sleep(6)
    for _ in range(8):
      if await pg.locator('#sheet.on').count(): print('   perguntou',await folha(pg)); await pg.click('#panel [data-n]')
      await asyncio.sleep(.5)
    print('3 fichas',await pg.locator('#s0 .tk').count()); await pg.screenshot(path=S+'2.png'); await pg.click('#s0 .tk >> nth=0'); await asyncio.sleep(.3); print('  ',(await pg.inner_text('#ctx')).replace('\n',' | ')); await pg.click('#ctx .rsm'); await asyncio.sleep(.5); await pg.screenshot(path=S+'3.png'); print(er); await pg.context.close()
    # 4 ritual
    pg,er=await abre(b,{'0':{'hand':[55761792,5405694,70781052,15025844,40640057]},'1':{}}); i=await pg.evaluate("[...document.querySelectorAll('#hand .h')].findIndex(h=>h.outerHTML.includes('55761792'))"); await pg.locator('#hand .h').nth(i).click(); await asyncio.sleep(.2); print('4',(await pg.inner_text('#ctx')).replace('\n',' | ')[:160]); await pg.click('#ctx .btn >> text=Ativar'); await asyncio.sleep(3)
    for k in range(6):
      t=await folha(pg); 
      if t: print('  ',t[:230])
      if 'Some' in t:
        await pg.click('#panel [data-i] >> nth=0'); await asyncio.sleep(.1); print('   um:',await pg.inner_text('#panel [data-ok]'),await pg.locator('#panel [data-ok]:disabled').count()); await pg.screenshot(path=S+'4.png')
        for n in range(1,await pg.locator('#panel [data-i]').count()):
          if not await pg.locator('#panel [data-ok]:disabled').count(): break
          await pg.locator('#panel [data-i]').nth(n).click(); print('   +',await pg.inner_text('#panel [data-ok]'),await pg.locator('#panel [data-ok]:disabled').count())
        await pg.click('#panel [data-ok]')
      elif t:
        for q in ('[data-o="0"]','[data-i]','[data-ok]'):
          if await pg.locator('#panel '+q).count(): await pg.click('#panel '+q+' >> nth=0')
          if q=='[data-i]' and await pg.locator('#panel [data-ok]').count(): await pg.click('#panel [data-ok]'); break
          if q=='[data-o="0"]' and not await pg.locator('#sheet.on').count(): break
      await asyncio.sleep(1.5)
    print('   campo',await pg.evaluate("[...document.querySelectorAll('#s0 .z.m .stat')].map(e=>e.textContent)"),er); await pg.context.close()
    # 5 Fada da Injeção no próprio ataque
    pg,er=await abre(b,{'turno':3,'0':{'mz':[[504700138,1]]},'1':{'mz':[[70781052,1]]}}); await pg.click('#actions .btn >> text=Batalha'); await asyncio.sleep(2); await pg.click('#s0 .z.m:has(.card)'); await pg.click('#ctx [data-a="0"]'); await asyncio.sleep(1)
    if await pg.locator('.z.escolha').count(): await pg.click('.z.escolha')
    await asyncio.sleep(2.5); print('5',await folha(pg)); await pg.screenshot(path=S+'5.png'); print(er); await pg.context.close()
    # 6 Metalzoa
    pg,er=await abre(b,{'turno':3,'0':{'hand':[504700111],'mz':[[24311372,1]],'deck':[50705071]},'1':{}}); print('6',await pg.inner_text('#actions')); await pg.context.close(); await b.close()
if __name__=="__main__": asyncio.run(main())
