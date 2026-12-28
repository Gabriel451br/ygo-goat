from lib import *
import urllib.parse
async def main():
  async with async_playwright() as p:
    b=await browser(p); k=0
    async def shot(pg):
      nonlocal k; await pg.screenshot(path=f'/home/claude/w/v{k}.png'); k+=1
    async def usa(pg,i=0):
      await pg.locator('#hand .h').nth(i).click(); await asyncio.sleep(.25)
      bt=pg.locator('#ctx .btn >> text=/Ativar/'); 
      if not await bt.count(): bt=pg.locator('#panel .btn >> text=/Ativar/')
      await bt.first.click(); await asyncio.sleep(1.6)
    async def tit(pg): return (await pg.inner_text('#panel h3')) if await pg.locator('#sheet.on').count() else None
    async def abre(cen):
      pg,er=await pagina(b); await save(pg); await pg.goto(B+'/partes/duelo.html?cenario='+urllib.parse.quote(json.dumps(cen))); await pg.wait_for_selector('#hand .h.act',timeout=30000); await asyncio.sleep(2.5); return pg,er
    async def acha(pg,nome):
      return await pg.evaluate("(n)=>[...document.querySelectorAll('#hand .h')].findIndex(h=>h.outerHTML.includes(n))",str(nome))
    async def nomes(pg): return [x.split('\n')[0] for x in await pg.locator('#panel .pick small').all_inner_texts()]
    for nome,cen,cod in [('Classificar',{'0':{'hand':[96677818,96677818]}},96677818),('Telescopio',{'0':{'hand':[17092736]}},17092736),('Confiscar',{'0':{'hand':[17375316]}},17375316),('Reforco',{'0':{'hand':[504700055]}},504700055),('Dolorosa',{'0':{'hand':[74191942]}},74191942),('Juramento',{'0':{'hand':[22796548]}},22796548),('Vestir',{'0':{'hand':[30531525]}},30531525),('Apito',{'0':{'hand':[504700168]}},504700168)]:
      try:
        pg,er=await abre(cen); i=await acha(pg,cod); 
        if i<0: i=await acha(pg,{504700055:32807846}.get(cod,0))
        await usa(pg,i); print('##',nome,'|',await tit(pg),'|',await nomes(pg))
        if nome=='Classificar':
          n=await nomes(pg); 
          for j in (2,0): await pg.locator('#panel [data-i]').nth(j).click()
          await asyncio.sleep(.2); await shot(pg); await pg.click('[data-ok]'); await asyncio.sleep(1.2); await usa(pg,await acha(pg,cod)); print('   esperado',[n[2],n[0],n[1]],'veio',await nomes(pg))
        elif nome=='Telescopio':
          await pg.locator('#panel [data-o]').nth(3).click(); await asyncio.sleep(1.2); print('  ',await tit(pg),await nomes(pg)); await pg.locator('#panel [data-i]').first.click(); await shot(pg); await pg.click('#panel [data-n]')
        else:
          for _ in range(4):
            await shot(pg); t=await tit(pg)
            if not t: break
            if await pg.locator('#panel [data-n]').count() and not await pg.locator('#panel [data-ok]').count(): await pg.locator('#panel [data-n]').click()
            elif await pg.locator('#panel [data-ok]').count():
              m=await pg.locator('#panel [data-i]').count()
              for j in range(m):
                if await pg.is_enabled('#panel [data-ok]'): break
                await pg.locator('#panel [data-i]').nth(j).click()
              await asyncio.sleep(.2); await shot(pg); await pg.click('#panel [data-ok]')
            else: await pg.locator('#panel [data-c],#panel [data-o]').first.click()
            await asyncio.sleep(2); print('  ->',await tit(pg),await nomes(pg))
        await asyncio.sleep(1); print('   log:',(await pg.evaluate("[...document.querySelectorAll('#log p')].slice(0,5).map(p=>p.textContent)")),er); 
      except Exception as e: print('ERRO',nome,str(e)[:300]); await shot(pg)
      await pg.context.close()
    await b.close()
  from PIL import Image
  W=Image.new('RGB',(395*7,785*((k+6)//7)))
  for i in range(k): W.paste(Image.open(f'/home/claude/w/v{i}.png').convert('RGB'),((i%7)*395,(i//7)*785))
  W.resize((W.width*7//10,W.height*7//10)).save('/home/claude/w/m.png'); print(k)
asyncio.run(main())
