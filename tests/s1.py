# resumo da carta ao tocar no duelo
from lib import *
import urllib.parse
CEN={'0':{'hand':[17375316,70781052],'mz':[[70781052,1],[70781052,8]],'sz':[[53129443,10]]},'1':{'mz':[[70781052,1],[70781052,4]],'sz':[[53129443,1]]}}
async def main():
  async with async_playwright() as p:
    b=await browser(p); k=0; ims=[]
    for w,h in ((390,763),(390,664),(375,600),(1200,760)):
      pg,er=await pagina(b); await pg.set_viewport_size({'width':w,'height':h}); await save(pg); await pg.goto(B+'/partes/duelo.html?cenario='+urllib.parse.quote(json.dumps(CEN))); await pg.wait_for_selector('#hand .h.act',timeout=30000); await asyncio.sleep(2)
      async def ver(sel,nome):
        nonlocal k
        await pg.locator(sel).first.click(); await asyncio.sleep(.25); t=(await pg.inner_text('#ctx .rsm')).replace('\n',' | ') if await pg.locator('#ctx.on .rsm').count() else None
        cob=await pg.evaluate("""()=>{const m=document.querySelector('#ctx.on')?.getBoundingClientRect();if(!m)return null;return [...document.querySelectorAll('.z .card,#hand .h:not(.sel1) .card')].filter(e=>{const r=e.getBoundingClientRect();return r.left<m.right-1&&r.right>m.left+1&&r.top<m.bottom-1&&r.bottom>m.top+1}).length}""")
        print(w,h,nome,'|',t,'| cartas cobertas',cob,'| lupa',await pg.locator('#lupa.on').count()); f=f'/home/claude/w/s{k}.png'; await pg.screenshot(path=f); ims.append(f); k+=1
      await ver('#s1 .z.m:has(.card:not(.back))','monstro do rival'); await ver('#s1 .z.s:has(.card:not(.back))','magia do rival')
      await pg.mouse.click(5,5); i=await pg.evaluate("[...document.querySelectorAll('#hand .h')].findIndex(h=>h.outerHTML.includes('70781052'))"); await ver(f'#hand .h >> nth={i}','monstro na mao')
      await pg.mouse.click(5,5); i=await pg.evaluate("[...document.querySelectorAll('#hand .h')].findIndex(h=>h.outerHTML.includes('17375316'))"); await ver(f'#hand .h >> nth={i}','magia na mao')
      await pg.mouse.click(5,5); await ver('#s0 .z.m.act','meu monstro'); await pg.click('#ctx .rsm'); await asyncio.sleep(.2); print('  tocar no resumo abre:',await pg.locator('#lupa.on,#sheet.on').count()); print(er); await pg.context.close()
    await b.close()
  from PIL import Image
  W=Image.new('RGB',(395*5+10,770*2))
  for n in range(5): W.paste(Image.open(ims[n]).convert('RGB'),(n*395,0)); W.paste(Image.open(ims[n+10]).convert('RGB'),(n*395,770))
  W.save('/home/claude/w/m.png')
asyncio.run(main())
