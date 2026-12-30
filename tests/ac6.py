# Ilha dos visitantes (viagem, nove lugares, duelo e volta) e menu PDA
from lib import *
S='/home/claude/w/ac/i_'
async def main():
  async with async_playwright() as p:
    b=await browser(p); pg,er=await pagina(b)
    V={k:1 for k in ['ac_exame','ac_teo','ac_livia','ac_syrus','ac_jaden']}; F={k:True for k in ['starter','lojaVista','casa','aula','inter','esquecido']}
    await save(pg,extra={'vitorias':V,'xp':5000},H={'saga':'academia','tela':'ac_portao','x':196,'y':142,'flags':F,'missoes':{'ac_inter':'feita','ac_postais':'ativa'}})
    hora=lambda h: pg.evaluate("(h)=>{}",h)
    async def falas(op=0):
      for _ in range(200):
        if 'duelo' in pg.url: return 'duelo'
        try:
          if await pg.locator('#dlgOps button').count():
            if op is None: return 'opcoes'
            n=await pg.locator('#dlgOps button').count(); await pg.click(f'#dlgOps button >> nth={op if op>=0 else n+op}')
          elif await pg.locator('#dlg.on').count(): await pg.click('#dlgBox')
          else:
            await asyncio.sleep(.2)
            if not await pg.locator('#dlg.on').count() and 'duelo' not in pg.url: return ''
        except Exception: pass
        await asyncio.sleep(.02)
      return 'preso'
    async def abre():
      await pg.goto(B+'/partes/historia.html'); await asyncio.sleep(.6)
      if await pg.locator('#titulo.on').count(): await pg.click('#menuTitulo button >> nth=0'); await asyncio.sleep(.7)
    await abre(); await pg.screenshot(path=S+'portao.png'); await pg.evaluate("()=>[...document.querySelectorAll('.saida')].at(-1).click()"); await asyncio.sleep(1); print(await falas()); await asyncio.sleep(.5); await pg.screenshot(path=S+'ilha.png')
    for n in ['porto','farol','alojamento','refeitorio','arena','biblioteca','loja','mansao','praia','lago','poco','coliseu','circulo','caverna','cratera']:
      await pg.click(f'.gxLugar[data-n={n}]'); r=await falas(None); await asyncio.sleep(.3)
      if n in('alojamento','arena','mansao','cratera','praia'): await pg.screenshot(path=S+n+'.png')
      print(n,r,await pg.locator('#dlgOps button').all_inner_texts()); await falas(-1)
    print(await pg.inner_text('#objetivo2')); 
    await pg.click('.gxLugar[data-n=alojamento]'); await falas(None); await pg.click('#dlgOps button >> nth=0'); print('postais',await falas(0), await pg.evaluate("()=>{const s=JSON.parse(localStorage['ygo-goat-save-v1']);return JSON.stringify([s.historia.missoes,s.historia.ilhaGX,s.moedas])}"))
    await pg.click('.gxLugar[data-n=arena]'); await falas(None); await pg.click('#dlgOps button >> nth=0'); print('gen',await falas(0),pg.url[-60:]); await asyncio.sleep(.4)
    await pg.evaluate("()=>{const s=JSON.parse(localStorage['ygo-goat-save-v1']),d=s.historia.duelo;s.vitorias[d.op]=(s.vitorias[d.op]||0)+1;s.salvo=Date.now();localStorage['ygo-goat-save-v1']=JSON.stringify(s)}"); await pg.goto(B+'/partes/historia.html'); await asyncio.sleep(1.2); await pg.screenshot(path=S+'pos.png'); await falas(); print('na ilha?',await pg.locator('#ilha.on .gx').count())
    await pg.click('#dock button >> text=Mais'); await asyncio.sleep(.5); await pg.screenshot(path=S+'pda.png'); print('pda',await pg.evaluate("()=>{const r=document.getElementById('panel').getBoundingClientRect();return [r.left,r.top,r.width,r.height,innerHeight].map(Math.round)}"))
    await pg.click('#mMis'); await asyncio.sleep(.4); await pg.screenshot(path=S+'mis.png'); await pg.evaluate("document.getElementById('sheet').classList.remove('on')")
    await pg.click('.gxLugar[data-n=porto]'); await falas(None); await pg.click('#dlgOps button >> nth=0'); await asyncio.sleep(.6); print('voltou',await pg.locator('#mundo.on').count())
    for w,h in ((360,640),(390,664),(844,390)):
      await pg.set_viewport_size({'width':w,'height':h}); await asyncio.sleep(.3); await pg.click('#dock button >> text=Mais'); await asyncio.sleep(.4); await pg.screenshot(path=S+f'pda{w}.png'); print(w,h,await pg.evaluate("()=>{const r=document.getElementById('panel').getBoundingClientRect(),t=document.getElementById('mOk').getBoundingClientRect();return [r.top,r.bottom,t.top,t.bottom].map(Math.round)}")); await pg.evaluate("document.getElementById('sheet').classList.remove('on')")
    print('ERROS',er); await b.close()
asyncio.run(main())
