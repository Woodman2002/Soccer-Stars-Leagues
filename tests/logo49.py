"""Herstel een tijdelijk ontbrekend embleem in de eigenlijke Pages-versie."""
from functools import partial
from http.server import ThreadingHTTPServer
from shutil import which
from tempfile import TemporaryDirectory
from threading import Thread
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from wacht import wacht
from browser import Handler,DIST,ZIP

with sync_playwright() as pw,TemporaryDirectory(dir=DIST) as temp:
    with ZipFile(ZIP) as z:
        z.extractall(temp)
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=temp))
    Thread(target=server.serve_forever,daemon=True).start()
    try:
        b=pw.chromium.launch(executable_path=which('chromium'))
        p=b.new_page(service_workers='block',has_touch=True,is_mobile=True,viewport=dict(width=390,height=844))
        errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)))
        calls=[]
        def missing(route):
            calls.append(route.request.url)
            if len(calls)==1:route.abort()
            else:route.continue_()
        p.route('**/logos/psv.webp',missing)
        p.add_init_script("""const real=CanvasRenderingContext2D.prototype.drawImage;
         window.psv=0; window.paint=0;
         CanvasRenderingContext2D.prototype.drawImage=function(image,...rest){
           if(image instanceof Image && image.src.endsWith('/psv.webp'))window.psv++;
           if(this.canvas.id==='learnField')window.paint++;
           return real.call(this,image,...rest);
         }""")
        p.goto(f'http://127.0.0.1:{server.server_port}/')
        p.locator('[data-act=firstSteps]').tap()
        p.select_option('#learnChapter','3')
        expect(p.locator('#learnField')).to_be_visible()
        for _ in range(80):
            if p.evaluate('window.psv>0'): break
            p.wait_for_timeout(100)
        assert p.evaluate('window.paint>1 && window.psv>0'),(calls,p.evaluate('[window.paint,window.psv]'))
        assert len(calls)==2,calls
        p.wait_for_timeout(600)
        a=p.evaluate('window.paint')
        p.wait_for_timeout(600)
        assert p.evaluate('window.paint')==a
        assert not errors,errors
        print('PSV na een mislukte aanvraag hersteld op hetzelfde veld, daarna geen redraw in rust')
        # A new profile stays offline for the entire automatic retry budget.
        # Network events trigger the same retries as the long backoff timers.
        p.close()
        p=b.new_page(service_workers='block',has_touch=True,is_mobile=True,viewport=dict(width=320,height=568))
        p.on('pageerror',lambda e: errors.append(str(e)))
        outage=[]
        def unavailable(route):
            outage.append(route.request.url)
            if len(outage)<=5:route.abort()
            else:route.continue_()
        p.route('**/logos/psv.webp',unavailable)
        p.add_init_script("""window.failed49=window.recovered49=0;
          const original=CanvasRenderingContext2D.prototype.drawImage;
          CanvasRenderingContext2D.prototype.drawImage=function(image,...rest){
            if(image instanceof Image && image.src.endsWith('/psv.webp'))window.recovered49++;
            return original.call(this,image,...rest);
          };
          const RealImage=window.Image;
          window.Image=class extends RealImage {
            constructor(...args){super(...args);this.addEventListener('error',()=>{
              if(!this.src.endsWith('/psv.webp'))return;
              window.failed49++;
              if(window.failed49<5)setTimeout(()=>window.dispatchEvent(new Event('online')),10);
            })}
          };""")
        p.goto(f'http://127.0.0.1:{server.server_port}/')
        p.locator('[data-act=firstSteps]').tap()
        p.select_option('#learnChapter','3')
        expect(p.locator('#learnField')).to_be_visible()
        wacht(p,'window.failed49===5',timeout=20000)
        p.wait_for_timeout(600)
        assert len(outage)==5 and p.evaluate('window.recovered49===0')
        p.context.set_offline(True)
        wacht(p,'!navigator.onLine')
        p.context.set_offline(False)
        wacht(p,'window.recovered49>0',timeout=10000)
        p.evaluate("window.dispatchEvent(new Event('online'))")
        p.wait_for_timeout(800)
        assert len(outage)==6 and not errors,(outage,errors)
        print('Embleem na vijf mislukte aanvragen alsnog hersteld zodra het netwerk terugkomt')
        b.close()
    finally:server.shutdown(); server.server_close()
