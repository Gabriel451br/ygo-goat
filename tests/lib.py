import asyncio, json, subprocess, sys
from playwright.async_api import async_playwright
B='http://localhost:8765'
async def browser(p, w=390,h=780):
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome' if __import__('os').path.exists('/usr/bin/google-chrome') else None,args=['--no-sandbox'])
    return b
async def pagina(b,w=390,h=780):
    c=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=1,is_mobile=True,has_touch=True); pg=await c.new_page(); erros=[]
    pg.on('pageerror',lambda e:erros.append(str(e))); pg.on('console',lambda m:m.type=='error' and 'Failed to load' not in m.text and 'ERR_' not in m.text and erros.append(m.text))
    await c.route('**/api/carta*',lambda r:r.fulfill(body=CARTA,content_type='image/svg+xml')); await c.route('https://fonts.g*/**',lambda r:r.abort())
    return pg,erros
CARTA='''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 59 86"><rect width="59" height="86" fill="#b98a4a"/><rect x="5" y="4" width="49" height="8" fill="#e8d5a8"/><rect x="7" y="16" width="45" height="42" fill="#446"/><circle cx="29" cy="36" r="14" fill="#8bd"/><rect x="6" y="62" width="47" height="19" fill="#f0e2c0"/></svg>'''
async def save(pg, extra=None, H=None, starter='dragao'):
    await pg.goto(B+'/partes/online.html' if False else B+'/personagens.html')
    await pg.evaluate("""async([st,H,ex])=>{localStorage.clear();const camp=await (await fetch('/data/campanha.json')).json();const m=await import('/js/save.js'),p=await import('/js/progresso.js');
     const s=p.migrar(m.novoJogo(st,camp),camp);s.moedas=3000;s.historia=Object.assign({v:1,nome:'Gabriel',visual:{modelo:5,cabelo:'original',roupa:'#3f78dc',calca:'#33364a',pele:'original'},cap:1,tela:'fonte',x:120,y:140,dir:'down',flags:{starter:true,lojaVista:true},estrelas:0,missoes:{}},H||{});Object.assign(s,ex||{});m.salvar(s)}""",[starter,H,extra])
