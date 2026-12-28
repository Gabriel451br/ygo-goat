from lib import *
async def main():
  async with async_playwright() as p:
    b=await browser(p); pg,er=await pagina(b); await save(pg,extra={'moedas':9000})
    await pg.goto(B+'/partes/historia.html'); await asyncio.sleep(.7); await pg.click('#menuTitulo button >> nth=0'); await asyncio.sleep(1); await pg.click('#dock button >> text=Loja'); await asyncio.sleep(.5); await pg.click('.pack >> nth=0'); await asyncio.sleep(1); await pg.locator('#sheet button >> text=/Abrir|Comprar/').first.click(); await asyncio.sleep(1.8); print(await pg.locator('.carta.virada').count(), '')
    await pg.screenshot(path='/home/claude/w/pac.png'); print(er); await b.close()
asyncio.run(main())
