# fusão sem Polimerização (XYZ e cia.): do campo ao Deck Extra, pela barra e tocando na pilha
from lib import *
import urllib.parse
X,Y,Z=62651957,511002852,511002853
async def main():
  async with async_playwright() as p:
    b=await browser(p)
    for k,(via,alvo,w,h) in enumerate((('pilha','XYZ -',390,763),('barra','XY -',375,600),('barra','YZ -',1200,760))):
      C={'0':{'mz':[[X,1],[Y,1],[Z,1]][:3 if k!=1 else 2],'extra':[504700161,504700007,504700177,504700045]},'1':{'mz':[[70781052,1]],'sz':[[53129443,[10,1,10][k]]]}}
      pg,er=await pagina(b); await pg.set_viewport_size({'width':w,'height':h}); await save(pg); await pg.goto(B+'/partes/duelo.html?cenario='+urllib.parse.quote(json.dumps(C))); await pg.wait_for_selector('#hand .h.act',timeout=30000); await asyncio.sleep(1.5)
      await pg.screenshot(path=f'/home/claude/w/xa{k}.png'); await pg.click('#s0 [data-pile^=extra].act' if via=='pilha' else '#actions .btn >> text=Deck Extra'); await asyncio.sleep(.4); await pg.screenshot(path=f'/home/claude/w/xb{k}.png')
      print(via,[ (await x.inner_text()).replace('\n',' | ') for x in await pg.locator('.usar').all()])
      await pg.locator('.usar',has_text=alvo).last.locator('[data-u]').click(); passos=[]
      for i in range(12):
        await asyncio.sleep(.7)
        if await pg.locator('#sheet.on').count():
          t=(await pg.inner_text('#panel')).split('\n')[0]; passos.append(t); await pg.screenshot(path=f'/home/claude/w/xc{k}.png')
          for q in ('[data-f]','[data-i]:not(.sel)','[data-n]','[data-o]','.opts .btn.pri:not(:disabled)'):
            if await pg.locator('#panel '+q).count(): await pg.click('#panel '+q+' >> nth=0'); break
        elif await pg.locator('.z.escolha').count(): passos.append('zona'); await pg.click('.z.escolha >> nth=0')
        elif i>5: break
      await asyncio.sleep(1); print(' passos',passos); print(' campo',await pg.evaluate("[...document.querySelectorAll('#s0 .z.m .stat')].map(e=>e.textContent)"),'banidas',await pg.inner_text('#mid .ban >> nth=1'),er)
      # efeito: descarta 1 carta e destrói a do oponente
      await pg.click('#s0 .z.m:has(.card)'); await asyncio.sleep(.3); print(' menu',(await pg.inner_text('#ctx')).replace('\n',' | ')); await pg.screenshot(path=f'/home/claude/w/xd{k}.png')
      if await pg.locator('#ctx .btn >> text=Ativar').count():
        await pg.click('#ctx .btn >> text=Ativar')
        for i in range(8):
          await asyncio.sleep(.7)
          if await pg.locator('.z.escolha').count(): await pg.click('.z.escolha >> nth=0')
          elif await pg.locator('#sheet.on [data-i]').count(): await pg.click('#panel [data-i] >> nth=0'); await pg.click('#panel [data-ok]') if await pg.locator('#panel [data-ok]').count() else None
        print(' rival ainda tem',await pg.locator('#s1 .z.m .card').count(),'monstro(s)',er)
      await pg.context.close()
    await b.close()
  from PIL import Image
  W=Image.new('RGB',(400*6,770))
  for n,f in enumerate(('xa0','xb0','xc0','xd0','xa1','xb1')): W.paste(Image.open(f'/home/claude/w/{f}.png').convert('RGB'),(n*400,0))
  W.save('/home/claude/w/m.png')
asyncio.run(main())
