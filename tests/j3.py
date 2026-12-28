# celular que perde gravações: vitória contra o Joey -> mapa -> andar -> reabrir (precisa do mock.py e de um save exportado em SAVE_JSON; com um argumento, roda sem a falha)
from lib import *
import sys
G=json.load(open(__import__('os').environ['SAVE_JSON'])); G['historia'].pop('duelo',None)
async def main():
  async with async_playwright() as p:
    b=await browser(p); u='jo%d'%int(asyncio.get_event_loop().time()*1000%1e7); pg,er=await pagina(b); nav=[]
    pg.context.on('requestfailed',lambda r:None)
    await pg.context.add_init_script("globalThis.YGO_RPC='http://127.0.0.1:8790/';{const W=Worker;globalThis.Worker=class extends W{constructor(...a){super(...a);globalThis.__w=this;this.addEventListener('message',e=>{if(e.data.state)window.__st=e.data.state})}}}")
    await pg.goto(B+'/personagens.html')
    tok=await pg.evaluate("""async([u,g])=>{localStorage.clear();const c=await import('/js/conta.js');g.contaDe=u;localStorage['ygo-goat-save-v1']=JSON.stringify(g);await c.criarConta(u,'Gab','segredo1');localStorage['ygo-disp']=JSON.stringify(g.disp);return localStorage['ygo-goat-conta']}""",[u,G]); print(tok[:30])
    await pg.context.add_init_script("{const o=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){let t=null;try{t=top}catch{}if(this===localStorage&&t&&t.__falha&&k.startsWith('ygo-goat')){const a=this.getItem(k),st=t.localStorage;o.call(this,k,v);t.setTimeout(()=>a===null?st.removeItem(k):o.call(st,k,a),300)}else o.call(this,k,v)}}")
    pg.on('framenavigated',lambda f:nav.append(f.url.replace(B,'')))
    await pg.goto(B+'/historia.html')
    async def fr(t):
      for _ in range(150):
        f=[x for x in pg.frames if x!=pg.main_frame and t in x.url]
        if f: return f[0]
        await asyncio.sleep(.1)
    est="(()=>{const s=JSON.parse(parent.YGO?.cofre?.mem.get('ygo-goat-save-v1')||localStorage['ygo-goat-save-v1']),h=s.historia,k=JSON.parse(localStorage['ygo-goat-conta']);return JSON.stringify({salvo:s.salvo,xp:s.xp,joey:s.vitorias.joey_treino,tela:h.tela,x:Math.round(h.x),y:Math.round(h.y),duelo:!!h.duelo,versao:k.versao,sujo:k.sujo,conf:k.conflito})})()"
    f=await fr('historia'); await asyncio.sleep(1.5); print([await x.inner_text() for x in await f.locator('#menuTitulo button').all()]); await f.click('#menuTitulo button >> nth=0'); await asyncio.sleep(1); print('mapa',await f.evaluate(est)); await pg.screenshot(path='/home/claude/w/j0.png')
    for rod in range(3):
      f=await fr('historia'); print('acao:',await f.inner_text('#acao')); await f.click('#acao'); await asyncio.sleep(.3)
      for _ in range(40):
        f=[x for x in pg.frames if x!=pg.main_frame][0]
        if 'duelo' in f.url: break
        try:
          if await f.locator('#dlgOps button').count(): print('  pergunta:',await f.inner_text('#dlgTxt'),[await x.inner_text() for x in await f.locator('#dlgOps button').all()]); await f.click('#dlgOps button >> nth=0')
          elif await f.locator('#dlg.on').count(): await f.click('#dlgBox')
          else: break
        except Exception as e: pass
        await asyncio.sleep(.15)
      f=await fr('/duelo'); await pg.evaluate('window.__falha=%s'%('true' if len(sys.argv)<2 else 'false')); print('url',f.url.replace(B,'')); await f.click('#vs',timeout=8000); await f.wait_for_selector('#hand .h',timeout=30000); await asyncio.sleep(3)
      await f.evaluate("__w.onmessage({data:{type:'end',winner:0,reason:1,state}})") if False else await f.evaluate("__w.dispatchEvent(new MessageEvent('message',{data:{type:'end',winner:0,reason:1,state:window.__st||{human:0,players:[{lp:8000,hand:[],mz:[],sz:[],grave:[],banished:[],deck:30,extra:0},{lp:0,hand:[],mz:[],sz:[],grave:[],banished:[],deck:30,extra:0}],turn:3,phase:4,turnPlayer:0}}}))")
      try: await f.wait_for_selector('#panel a.btn.pri',timeout=9000)
      except Exception as e: print('SEM PAINEL',er); await pg.screenshot(path='/home/claude/w/j1.png'); break
      print(' fim',await f.evaluate(est)); await pg.screenshot(path=f'/home/claude/w/jf{rod}.png'); await asyncio.sleep([.1,4,1,1][rod]); await f.click('#panel a.btn.pri')
      f=await fr('/historia')
      try: await f.wait_for_selector('#dlg.on',timeout=5000)
      except Exception: print('  (sem fala do Joey depois da vitoria)')
      for _ in range(60):
        if not await f.locator('#dlg.on').count(): break
        if await f.locator('#dlgOps button').count(): print('  oferece:',await f.inner_text('#dlgTxt')); await f.click('#dlgOps button >> nth=-1')
        else:
          t=await f.inner_text('#dlgTxt'); await f.click('#dlgBox')
          if 'Missão' in t: print('  fala:',t)
        await asyncio.sleep(.1)
      print('  toast:',await f.inner_text('#toast')); print(' mapa',await f.evaluate(est)); r=await f.locator('#pad').bounding_box(); cx,cy=r['x']+r['width']/2,r['y']+r['height']/2
      for dx,dy in((-34,0),(34,0)):
        await pg.mouse.move(cx,cy); await pg.mouse.down(); await pg.mouse.move(cx+dx,cy+dy,steps=3); await asyncio.sleep(.25); await pg.mouse.up(); await asyncio.sleep(.3)
      await asyncio.sleep(1); f=await fr('/historia'); await f.wait_for_selector('#pad'); await asyncio.sleep(.6); print(' andou',await f.evaluate(est),'mundo' if await f.locator('#mundo.on').count() else 'titulo',er); print(' nav',nav[-5:]); await asyncio.sleep(1)
    # fecha e abre o app: o progresso volta da copia
    await pg.reload(); f=await fr('/historia'); await asyncio.sleep(2); print('reabriu',await f.evaluate(est),'| local antigo ficou?',await f.evaluate("JSON.parse(localStorage['ygo-goat-save-v1']).vitorias.joey_treino")); await f.click('#menuTitulo button >> nth=0'); await asyncio.sleep(1); print('continua', 'mundo' if await f.locator('#mundo.on').count() else '?', er)
    print(len(nav)); await b.close()
asyncio.run(main())
