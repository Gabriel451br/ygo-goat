# abertura de booster e lupa em todas as telas
from lib import *
import urllib.parse
async def main():
  async with async_playwright() as p:
    b=await browser(p); pg,er=await pagina(b); k=0
    async def shot(d=.3):
      nonlocal k; await asyncio.sleep(d); await pg.screenshot(path=f'/home/claude/w/q{k}.png'); k+=1
    async def lupa(): return (await pg.inner_text('#lupa h3')) if await pg.locator('#lupa.on').count() else None
    async def segura(sel,i=0):
      bx=await pg.locator(sel).nth(i).bounding_box(); await pg.mouse.move(bx['x']+bx['width']/2,bx['y']+bx['height']*.4); await pg.mouse.down(); await asyncio.sleep(.55); await pg.mouse.up(); await asyncio.sleep(.15)
    async def canto(sel,i=0):
      bx=await pg.locator(sel).nth(i).bounding_box(); await pg.mouse.click(bx['x']+bx['width']-8,bx['y']+bx['height']-8); await asyncio.sleep(.2)
    await save(pg,extra={'moedas':9000}); await pg.goto(B+'/partes/historia.html'); await asyncio.sleep(.7); await pg.click('#menuTitulo button >> nth=0'); await asyncio.sleep(.8)
    await pg.evaluate("(()=>{const r=Math.random;let n=0;window.__f=()=>{Math.random=()=>{n++;return n===1?0.01:r()}}})()")
    await pg.click('#dock button >> text=Loja'); await pg.click('.pack >> nth=0'); await pg.click('.mini [data-lupa] >> nth=2'); print('conteudo do pacote:',await lupa()); await shot(); await pg.click('[data-lp="1"]'); print('proxima:',await lupa(), await pg.inner_text('.lpB span')); await pg.click('#fecharCarta'); print('painel continua:',await pg.is_visible('#compra'))
    m0=await pg.evaluate("JSON.parse(localStorage['ygo-goat-save-v1']).moedas"); await pg.evaluate("__f()"); await pg.click('#compra'); await shot(.7)
    s=await pg.evaluate("(()=>{const s=JSON.parse(localStorage['ygo-goat-save-v1']);return [s.moedas,Object.values(s.colecao).reduce((a,b)=>a+b,0)]})()"); print('pagou',m0-s[0],'salvas antes de abrir',s[1])
    bx=await pg.locator('.bPac').bounding_box(); await pg.mouse.move(bx['x']+10,bx['y']+30); await pg.mouse.down(); await pg.mouse.move(bx['x']+90,bx['y']+30,steps=4); await shot(.05); await pg.mouse.move(bx['x']+200,bx['y']+30,steps=4); await pg.mouse.up(); await shot(.18)
    await pg.wait_for_selector('.fase2'); await shot(.4)
    for i in range(9):
      if i==8: await shot(.5)
      await pg.click('.bPalco'); await pg.wait_for_selector('.bCarta.virou'); await asyncio.sleep(.75)
      if i==0: await shot(.1); await segura('.bCarta.virou .bF'); print('segurar na abertura:',await lupa()); await pg.click('#fecharCarta'); print('ainda na mesma carta:',await pg.locator('.bCarta.virou').count())
      if i==8: await shot(.4)
      await pg.click('.bPalco'); await asyncio.sleep(.35)
    await pg.wait_for_selector('.fase3'); await shot(.8); await pg.click('.bM >> nth=0'); print('resumo:',await lupa()); await pg.click('#fecharCarta')
    await pg.click('[data-r=cinco]'); await shot(.6); await pg.click('.bPac',force=True); await pg.wait_for_selector('.fase2'); await pg.click('.bPula'); await shot(.9); print('45:',await pg.inner_text('.bRes')); await pg.click('[data-r=loja]'); await asyncio.sleep(.3)
    await pg.click('[data-lj=b]'); await pg.fill('#bq','dragao'); await asyncio.sleep(.2); await pg.click('#bl .carta >> nth=0'); print('busca:',await lupa()); await pg.click('#fecharCarta'); print('busca mantida:',await pg.input_value('#bq'))
    await pg.click('[data-lj=v]'); await asyncio.sleep(.2)
    if await pg.locator('.linhaC .carta').count(): await pg.click('.linhaC .carta >> nth=0'); print('venda:',await lupa()); await pg.click('#fecharCarta')
    await pg.click('#sairLoja'); await pg.click('#dock button >> text=Duelista'); await pg.click('.lk >> nth=0'); print('trilha:',await lupa()); await pg.click('#fecharCarta'); await pg.evaluate("document.getElementById('sheet').classList.remove('on')")
    await pg.click('#dock button >> text=Missões'); n=await pg.locator('.mis .lk').count(); 
    if n: await pg.click('.mis .lk >> nth=0'); print('missoes:',n,await lupa()); await pg.click('#fecharCarta')
    # troca
    src=await pg.content(); await pg.context.route('**/partes/historia.html',lambda r:hook(r)); 
    async def hook(r):
      x=await r.fetch(); t=await x.text(); await r.fulfill(response=x,body=t.replace("/* ---------- treino passivo ---------- */","window.__troca=painelTroca;window.__st=escolherStarter;window.__fala=falar;window.__pid=porNome;"))
    await pg.goto(B+'/partes/historia.html'); await asyncio.sleep(.7); await pg.click('#menuTitulo button >> nth=0'); await asyncio.sleep(.6); await pg.evaluate("__troca('lia')"); await shot(.3)
    alvo=await pg.locator('.of .on').count(); await canto('.of .carta',1); print('troca, lupa no canto:',await lupa(),'| selecao nao mudou:',await pg.locator('.of button').nth(0).get_attribute('class')); await pg.click('#fecharCarta'); await segura('.esc .carta',0); print('minhas, segurar:',await lupa(),'| ofereceu:',await pg.locator('.esc .on').count()); await pg.click('#fecharCarta'); await pg.click('.esc button >> nth=0'); print('toque oferece:',await pg.locator('.esc .on').count())
    await pg.evaluate("document.getElementById('sheet').classList.remove('on')"); await pg.evaluate("void __fala([{t:'Você encontrou a carta X! Toque nela para ler.',carta:__pid.get('Summoned Skull')}])"); await shot(.6); await pg.click('.dlgC'); print('dialogo:',await lupa()); await pg.click('#fecharCarta'); await pg.click('#dlgBox'); await pg.click('#dlgBox')
    await pg.evaluate("document.getElementById('dlg').classList.remove('on');__st()"); await shot(.3); await pg.click('[data-vst] >> nth=1'); print('deck inicial:',await lupa(),await pg.inner_text('.lpB span')); await pg.click('#fecharCarta')
    # duelo
    cen={'0':{'hand':[17375316],'mz':[[70781052,1]],'sz':[[53129443,10]]},'1':{'mz':[[70781052,1]]}}
    await pg.goto(B+'/partes/duelo.html?cenario='+urllib.parse.quote(json.dumps(cen))); await pg.wait_for_selector('#hand .h.act',timeout=30000); await asyncio.sleep(2.5)
    await segura('#hand .h .card',0); print('mao, segurar:',await lupa(),await pg.inner_text('.lpB')); await pg.click('#fecharCarta'); print('sem menu aberto:',await pg.locator('#ctx.on').count()); await segura('.z .card:not(.back)',0); print('campo rival:',await lupa()); await shot(.1); await pg.click('#fecharCarta')
    i=await pg.evaluate("[...document.querySelectorAll('#hand .h')].findIndex(h=>h.outerHTML.includes('17375316'))"); await pg.locator('#hand .h').nth(i).click(); await asyncio.sleep(.2); await pg.locator('#ctx .btn >> text=/Ativar/').click(); await asyncio.sleep(2.2)
    if await pg.locator('#panel [data-n]').count(): await pg.click('#panel [data-n]'); await asyncio.sleep(1.5)
    await canto('#panel .pick .card',1); print('escolha no duelo:',await lupa()); await pg.click('#fecharCarta'); print('escolha continua:',await pg.inner_text('#panel h3'),await pg.locator('#panel .sel').count()); await shot(.2)
    print(er); await b.close()
  from PIL import Image
  W=Image.new('RGB',(395*7,785*((k+6)//7)))
  for i in range(k): W.paste(Image.open(f'/home/claude/w/q{i}.png').convert('RGB'),((i%7)*395,(i//7)*785))
  W.resize((W.width*7//10,W.height*7//10)).save('/home/claude/w/m.png'); print(k)
asyncio.run(main())
