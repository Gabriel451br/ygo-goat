import asyncio,io,json,sys
from playwright.async_api import async_playwright
from PIL import Image,ImageFilter,ImageEnhance
D='/home/claude/w/cen3d'
Q={'teo':2,'nara':2,'livia':2,'otto':2,'bento':2,'bia':2,'iris':2,'horacio':2,'caco':2,'simao':2,'elias':3}
async def main():
    out=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); pg=await b.new_page(viewport={'width':512,'height':512}); pg.on('pageerror',lambda e:print('ERRO',e))
        for k,n in Q.items():
            for e in range(n):
                await pg.goto(f'file://{D}/ret.html?r={k}.{e}'); await pg.wait_for_function('window.pronto===true',timeout=5000)
                im=Image.open(io.BytesIO(await pg.screenshot())).convert('RGB').resize((64,64),Image.BOX).filter(ImageFilter.UnsharpMask(0.6,90,0))
                out.append((f'{k}_{e}',im.quantize(48,dither=0).convert('RGB')))
        await b.close()
    H=-(-len(out)//8)*64; f=Image.new('RGB',(512,max(H,128))); m={}
    for i,(k,im) in enumerate(out): x,y=(i%8)*64,(i//8)*64; f.paste(im,(x,y)); m[k]=[x,y,3]
    f.save(D+'/retratos3.png'); json.dump(m,open(D+'/ret.json','w')); f.resize((f.width*2+512,int(f.height*(f.width*2+512)/f.width)),0).save(D+'/retg.png')
asyncio.run(main())
