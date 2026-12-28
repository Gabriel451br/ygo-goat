# resumo: ATK alterado, celular deitado, carta segue aberta/fecha
from lib import *
import urllib.parse
CEN={'0':{'hand':[17375316],'mz':[[70781052,1]],'sz':[[53129443,10]]},'1':{'mz':[[70781052,1]]}}
async def main():
  async with async_playwright() as p:
    b=await browser(p)
    for k,(w,h) in enumerate(((390,800),(844,390),(1200,760))):
      pg,er=await pagina(b); await pg.set_viewport_size({'width':w,'height':h}); await save(pg); await pg.goto(B+'/partes/duelo.html?cenario='+urllib.parse.quote(json.dumps(CEN))); await pg.wait_for_selector('#hand .h.act',timeout=30000); await asyncio.sleep(2)
      on=lambda: pg.locator('#ctx.on').count()
      await pg.click('#s1 .z.m:has(.card)'); await asyncio.sleep(.25); a=await on(); await pg.screenshot(path=f'/home/claude/w/z{k}.png')
      await pg.click('#s1 .z.m:has(.card)'); await asyncio.sleep(.25); c=await on(); lp=await pg.locator('#lupa.on').count()
      if lp: await pg.keyboard.press('Escape'); await asyncio.sleep(.3)
      await pg.click('#s0 .z.m.act'); await asyncio.sleep(.2); d=await on(); await pg.screenshot(path=f'/home/claude/w/y{k}.png'); await pg.mouse.click(w/2,3); await asyncio.sleep(.2)
      print(w,h,'abre',a,'| 2o toque: resumo',c,'lupa',lp,'| meu',d,'| tocar fora',await on(),er); await pg.context.close()
    await b.close()
asyncio.run(main())
