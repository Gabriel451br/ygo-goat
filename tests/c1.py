from lib import *
S='/home/claude/w/c_'
import sys
async def dlg(pg,n=60):
    for _ in range(n):
        if not await pg.evaluate("document.getElementById('dlg').classList.contains('on') && !document.querySelector('#dlgOps button')"): return
        await pg.evaluate("document.getElementById('dlg').click()"); await asyncio.sleep(.06)
async def fecha(pg): await pg.evaluate("document.getElementById('sheet').classList.remove('on')")
async def main():
  async with async_playwright() as p:
    b=await browser(p); pg,er=await pagina(b)
    await save(pg,extra={'vitorias':{'lia':3,'kenji':5,'bruto':1,'yugi':2},'xp':5000,'moedas':9000},H={'missoes':{'fliperama':'ativa'},'tela':'rua','x':130,'y':120})
    await pg.goto(B+'/partes/historia.html'); await asyncio.sleep(.7); await pg.click('#menuTitulo button >> nth=0'); await asyncio.sleep(1)
    # direcional
    box=await pg.locator('#pad').bounding_box(); x0=await pg.evaluate("JSON.parse(localStorage['ygo-goat-save-v1']).historia.x")
    await pg.mouse.move(box['x']+56,box['y']+56); await pg.mouse.down(); await pg.mouse.move(box['x']+92,box['y']+50); await asyncio.sleep(.35); await pg.screenshot(path=S+'0.png'); await pg.mouse.up()
    print('andou',x0,await pg.evaluate("JSON.parse(localStorage['ygo-goat-save-v1']).historia.x"), await pg.inner_text('#acao'), await pg.is_enabled('#acao'))
    # loja por nome
    await pg.click('#dock button >> text=Loja'); await pg.click('[data-lj=b]'); await pg.fill('#bq','elfa'); await asyncio.sleep(.3); await pg.screenshot(path=S+'1.png')
    await pg.click('[data-ds] >> nth=0'); b0=pg.locator('[data-bc]:not(:disabled)').first; await b0.click(); await b0.click(); await asyncio.sleep(.3); print('desejo/moedas', await pg.evaluate("(()=>{const s=JSON.parse(localStorage['ygo-goat-save-v1']);return [s.desejos,s.moedas]})()"))
    await pg.click('[data-lj=v]'); await asyncio.sleep(.2); print(await pg.inner_text('.cx')); await pg.click('[data-lj=p]'); await pg.click('[data-p] >> nth=0'); await pg.click('#compra'); await asyncio.sleep(.2); await pg.click('.bPula'); await asyncio.sleep(.8); await pg.screenshot(path=S+'2.png'); await pg.click('[data-r=loja]'); await fecha(pg)
    # conversa com Kenji -> provação
    await pg.evaluate("document.getElementById('acao').click()"); await asyncio.sleep(.5); await pg.screenshot(path=S+'3.png'); await dlg(pg); print('provacao?', await pg.inner_text('#dlgTxt'))
    await pg.click('#dlgOps button >> nth=1'); await asyncio.sleep(.2)
    # troca com Lia
    await pg.evaluate("()=>{const s=JSON.parse(localStorage['ygo-goat-save-v1']);s.historia.tela='fonte';s.historia.x=88;s.historia.y=122;for(const k of Object.keys(s.colecao))s.colecao[k]+=3;localStorage['ygo-goat-save-v1']=JSON.stringify(s)}"); await pg.goto(B+'/partes/historia.html'); await asyncio.sleep(.7); await pg.click('#menuTitulo button >> nth=0'); await asyncio.sleep(1)
    await pg.evaluate("document.getElementById('acao').click()"); await asyncio.sleep(.4); await dlg(pg); 
    if 'Encomenda' in await pg.inner_text('#dlgTxt'): await pg.click('#dlgOps button >> nth=1')
    print(await pg.inner_text('#dlgOps')); await pg.click('#dlgOps button >> text=Trocar'); await asyncio.sleep(.3)
    for i in range(40):
        if await pg.is_enabled('#tOk'): break
        await pg.evaluate("(i)=>{const l=[...document.querySelectorAll('[data-mi]')].filter(b=>!b.classList.contains('on'));l[0]?.click()}",i)
    await pg.screenshot(path=S+'4.png'); print('troca',await pg.is_enabled('#tOk')); await pg.click('#tOk'); await asyncio.sleep(.3); print(await pg.inner_text('#toast')); await fecha(pg)
    # treino com 7h
    await pg.evaluate("()=>{const s=JSON.parse(localStorage['ygo-goat-save-v1']);s.treino={desde:Date.now()-7*3600e3,rival:'lia'};localStorage['ygo-goat-save-v1']=JSON.stringify(s)}"); await pg.goto(B+'/partes/historia.html'); await asyncio.sleep(.7); await pg.click('#menuTitulo button >> nth=0'); await asyncio.sleep(1); await pg.click('[data-treino] >> nth=0'); await asyncio.sleep(.2); await pg.click('#trCol'); await asyncio.sleep(.5); await pg.screenshot(path=S+'5.png'); print(await pg.inner_text('#panel'))
    # duelo livre
    await pg.evaluate("()=>{const s=JSON.parse(localStorage['ygo-goat-save-v1']);s.maestriaOp={lia:1};localStorage['ygo-goat-save-v1']=JSON.stringify(s)}")
    await pg.goto(B+'/partes/jogo.html?tab=duelistas'); await asyncio.sleep(.8); await pg.click('[data-sel=lia]'); await pg.click('[data-dif="1"]'); await asyncio.sleep(.2); await pg.screenshot(path=S+'6.png'); await pg.click('[data-tab=deck]'); await asyncio.sleep(.4); await pg.screenshot(path=S+'7.png')
    # provação: vence por cenário acelerado (desistência do rival)
    await pg.evaluate("()=>{const s=JSON.parse(localStorage['ygo-goat-save-v1']);s.historia.tela='rua';s.historia.duelo={op:'kenji',antes:{v:5,d:0},prova:'fliperama'};localStorage['ygo-goat-save-v1']=JSON.stringify(s)}")
    await pg.add_init_script("{const P=Worker.prototype.postMessage;Worker.prototype.postMessage=function(d){window.__w=this;return P.call(this,d)}}")
    await pg.goto(B+'/partes/duelo.html?op=kenji&volta=historia&dif=1&prova=fliperama'); await pg.wait_for_selector('#hand .h',timeout=60000); await asyncio.sleep(4); print('LP rival', await pg.inner_text('#lp1')); await pg.evaluate("window.__w.postMessage({type:'desistir',quem:1})"); await asyncio.sleep(.9); await pg.screenshot(path=S+'8.png'); await pg.wait_for_selector('#sheet.on',timeout=30000); await asyncio.sleep(.6); await pg.screenshot(path=S+'9.png'); await pg.click('#panel a.btn.pri'); await asyncio.sleep(2); await pg.screenshot(path=S+'10.png'); await dlg(pg); await asyncio.sleep(.3)
    print(await pg.evaluate("(()=>{const s=JSON.parse(localStorage['ygo-goat-save-v1']);return [s.arquetipos,s.decks.map(d=>d.nome+d.main.length),s.provas,s.historia.missoes,s.maestriaOp]})()"))
    print('ERROS',er); await b.close()
  from PIL import Image
  W=Image.new('RGB',(6*395,2*785))
  for i in range(11): W.paste(Image.open(S+f'{i}.png').convert('RGB'),((i%6)*395,(i//6)*785))
  W.resize((W.width*3//4,W.height*3//4)).save('/home/claude/w/m.png')
asyncio.run(main())
