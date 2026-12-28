from lib import *
S='/home/claude/w/o_'
async def conta(b,u):
    pg,er=await pagina(b); await pg.context.add_init_script("globalThis.YGO_RPC='http://127.0.0.1:8790/'"); await save(pg,H={'nome':u})
    await pg.goto(B+'/partes/historia.html?conta=1'); await asyncio.sleep(.6); await pg.click('[data-ab=criar]'); await pg.fill('#cu',u.lower()); await pg.fill('#cn',u); await pg.fill('#cs','segredo1'); await pg.click('#cVai'); await pg.wait_for_selector('#gOk'); 
    if u=='Ana': await pg.screenshot(path=S+'rec.png')
    await pg.click('#gOk'); await asyncio.sleep(.6); return pg,er
async def joga(pg,nome,log):
    """responde o que aparecer: uma jogada simples"""
    r=await pg.evaluate("""()=>{const q=s=>document.querySelector(s);if(q('#fim.on')||q('#sheet.on a[href="/online.html"]'))return 'fim';
      if(q('#ctx.on')){q('#ctx .btn').click();return 'acao '+q('#ctx .btn')?.textContent}
      if(q('#sheet.on')){const b=q('#sheet.on [data-n]')||q('#sheet.on [data-o]')||q('#sheet.on [data-ok]:not(:disabled)')||q('#sheet.on [data-i]')||q('#sheet.on [data-y]')||q('#sheet.on [data-x]');if(b){b.click();return 'folha '+b.textContent.slice(0,20)}return 0}
      const e=q('.z.escolha');if(e){e.click();return 'alvo'}
      const h=[...document.querySelectorAll('#hand .h.act,.z.act')][0];if(h&&!window.__n){window.__n=(window.__n||0)+1;h.click();return 'carta'}
      const b=[...document.querySelectorAll('#actions .btn')];if(b.length){window.__n=0;b[Math.random()<.6?0:b.length-1].click();return 'botao '+b[0].textContent}return 0}""")
    if r: log.append((nome,r))
    return r=='fim'
async def main():
  async with async_playwright() as p:
    b=await browser(p); a,ea=await conta(b,'Ana'); c,ec=await conta(b,'Beto')
    await a.goto(B+'/partes/online.html'); await a.click('#cr'); await a.wait_for_selector('.cod'); await a.screenshot(path=S+'sala.png')
    await c.goto(B+'/partes/online.html'); await asyncio.sleep(.7); await c.screenshot(path=S+'lobby.png'); await c.fill('#cd','abcde'); await c.click('#f .btn')
    await c.wait_for_url('**/duelo.html*'); await a.wait_for_url('**/duelo.html*',timeout=8000); log=[]
    await asyncio.sleep(6); rec=False
    for i in range(420):
        fa=await joga(a,'A',log); fb=await joga(c,'B',log)
        if i==40: await a.screenshot(path=S+'a.png'); await c.screenshot(path=S+'c.png')
        if len(log)>30 and not rec: rec=True; await c.evaluate("document.getElementById('sheet').classList.remove('on')"); await c.click('#btnMenu'); await c.click('[data-d]'); await c.click('[data-s1]'); await asyncio.sleep(5); break
        if 0: await a.reload(); await asyncio.sleep(4); await c.reload(); await asyncio.sleep(4); log.append(('--','recarregou'))
        if fa and fb: break
        await asyncio.sleep(.45)
    await asyncio.sleep(2.5); await a.screenshot(path=S+'fa.png'); await c.screenshot(path=S+'fc.png')
    print(len(log),log[:14],log[-12:]); print('ERROS',ea[:4],ec[:4]); print(await a.inner_text('#lp0'),await a.inner_text('#lp1'),'|',await c.inner_text('#lp0'),await c.inner_text('#lp1')); print(await a.inner_text('#panel'),'//',await c.inner_text('#panel'))
    await b.close()
asyncio.run(main())
