# conta: trocar de tela no meio do envio não pode virar conflito nem perder edição
from lib import *
import urllib.request
async def main():
  async with async_playwright() as p:
    b=await browser(p); u='gab%d'%int(asyncio.get_event_loop().time()*1000%1e7)
    async def novo():
      pg,er=await pagina(b); await pg.context.add_init_script("globalThis.YGO_RPC='http://127.0.0.1:8790/'"); return pg,er
    pg,er=await novo(); await save(pg); await pg.goto(B+'/partes/historia.html?conta=1'); await asyncio.sleep(.6); await pg.click('[data-ab=criar]'); await pg.fill('#cu',u); await pg.fill('#cn','Gab'); await pg.fill('#cs','segredo1'); await pg.click('#cVai'); await pg.wait_for_selector('#gOk'); await pg.click('#gOk'); await asyncio.sleep(1)
    # servidor lento: resposta do envio se perde quando a tela troca
    async def lento(r):
      resp=await r.fetch(); await asyncio.sleep(.8)
      try: await r.fulfill(response=resp)
      except Exception: pass
    await pg.context.route('**/ygo_save_gravar',lento)
    await pg.goto(B+'/historia.html')
    async def fr(t):
      for _ in range(100):
        f=[x for x in pg.frames if x!=pg.main_frame and t in x.url]
        if f: return f[0]
        await asyncio.sleep(.1)
    nomes=[]
    for i in range(6):
      f=await fr('/historia'); await asyncio.sleep(.5); await f.evaluate("ir('/jogo.html?tab=deck')"); f=await fr('/jogo'); await f.wait_for_selector('.db')
      await f.click('#dbDecks'); await f.click('[data-op="0"]'); await f.fill('#nomeDeck',f'Deck v{i}'); await f.click('#odNome'); await f.evaluate("document.getElementById('sheet').classList.remove('on')")
      if i%2: await asyncio.sleep(2.6)
      await f.evaluate("ir('/historia.html')"); f=await fr('/historia'); await f.wait_for_selector('#mundo.on,#titulo.on'); await asyncio.sleep(1.2)
      nomes.append((await f.evaluate("JSON.parse(localStorage['ygo-goat-save-v1']).deck.nome"), (await f.locator('#panel h3').first.inner_text()) if await f.locator('#sheet.on').count() else ''))
    print(nomes); await asyncio.sleep(5); f=await fr('/historia'); k=await f.evaluate("JSON.parse(localStorage['ygo-goat-conta'])"); print({x:k[x] for x in k if x!='token'})
    # segundo aparelho entra e recebe a versao final
    q,e2=await novo(); await q.goto(B+'/partes/historia.html?conta=1'); await asyncio.sleep(.6); await q.fill('#cu',u); await q.fill('#cs','segredo1'); await q.click('#cVai'); await asyncio.sleep(1.5); print('aparelho 2 recebeu',await q.evaluate("JSON.parse(localStorage['ygo-goat-save-v1']||'null')?.deck?.nome"))
    # aparelho 2 muda; aparelho 1 (sem mudancas) recebe
    await q.goto(B+'/partes/jogo.html?tab=deck'); await q.wait_for_selector('.db'); await q.click('#dbDecks'); await q.click('[data-op="0"]'); await q.fill('#nomeDeck','DO APARELHO 2'); await q.click('#odNome'); await asyncio.sleep(3.5)
    await pg.reload(); await asyncio.sleep(3); f=await fr('/historia'); print('aparelho 1 recebeu',await f.evaluate("JSON.parse(localStorage['ygo-goat-save-v1']).deck.nome")); print(er,e2); await b.close()
asyncio.run(main())
