from lib import *
import base64,struct,json
D='/home/claude/ygo-goat/public/data/'
c=json.load(open(D+'cartas_goat.json')); camp=json.load(open(D+'campanha.json')); m={x['id']:x['senha'] for x in c}
def ydke(a,b,s=[]): return 'ydke://'+'!'.join(base64.b64encode(b''.join(struct.pack('<I',n) for n in l)).decode() for l in (a,b,s))+'!'
k=next(o for o in camp['extras'] if o['id']=='kaiba_bc')['deck']
cod=ydke([m[i] for i in k['main']]+[44508094,759394],[m[i] for i in k['extra']],[5318639])
async def main():
  async with async_playwright() as p:
    b=await browser(p); pg,er=await pagina(b); await save(pg,extra={'moedas':60000})
    print(await pg.evaluate("import('/js/importar.js').then(m=>[m.lerCodigo('ydke://rvTMAhLZoAI=!/WccAA==!!').main, m.lerCodigo('ydke://o6lXBQ==!!!').main, m.lerCodigo('#created by\\n#main\\n89631139\\n#extra\\n!side\\n5318639')])"))
    await pg.goto(B+'/partes/jogo.html?tab=deck'); await pg.click('#dbDecks'); await pg.click('#impDeck')
    for t in ['','https://ygoprodeck.com/deck/algo-123','ydke://abc','oi']:
      await pg.fill('#imCod',t); await pg.click('#imLer'); await asyncio.sleep(.1); print(repr(t),'->',await pg.inner_text('#imErro'))
    await pg.fill('#imCod',cod); await pg.click('#imLer'); await pg.wait_for_selector('#imSalva'); await asyncio.sleep(.3); print(await pg.inner_text('#panel .status')); await pg.screenshot(path='/home/claude/w/i0.png')
    await pg.click('#imSalva'); await asyncio.sleep(.3); await pg.screenshot(path='/home/claude/w/i1.png'); await pg.click('[data-cp] >> nth=0'); await asyncio.sleep(.2); print(await pg.inner_text('#panel h3'))
    await pg.click('#cpTudo'); await pg.click('#cpTudo'); await asyncio.sleep(.4); print(await pg.inner_text('#dbStatus')); await pg.screenshot(path='/home/claude/w/i2.png')
    print('ida e volta', await pg.evaluate("(async()=>{const m=await import('/js/importar.js');const p=await (await fetch('/data/cartas_goat.json')).json();const s=JSON.parse(localStorage['ygo-goat-save-v1']);const by=new Map(p.map(c=>[c.id,c]));const d=s.decks[s.deckAtivo];const r=await m.converter(m.lerCodigo(m.gerarCodigo(d,by)),p);return JSON.stringify([...r.main].sort())===JSON.stringify([...d.main].sort())&&r.extra.length===d.extra.length})()"))
    print(er); await b.close()
asyncio.run(main())
