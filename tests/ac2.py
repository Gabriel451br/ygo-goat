# Academia: andar de verdade por todas as portas, desviar de obstáculos, missões extras e duelo de verdade pela casca
from lib import *
async def main():
  async with async_playwright() as p:
    b=await browser(p); pg,er=await pagina(b)
    V={k:1 for k in ['ac_exame','ac_teo','ac_livia','ac_simao','ac_bento','ac_bia','ac_otto','ac_nara','ac_sombra','ac_elias']}
    F={k:True for k in ['starter','lojaVista','casa','aula','esquecido','pistaCozinha','pistaLivro','pistaEngrenagem','torneio','torreAberta','fimT1']}
    await save(pg,extra={'vitorias':V,'xp':3000},H={'saga':'academia','tela':'ac_portao','x':120,'y':140,'flags':F,'missoes':{},'casa':'bruma'})
    await pg.goto(B+'/partes/historia.html'); await asyncio.sleep(.8); await pg.click('#menuTitulo button >> nth=0'); await asyncio.sleep(.8)
    H=lambda: pg.evaluate("()=>{const h=JSON.parse(localStorage['ygo-goat-save-v1']).historia;return [h.tela,Math.round(h.x),Math.round(h.y)]}")
    T=await pg.evaluate("async()=>{const A=await import('/js/academia.js');return Object.fromEntries(Object.entries(A.TELAS_AC).map(([k,v])=>[k,v.saidas.map(s=>s.para)]))}")
    ok=[];falha=[]
    async def ir_para(dest):
      n=await pg.evaluate("async(d)=>{const D=await import('/js/historia-dados.js'),A=await import('/js/academia.js');const h=JSON.parse(localStorage['ygo-goat-save-v1']).historia;const s=A.TELAS_AC[h.tela].saidas.findIndex(s=>s.para===d);document.querySelectorAll('.saida')[s].click();return s}",dest)
      for _ in range(80):
        await asyncio.sleep(.1)
        if (await H())[0]==dest: return True
      return False
    # caminho que passa por todas as saídas (busca em largura a partir da tela atual)
    todas={(a,d) for a,l in T.items() for d in l}; feitas=set()
    while todas-feitas:
      at=(await H())[0]; fila=[[at]]; vis={at}; cam=None
      while fila:
        c=fila.pop(0)
        r=next(((c[-1],d) for d in T[c[-1]] if (c[-1],d) not in feitas),None)
        if r: cam=c+[r[1]]; break
        for d in T[c[-1]]:
          if d not in vis: vis.add(d); fila.append(c+[d])
      if not cam: break
      for a,d in zip(cam,cam[1:]):
        r=await ir_para(d); feitas.add((a,d)); (ok if r else falha).append((a,d))
        if not r: print('PRESO',a,d,await H()); break
      if falha: break
    print('saídas ok',len(ok),'de',len(todas),'falhas',falha)
    # objetos alcançáveis: anda até cada um e confere a distância final
    r=await pg.evaluate("""async()=>{const A=await import('/js/academia.js');const out=[];for(const [t,l] of Object.entries(A.TELAS_AC))for(const o of l.obj){const e=l.espaco||[6,28,234,154];let x=Math.min(Math.max(o.x,e[0]),e[2]),y=Math.min(Math.max(o.y+8,e[1]),e[3]);for(const b of l.bloq||[]){if(b.r){const [a,c,d,f]=b.r;if(x>a&&x<d&&y>c&&y<f){const m=Math.min(x-a,d-x,y-c,f-y);if(m===f-y)y=f;else if(m===y-c)y=c;else if(m===x-a)x=a;else x=d}}else{const dx=(x-b.x)/b.rx,dy=(y-b.y)/b.ry,q=Math.hypot(dx,dy);if(q<1){x=b.x+dx/(q||1)*b.rx;y=b.y+dy/(q||1)*b.ry}}}const d=Math.hypot(x-o.x,y-o.y);if(d>23)out.push([t,o.id,Math.round(d)])}return out}"""); print('objetos longe demais:',r)
    # missões extras: falar, cumprir, entregar
    async def falas():
      for _ in range(300):
        try:
          if 'duelo' in pg.url: return 'duelo'
          if await pg.locator('#dlgOps button').count(): await pg.click('#dlgOps button >> nth=0')
          elif await pg.locator('#dlg.on').count(): await pg.click('#dlgBox')
          else:
            await asyncio.sleep(.2)
            if not await pg.locator('#dlg.on').count() and 'duelo' not in pg.url: return ''
        except Exception: pass
        await asyncio.sleep(.02)
    async def falar_com(t,x,y,extra='s=>s'):
      await pg.evaluate("([t,x,y,f])=>{const s=JSON.parse(localStorage['ygo-goat-save-v1']);Object.assign(s.historia,{tela:t,x,y});eval(f)(s);s.salvo=Date.now();localStorage['ygo-goat-save-v1']=JSON.stringify(s)}",[t,x,y,extra]); await pg.goto(B+'/partes/historia.html'); await asyncio.sleep(.6)
      if await pg.locator('#titulo.on').count(): await pg.click('#menuTitulo button >> nth=0'); await asyncio.sleep(.5)
      await pg.click('#acao'); return await falas()
    est=lambda: pg.evaluate("()=>{const s=JSON.parse(localStorage['ygo-goat-save-v1']);return JSON.stringify([s.historia.missoes,s.moedas,s.arquetipos,s.decks.length])}")
    async def vencer(op): 
      await asyncio.sleep(.3); await pg.evaluate("()=>{const s=JSON.parse(localStorage['ygo-goat-save-v1']),d=s.historia.duelo;s.vitorias[d.op]=(s.vitorias[d.op]||0)+1;if(d.prova)s.provas[d.prova]=true;s.salvo=Date.now();localStorage['ygo-goat-save-v1']=JSON.stringify(s)}"); await pg.goto(B+'/partes/historia.html'); await asyncio.sleep(1); await falas()
    await falar_com('ac_refeitorio',193,78); 
    for t,x,y in [('ac_patio',176,150),('ac_ferrugem',66,150),('ac_jardim',72,145)]: await falar_com(t,x,y)
    await falar_com('ac_refeitorio',193,78); print('cozinha',await est())
    await falar_com('ac_bruma',113,114); await falar_com('ac_refeitorio',193,78); await falar_com('ac_bruma',113,114); print('livro',await est())
    await falar_com('ac_patio',87,114); await falar_com('ac_jardim',60,132); await falar_com('ac_patio',87,114); print('gato',await est())
    await falar_com('ac_patio',87,114)
    for k in range(4):
      r=await falar_com('ac_patio',87,114)
      if r=='duelo': print('  duelo',pg.url[-60:]); await vencer('')
    print('noturno',await est())
    await falar_com('ac_arena',163,84); r=await falar_com('ac_arena',163,84); print('  ',r,pg.url[-40:]); await vencer(''); print('diretor',await est())
    await pg.goto(B+'/partes/jogo.html?tab=duelistas'); await asyncio.sleep(.8); await pg.click('[data-era="3"]'); await asyncio.sleep(.4); await pg.screenshot(path='/home/claude/w/ac/livre.png')
    # duelo de verdade pela casca
    await pg.goto(B+'/personagens.html'); await pg.evaluate("()=>{const s=JSON.parse(localStorage['ygo-goat-save-v1']);Object.assign(s.historia,{tela:'ac_arena',x:65,y:122});delete s.historia.duelo;s.renasc={academia:1};s.salvo=Date.now();localStorage['ygo-goat-save-v1']=JSON.stringify(s)}"); await pg.goto(B+'/historia.html'); await asyncio.sleep(1.8)
    fr=lambda:[f for f in pg.frames if f!=pg.main_frame][0]
    await fr().click('#menuTitulo button >> nth=0'); await asyncio.sleep(1); await fr().click('#acao'); await asyncio.sleep(.5); await pg.screenshot(path='/home/claude/w/ac/revanche.png'); await fr().click('#dlgOps button >> nth=0'); await asyncio.sleep(2); await pg.screenshot(path='/home/claude/w/ac/vs.png'); await fr().click('#vs'); await fr().wait_for_selector('#hand .h',timeout=30000); await asyncio.sleep(4); await pg.screenshot(path='/home/claude/w/ac/duelo.png'); print('duelo real',fr().url[-70:])
    print('ERROS',er); await b.close()
asyncio.run(main())
