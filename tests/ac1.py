# Academia Meridiano do começo ao fim: escolha da história, exame, cada passo, fim, renascer e voltar ao clássico
from lib import *
S='/home/claude/w/ac/'; import os; os.makedirs(S,exist_ok=True)

async def main():
  async with async_playwright() as p:
    b=await browser(p); pg,er=await pagina(b); n=0
    async def foto(nome):
      await pg.screenshot(path=f'{S}{nome}.png')
    async def ler(): return await pg.evaluate("()=>{const s=JSON.parse(localStorage['ygo-goat-save-v1']||'null');return s?{h:s.historia,vit:s.vitorias,antes:s.vitAntes,ren:s.renasc,jor:Object.keys(s.jornadas||{}),cartas:Object.values(s.colecao).reduce((a,b)=>a+b,0),decks:s.decks.length,xp:s.xp,moedas:s.moedas,loja:s.loja}:{h:JSON.parse(localStorage['ygo-goat-novo']||'null')}}")
    async def falas(opc=0,ver=False):
      t=[]
      for _ in range(400):
        if 'duelo' in pg.url: return t
        try:
          if await pg.locator('#dlgOps button').count(): t.append('? '+await pg.inner_text('#dlgTxt')); await pg.click(f'#dlgOps button >> nth={opc}')
          elif await pg.locator('#dlg.on').count():
            x=await pg.inner_text('#dlgTxt'); await pg.click('#dlgBox')
            if not t or not t[-1].startswith(x[:8]): t.append(x)
          elif await pg.locator('.st').count() and await pg.locator('#sheet.on').count(): await foto('starter'); await pg.click('.st >> nth=1')
          else:
            await asyncio.sleep(.25)
            if not await pg.locator('#dlg.on').count() and not await pg.locator('#sheet.on .st').count() and 'duelo' not in pg.url: return t
        except Exception: pass
        await asyncio.sleep(.03)
      print('FALAS SEM FIM',t[-3:]); return t
    async def abrir_mapa():
      await pg.goto(B+'/partes/historia.html'); await pg.wait_for_selector('#menuTitulo button, #mundo.on',timeout=9000,state='attached'); await asyncio.sleep(.5)
      if await pg.locator('#titulo.on').count(): await pg.click('#menuTitulo button >> nth=0'); await asyncio.sleep(.6)
    async def por(tela,x,y): await pg.evaluate("([t,x,y])=>{const s=JSON.parse(localStorage['ygo-goat-save-v1']||'null'),h=s?s.historia:JSON.parse(localStorage['ygo-goat-novo']);h.tela=t;h.x=x;h.y=y;if(s){s.salvo=Date.now();localStorage['ygo-goat-save-v1']=JSON.stringify(s)}else localStorage['ygo-goat-novo']=JSON.stringify(h)}",[tela,x,y])
    async def vencer(ganha=True):
      await asyncio.sleep(.3); await pg.evaluate("(g)=>{const s=JSON.parse(localStorage['ygo-goat-save-v1']),id=s.historia.duelo.op;const m=g?s.vitorias:s.derrotas;m[id]=(m[id]||0)+1;s.salvo=Date.now();localStorage['ygo-goat-save-v1']=JSON.stringify(s)}",ganha); await abrir_mapa()
    onde="""async()=>{const A=await import('/js/academia.js');const s=JSON.parse(localStorage['ygo-goat-save-v1']||'null'),H=s?s.historia:JSON.parse(localStorage['ygo-goat-novo']),c={save:s,H},p=A.passoAc(s,H);let alvo=p==='primeiros'?(s.vitorias.ac_teo?'livia':'teo'):A.ALVO[p];const r=[];for(const [t,l] of Object.entries(A.NPCS_AC))for(const n of l)if((!n.se||n.se(c))){if(n.id===alvo)r.push([t,n.x,n.y]);if(p==='horas'&&n.gen)r.push([t,n.x,n.y])}
      if(p==='pistas')for(const [t,l] of Object.entries(A.TELAS_AC))for(const o of l.obj)if((o.flag||'').startsWith('pista')&&!H.flags[o.flag])r.push([t,o.x,o.y]);return {p,h:A.horas(s,H),r,obj:A.objetivoAc(s,H)}}"""
    # novo jogo pela tela
    await pg.goto(B+'/partes/historia.html'); await asyncio.sleep(.8); await pg.click('#menuTitulo button >> text=Jogar sem conta'); await asyncio.sleep(.5); await foto('escolha'); await pg.click('[data-sg=academia]'); await asyncio.sleep(.6); await pg.fill('#nome','Gabriel'); await pg.click('#pronto'); await asyncio.sleep(1.4); await foto('chegada'); print(await falas()); await foto('portao')
    seq=[]; guard=0
    while guard<40:
      guard+=1; o=await pg.evaluate(onde); print(guard,o['p'],o['h'],o['r'][:1],'|',o['obj'][:70])
      if o['p']=='fim': break
      if not o['r']: print('SEM ALVO'); break
      t,x,y=o['r'][0]; await por(t,x+17,y+2); await abrir_mapa(); await asyncio.sleep(.2); await foto(f"p{guard:02d}_{o['p']}")
      a=await pg.inner_text('#acao')
      if a=='Ação': print('   sem ação perto'); break
      await pg.click('#acao'); t=await falas(); print('   ',len(t),'falas; última:',(t or ['-'])[-1][:90])
      if 'duelo' in pg.url:
        if o['p']=='bento' and 'perdeu' not in seq: seq.append('perdeu'); await vencer(False); await falas(); continue
        await vencer(); await asyncio.sleep(.3); await foto(f"v{guard:02d}_{o['p']}"); t=await falas(); print('    depois:',len(t),(t or ['-'])[-1][:90])
    s=await ler(); print('fim',{k:s[k] for k in s if k!='h'},s['h']['casa'],s['h']['tela'])
    await por('ac_bruma',120,130); await abrir_mapa(); await foto('bruma')
    await pg.click('#dock button >> text=Mais'); await asyncio.sleep(.4); await foto('mais'); await pg.click('#mHist'); await asyncio.sleep(.5); await foto('historias'); antes=await ler()
    await pg.click('[data-rn=academia]'); await asyncio.sleep(.3); await foto('renascer'); await pg.click('#rnSim'); await asyncio.sleep(.6); t=await falas(); d=await ler(); print('renasceu',d['ren'],d['antes'],d['vit'],'cartas',antes['cartas'],d['cartas'],'decks',antes['decks'],d['decks'],'xp',antes['xp']==d['xp'],'loja',d['loja'],d['h']['flags'])
    # vai para o clássico com as mesmas cartas e volta
    await pg.click('#dock button >> text=Mais'); await asyncio.sleep(.3); await pg.click('#mHist'); await asyncio.sleep(.3); await pg.click('[data-ir=classico]'); await asyncio.sleep(.6); t=await falas(); await foto('classico'); d=await ler(); print('classico',d['h']['saga'],d['h']['tela'],d['jor'],d['cartas'],t[:1])
    await pg.click('#dock button >> text=Mais'); await asyncio.sleep(.3); await pg.click('#mHist'); await asyncio.sleep(.3); await foto('historias2'); await pg.click('[data-ir=academia]'); await asyncio.sleep(.6); d=await ler(); print('volta',d['h']['saga'],d['h']['tela'],d['jor'])
    print('ERROS',er); await b.close()
asyncio.run(main())
