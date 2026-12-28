# página única: a janela nunca navega, o deck editado vale no duelo e tela velha não grava por cima
from lib import *
async def main():
  async with async_playwright() as p:
    b=await browser(p); pg,er=await pagina(b); await save(pg); nav=[]; pops=[]
    pg.context.on('page',lambda x:pops.append(x.url)); 
    await pg.goto(B+'/historia.html'); pg.on('framenavigated',lambda f:nav.append(('TOPO ' if f==pg.main_frame else 'parte ')+f.url.replace(B,'')))
    async def fr():
      for _ in range(60):
        f=[x for x in pg.frames if x!=pg.main_frame]
        if f and f[0].url!='about:blank': return f[0]
        await asyncio.sleep(.1)
    async def ate(t):
      for _ in range(80):
        f=await fr()
        if t in f.url: return f
        await asyncio.sleep(.1)
      raise Exception('nao chegou '+t+' '+f.url)
    f=await ate('historia'); await f.click('#menuTitulo button >> nth=0'); await asyncio.sleep(1); await f.click('#dock button >> text=Deck')
    f=await ate('jogo'); await f.wait_for_selector('.db')
    antes=await f.evaluate("JSON.parse(localStorage['ygo-goat-save-v1']).deck.main.length")
    await f.click('#dbDeck .cc >> nth=0'); await f.click('#fxMenos')
    await f.click('#dbCol .cc:not(.cheia):not(.nao) >> nth=1'); alvo=await f.evaluate("+document.querySelector('.cc.sel').dataset.id"); await f.click('#fxMais'); print('editado',antes,await f.inner_text('#dbStatus'),alvo)
    await pg.screenshot(path='/home/claude/w/n0.png')
    ed=await f.evaluate("JSON.parse(localStorage['ygo-goat-save-v1']).deck.main")
    await f.click('text=Mapa'); f=await ate('historia'); await f.click('#menuTitulo button >> nth=0'); await asyncio.sleep(1); print('mapa: mantém edicao', ed==await f.evaluate("JSON.parse(localStorage['ygo-goat-save-v1']).deck.main"))
    # duelo de verdade: que deck chega ao motor?
    await f.evaluate("ir('/duelo.html?op=lia&volta=historia')"); 
    f=await ate('duelo'); await f.evaluate("(()=>{const o=Worker.prototype.postMessage;Worker.prototype.postMessage=function(m){if(m&&m.type==='start')window.__d=m.deck0.main;return o.apply(this,arguments)}})()")
    for _ in range(80):
      d=await f.evaluate("window.__d")
      if d: break
      if await f.locator('#vs.on').count(): await f.evaluate("document.getElementById('vs').onclick?.()")
      await asyncio.sleep(.2)
    print('duelo usa a edicao:', d==ed); await asyncio.sleep(4); await pg.screenshot(path='/home/claude/w/n1.png')
    await pg.reload(); f=await ate('duelo'); print('recarregar fica em',f.url.replace(B,''))
    print('nav',nav); print('janelas novas',pops)
    # tela velha: outra janela altera o save; a antiga nao pode gravar por cima
    v=await pg.context.new_page(); await v.goto(B+'/partes/jogo.html?tab=deck'); await v.wait_for_selector('.db')
    w=await pg.context.new_page(); await w.goto(B+'/partes/jogo.html?tab=deck'); await w.wait_for_selector('.db'); await w.evaluate("(()=>{window.addEventListener=()=>{}})()")
    await v.click('#dbDecks'); await v.click('[data-op="0"]'); await v.fill('#nomeDeck','NOVO NOME'); await v.click('#odNome'); await asyncio.sleep(1.2)
    print('outra janela mostra', await w.inner_text('#dbNome')); print('guardado',await v.evaluate("JSON.parse(localStorage['ygo-goat-save-v1']).deck.nome"))
    # direto: gravar com memoria velha
    print('gravacao velha recusada', await v.evaluate("""async()=>{const m=await import('/js/save.js?x=1');const s=m.carregar();const g=JSON.parse(localStorage['ygo-goat-save-v1']);g.salvo+=5;g.moedas=777;localStorage['ygo-goat-save-v1']=JSON.stringify(g);let velho=0;m.vigiar(()=>velho++);s.moedas=1;const r=m.salvar(s);return [r,velho,JSON.parse(localStorage['ygo-goat-save-v1']).moedas]}"""))
    print(er); await b.close()
asyncio.run(main())
