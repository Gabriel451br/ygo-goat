# Visitantes: chegada, conversa, expressões, duelos com cada um e as quatro missões
from lib import *
S='/home/claude/w/ac/g_'
async def main():
  async with async_playwright() as p:
    b=await browser(p); pg,er=await pagina(b)
    V={k:1 for k in ['ac_exame','ac_teo','ac_livia','ac_simao','ac_bento','ac_bia','ac_otto','ac_nara','ac_sombra','ac_elias']}; F={k:True for k in ['starter','lojaVista','casa','aula','esquecido','pistaCozinha','pistaLivro','pistaEngrenagem','torneio','torreAberta','fimT1']}
    await save(pg,extra={'vitorias':V,'xp':3000},H={'saga':'academia','tela':'ac_patio','x':120,'y':146,'flags':F,'missoes':{},'casa':'bruma'})
    async def falas(op=0,foto=None):
      n=0;t=[]
      for _ in range(300):
        if 'duelo' in pg.url: return 'duelo',t
        try:
          if await pg.locator('#dlgOps button').count():
            if foto: await pg.screenshot(path=S+foto+'_op.png')
            l=await pg.locator('#dlgOps button').all_inner_texts(); t.append(l); await pg.click(f'#dlgOps button >> nth={op if l[0].startswith("Duelar com") else 0}')
          elif await pg.locator('#dlg.on').count():
            if foto and n%2==0 and n<14: await asyncio.sleep(.35); await pg.screenshot(path=S+f'{foto}{n//2}.png')
            n+=1; await pg.click('#dlgBox')
          else:
            await asyncio.sleep(.2)
            if not await pg.locator('#dlg.on').count() and 'duelo' not in pg.url: return '',t
        except Exception: pass
        await asyncio.sleep(.02)
      return 'preso',t
    async def abre():
      await pg.goto(B+'/partes/historia.html'); await asyncio.sleep(.6)
      if await pg.locator('#titulo.on').count(): await pg.click('#menuTitulo button >> nth=0'); await asyncio.sleep(.6)
    async def ir(t,x,y): await pg.evaluate("([t,x,y])=>{const s=JSON.parse(localStorage['ygo-goat-save-v1']);Object.assign(s.historia,{tela:t,x,y});s.salvo=Date.now();localStorage['ygo-goat-save-v1']=JSON.stringify(s)}",[t,x,y]); await abre()
    async def falar(t,x,y,op=0,foto=None): 
      await ir(t,x,y); 
      if foto: await pg.screenshot(path=S+foto+'_mapa.png')
      a=await pg.inner_text('#acao')
      if a=='Ação': print('NADA PERTO',t,x,y); return '',[]
      await pg.click('#acao'); return await falas(op,foto)
    async def vencer(): await asyncio.sleep(.3); await pg.evaluate("()=>{const s=JSON.parse(localStorage['ygo-goat-save-v1']),d=s.historia.duelo;s.vitorias[d.op]=(s.vitorias[d.op]||0)+1;s.salvo=Date.now();localStorage['ygo-goat-save-v1']=JSON.stringify(s)}"); await pg.goto(B+'/partes/historia.html'); await asyncio.sleep(1); return await falas()
    est=lambda: pg.evaluate("()=>{const s=JSON.parse(localStorage['ygo-goat-save-v1']);return JSON.stringify([s.historia.missoes,s.moedas,s.historia.flags.inter,Object.keys(s.vitorias).filter(k=>/jaden|syrus|alexis|bastion|chazz/.test(k)).map(k=>k+s.vitorias[k])])}")
    await abre(); print('chegada',(await falas(foto='cheg'))[0],await est())
    J=('ac_refeitorio',91,88); A=('ac_sala',169,86); C=('ac_jardim',135,116)
    print(await falar(*J,foto='jad'))                       # aceita a missão
    for op in (1,0): r=await falar(*J,op=op,foto='jd%d'%op); print(r[0],pg.url[-45:]); await vencer()
    await falar(*J); print('inter',await est())
    await falar(*A,foto='ale')
    for t,x,y in [('ac_portao',140,92),('ac_quarto',112,72),('ac_sala',206,84)]: await falar(t,x,y)
    await falar(*A); print('conta',await est())
    for op in (0,1): r=await falar(*A,op=op); print(r[0],pg.url[-45:]); await vencer()
    await falar(*C,foto='cha')
    for t,x,y in [('ac_patio',212,150),('ac_ferrugem',224,151),('ac_biblioteca',60,130)]: await falar(t,x,y)
    await falar(*C); print('ojama',await est())
    r=await falar(*C); print(r[0],pg.url[-45:]); await vencer()
    await falar(*J); print('oferta',await est()); r=await falar(*J); print(r[0]); 
    if r[0]!='duelo': r=await falar(*J); print(r[0],await est())
    await vencer(); print('final',await est())
    await ir(*A); await pg.click('#acao'); pr=0
    for _ in range(200):
      if 'duelo' in pg.url: break
      try:
        if await pg.locator('#dlgOps button').count(): await pg.click('#dlgOps button >> nth=%d'%(1 if pr==0 else 0)); pr+=1
        else: await pg.click('#dlgBox',timeout=500)
      except Exception: pass
      await asyncio.sleep(.05)
    print('recusou a Penumbra e duelou:',pg.url[-40:],await est()); await vencer()
    r=await falar(*C); await pg.wait_for_selector('#vs',timeout=9000); await asyncio.sleep(1.5); await pg.screenshot(path=S+'vs.png'); await pg.click('#vs'); await pg.wait_for_selector('#hand .h',timeout=30000); await asyncio.sleep(2); await pg.screenshot(path=S+'duelo.png')
    print('ERROS',er); await b.close()
asyncio.run(main())
