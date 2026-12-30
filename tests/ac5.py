# Penumbra: missão, quatro ecos, derrota que custa moedas, entrega
from lib import *
S='/home/claude/w/ac/e_'
async def main():
  async with async_playwright() as p:
    b=await browser(p); pg,er=await pagina(b)
    V={k:1 for k in ['ac_exame','ac_teo','ac_livia','ac_simao','ac_bento','ac_bia','ac_otto','ac_nara','ac_sombra','ac_elias','ac_jaden','ac_syrus','ac_alexis','ac_bastion','ac_chazz']}; F={k:True for k in ['starter','lojaVista','casa','aula','inter','esquecido','pistaCozinha','pistaLivro','pistaEngrenagem','torneio','torreAberta','fimT1']}
    await save(pg,extra={'vitorias':V,'xp':9000},H={'saga':'academia','tela':'ac_sala','x':169,'y':86,'flags':F,'missoes':{'ac_inter':'feita','ac_inter_conta':'feita'},'casa':'bruma'})
    async def falas(foto=None):
      n=0
      for _ in range(300):
        if 'duelo' in pg.url: return 'duelo'
        try:
          if await pg.locator('#dlgOps button').count(): await pg.click('#dlgOps button >> nth=0')
          elif await pg.locator('#dlg.on').count():
            if foto and n in (1,9): await asyncio.sleep(.4); await pg.screenshot(path=S+f'{foto}{n}.png')
            n+=1; await pg.click('#dlgBox')
          else:
            await asyncio.sleep(.2)
            if not await pg.locator('#dlg.on').count() and 'duelo' not in pg.url: return ''
        except Exception: pass
        await asyncio.sleep(.02)
      return 'preso'
    async def ir(t,x,y):
      await pg.evaluate("([t,x,y])=>{const s=JSON.parse(localStorage['ygo-goat-save-v1']);Object.assign(s.historia,{tela:t,x,y});s.salvo=Date.now();localStorage['ygo-goat-save-v1']=JSON.stringify(s)}",[t,x,y]); await pg.goto(B+'/partes/historia.html'); await asyncio.sleep(.6)
      if await pg.locator('#titulo.on').count(): await pg.click('#menuTitulo button >> nth=0'); await asyncio.sleep(.7)
    async def fim(g): await asyncio.sleep(.3); await pg.evaluate("(g)=>{const s=JSON.parse(localStorage['ygo-goat-save-v1']),d=s.historia.duelo,m=g?s.vitorias:s.derrotas;m[d.op]=(m[d.op]||0)+1;s.salvo=Date.now();localStorage['ygo-goat-save-v1']=JSON.stringify(s)}",g); await pg.goto(B+'/partes/historia.html'); await asyncio.sleep(1); await falas()
    est=lambda: pg.evaluate("()=>{const s=JSON.parse(localStorage['ygo-goat-save-v1']);return JSON.stringify([s.historia.missoes.ac_penumbra,s.moedas,Object.keys(s.vitorias).filter(k=>/eco/.test(k))])}")
    await ir('ac_sala',169,86); await pg.click('#acao'); await falas('ini'); print(await est(), await pg.inner_text('#objetivo'))
    for i,(t,x,y) in enumerate([('ac_biblioteca',169,122),('ac_jardim',120,102),('ac_arena',137,106),('ac_torre',137,90)]):
      await ir(t,x,y); await pg.screenshot(path=S+f'm{i}.png'); await pg.click('#acao'); r=await falas(f'f{i}_'); print(t,r,pg.url[-40:])
      if i==0: await fim(False); print(' derrota',await est()); await ir(t,x,y); await pg.click('#acao'); await falas()
      if i==3: await pg.click('#vs',timeout=9000); await pg.wait_for_selector('#hand .h',timeout=30000); await asyncio.sleep(3); await pg.screenshot(path=S+'duelo.png')
      await fim(True)
    print(await est(), await pg.inner_text('#objetivo')); await ir('ac_sala',169,86); await pg.screenshot(path=S+'dia.png'); await pg.click('#acao'); await falas(); print(await est()); print('ERROS',er); await b.close()
asyncio.run(main())
