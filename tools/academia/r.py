import asyncio,sys,http.server,threading,functools
from playwright.async_api import async_playwright
from PIL import Image,ImageFilter,ImageEnhance
import io,os
D='/home/claude/w/cen3d'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8799),functools.partial(Q,directory=D));threading.Thread(target=srv.serve_forever,daemon=True).start()
async def main(nomes):
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':960,'height':640})
        pg.on('pageerror',lambda e:print('ERRO',e)); pg.on('console',lambda m:m.type=='error' and print('console',m.text[:300]))
        os.makedirs(D+'/out',exist_ok=True)
        for n in nomes:
            await pg.goto(f'http://127.0.0.1:8799/cena.html?c={n}'); await pg.wait_for_function('window.pronto===true',timeout=90000)
            im=Image.open(io.BytesIO(await pg.screenshot())).convert('RGB')
            s=im.resize((240,160),Image.BOX); s=s.filter(ImageFilter.UnsharpMask(0.7,85,0)); s=ImageEnhance.Color(s).enhance(0.96); s=ImageEnhance.Contrast(s).enhance(1.05)
            s.save(f'{D}/out/{n}.png'); print(n)
        await b.close()
nomes=sys.argv[1:]; asyncio.run(main(nomes))
W=3; H=-(-len(nomes)//W); f=Image.new('RGB',(W*484,H*324),(40,40,60))
for i,n in enumerate(nomes): f.paste(Image.open(f'{D}/out/{n}.png').resize((480,320),0),((i%W)*484,(i//W)*324))
f.save(D+'/folha.png')
