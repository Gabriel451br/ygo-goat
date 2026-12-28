# Metalzoa saindo do deck; IA obrigada a atacar não trava
from t1 import abre,folha
from lib import *
async def main():
  async with async_playwright() as p:
    b=await browser(p)
    pg,er=await abre(b,{'turno':3,'0':{'sz':[[504700111,10]],'mz':[[24311372,1]],'deck':[50705071]},'1':{}}); 
    await pg.click('#s0 .z.s.act >> nth=0'); await asyncio.sleep(.3); print((await pg.inner_text('#ctx')).replace('\n',' | ')[:120]); await pg.click('#ctx .btn >> text=Ativar'); await asyncio.sleep(1)
    for _ in range(10):
      if await pg.locator('.z.escolha').count(): await pg.click('.z.escolha >> nth=0')
      elif await pg.locator('#sheet.on [data-n]').count(): await pg.click('#panel [data-n]')
      await asyncio.sleep(.5)
    print('equipou',await pg.evaluate("[...document.querySelectorAll('#s0 .z.m .stat')].map(e=>e.textContent)"),(await pg.inner_text('#actions')).replace('\n',' | '),er); await pg.context.close()
    # Gorila Enfurecido (39168895) da IA contra monstro mais forte
    pg,er=await abre(b,{'turno':3,'0':{'mz':[[70781052,1]]},'1':{'mz':[[39168895,1]]}}); await pg.click('#actions .btn >> text=Encerrar turno'); ok=0
    for i in range(60):
      await asyncio.sleep(.5)
      if await pg.locator('#sheet.on').count():
        t=await folha(pg)
        if await pg.locator('#panel [data-n]').count(): await pg.click('#panel [data-n]')
        elif await pg.locator('#panel [data-i]').count(): await pg.click('#panel [data-i] >> nth=0'); await pg.click('#panel [data-ok]')
      if await pg.locator('#actions .btn >> text=Encerrar turno').count() and i>4: ok=1; break
    print('voltou a minha vez',ok,'PV',await pg.inner_text('#lp0'),await pg.inner_text('#lp1'),er); await b.close()
asyncio.run(main())
