# resumo: ATK/DEF alterados por efeito (Yami, +200/+200)
from lib import *
import urllib.parse
CEN={'0':{'hand':[59197169],'mz':[[70781052,1]]},'1':{'mz':[[70781052,1]]}}
async def main():
  async with async_playwright() as p:
    b=await browser(p); pg,er=await pagina(b); await pg.set_viewport_size({'width':390,'height':763}); await save(pg)
    await pg.goto(B+'/partes/duelo.html?cenario='+urllib.parse.quote(json.dumps(CEN))); await pg.wait_for_selector('#hand .h.act',timeout=30000); await asyncio.sleep(2)
    i=await pg.evaluate("[...document.querySelectorAll('#hand .h')].findIndex(h=>h.outerHTML.includes('59197169'))"); print('Yami na mao',i)
    await pg.locator('#hand .h').nth(i).click(); await asyncio.sleep(.2); print((await pg.inner_text('#ctx')).replace('\n',' | ')); await pg.click('#ctx [data-a="0"]'); await asyncio.sleep(4)
    await pg.click('#s1 .z.m:has(.card)'); await asyncio.sleep(.3); print((await pg.inner_text('#ctx .rsm')).replace('\n',' | '),'| verdes',await pg.locator('#ctx .rA .up').count(),er); await pg.screenshot(path='/home/claude/w/yami.png'); await b.close()
asyncio.run(main())
