import sys,subprocess,os
from playwright.sync_api import sync_playwright
l,parts=sys.argv[1],[tuple(map(int,p.split('-'))) for p in sys.argv[2:]]
with sync_playwright() as p:
    b=p.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]); pg=b.new_page(viewport={'width':1920,'height':1080})
    pg.on('pageerror',lambda e:print('ERR',e,flush=True)); pg.goto(f'http://localhost:8899/film/film.html?l={l}'); pg.evaluate('ready')
    for a,z in parts:
        tmp=f'{l}_{a:05d}_t.mp4'
        ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-vf','scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-crf','19','-preset','medium','-threads','1','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-color_range','tv',tmp],stdin=subprocess.PIPE)
        for f in range(a,z):
            pg.evaluate('t=>seek(t)',f/30); ff.stdin.write(pg.screenshot(type='jpeg',quality=93))
        ff.stdin.close(); assert ff.wait()==0; os.rename(tmp,f'{l}_{a:05d}.mp4'); print(l,a,z,flush=True)
    b.close()
