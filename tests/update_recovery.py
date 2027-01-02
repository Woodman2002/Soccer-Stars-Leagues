"""Onderbreek een update in een eigen browserprofiel met een oudere ZIP."""
import argparse
from hashlib import sha256
from functools import partial
from http.server import ThreadingHTTPServer
import json
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from threading import Thread
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from browser import Handler, DIST, ZIP
from coach_upgrade import click, export, seed_next_draw
from clubgeluid38 import check_audio


class UpdateServer(Handler):
    mode = 'normal'
    failures = 0

    def do_GET(self):
        if self.path.split('?')[0] == '/world/game-worker.js' and self.mode in ('missing','broken','corrupt'):
            UpdateServer.failures += 1
            if self.mode == 'missing':
                self.send_error(404)
            elif self.mode=='corrupt':
                data=bytearray((Path(self.directory)/'world/game-worker.js').read_bytes())
                data[len(data)//2]^=1
                self.send_response(200)
                self.send_header('Content-type','text/javascript')
                self.send_header('Content-length',str(len(data)))
                self.end_headers()
                self.wfile.write(data)
            else:
                self.send_response(200)
                self.send_header('Content-type','text/javascript')
                self.send_header('Content-length','1024')
                self.end_headers()
                self.wfile.write(b'// half')
                self.close_connection = True
            return
        return super().do_GET()


UPDATE = """async()=>{
 const reg=await navigator.serviceWorker.ready;
 return new Promise((ok,no)=>{
  const timer=setTimeout(()=>no(Error("Geen antwoord")),120000);
  // The game's own online listener can start the update first.
  function watch(){
   const next=reg.installing||reg.waiting;
   if(!next)return;
   function state(){
    if(['redundant','installed','activated'].includes(next.state)){
     clearTimeout(timer);ok(next.state);
    }
   }
   next.addEventListener('statechange',state);
   state();
  }
  reg.onupdatefound=watch;
  if(reg.installing||reg.waiting)watch();
  else reg.update().then(watch,no);
 })
}"""

CHECK = """async() => {
 const names=(await caches.keys()).filter(x=>x.startsWith('ssl-table-v1:'+location.href+':'));
 if(names.length!==1)throw Error('Aantal versies na een onderbreking: '+names.length);
 const cache=await caches.open(names[0]);
 return [names[0],await Promise.all(['index.html','ui/game.js','world/game-worker.js','world/game-round.js'].map(async name=>{
   const data=await cache.match('./'+name);
   return [...new Uint8Array(await crypto.subtle.digest('SHA-256',await data.arrayBuffer()))]
 }))];
}"""


def run(browser, url, current, directory):
    context=browser.new_context(locale='nl-NL')
    p=context.new_page()
    p.set_default_timeout(90000)
    p.goto(url)
    expect(p.locator('#offline')).to_contain_text('Gereed voor offline spelen',timeout=90000)
    initial=p.evaluate(CHECK)
    label=p.locator('.bottomnote').inner_text().split(' · ')[0]+' · '
    click(p,'setup:custom')
    seed_next_draw(p,947)
    click(p,'newcustom')
    click(p,'rulesworld')
    p.select_option('#careerlength','6')
    click(p,'setworld')
    old=context.new_page()
    assert old.goto(url).from_service_worker
    expect(old.locator('.bottomnote')).to_contain_text(label)
    with ZipFile(current) as new:
        new.extractall(directory)
        expected=[list(sha256(new.read(n)).digest()) for n in
                  ('index.html','ui/game.js','world/game-worker.js','world/game-round.js')]
        assert initial[1]!=expected, 'Geef een eerdere bouw op die andere spelbestanden bevat.'
    cdp=context.new_cdp_session(old)
    for mode in ('missing','broken','corrupt','full'):
        UpdateServer.mode,UpdateServer.failures=mode,0
        if mode=='full':
            cdp.send('Storage.overrideQuotaForOrigin',{'origin':url,'quotaSize':1})
            limits=cdp.send('Storage.getUsageAndQuota',{'origin':url})
            assert limits['overrideActive'] and limits['usage']>limits['quota']
        result=old.evaluate(UPDATE)
        print(mode,result,UpdateServer.failures,flush=True)
        assert result=='redundant'
        if mode!='full':
            assert UpdateServer.failures>=1
        else:
            cdp.send('Storage.overrideQuotaForOrigin',{'origin':url})
        assert old.evaluate(CHECK)==initial
        context.set_offline(True)
        assert old.reload().from_service_worker
        expect(old.locator('.bottomnote')).to_contain_text(label)
        old.locator('.hero31 [data-act^="load:"]').first.click()
        click(old,'rulesworld')
        expect(old.locator('#careerlength')).to_have_value('6')
        click(old,'close')
        assert old.reload().from_service_worker
        if mode=='full':
            before=export(p,directory/'oude-stand.json.gz')
            assert before['perHalf']==6
            UpdateServer.mode='normal'
        context.set_offline(False)
    result=old.evaluate(UPDATE)
    assert result=='installed',result
    expect(old.locator('.bottomnote')).to_contain_text(label)
    old.close()
    p.bring_to_front()
    # Two test builds may both say 3.0. Wait for the update's own navigation
    # and compare the cached bytes to the supplied ZIP, even for equal labels.
    with p.expect_event('framenavigated',predicate=lambda f:f==p.main_frame,timeout=90000):
        p.locator('header.mast [data-act=home]').click()
    expect(p.locator('#offline')).to_contain_text('Gereed voor offline spelen',timeout=90000)
    context.set_offline(True)
    assert p.reload().from_service_worker
    key,hashes=p.evaluate(CHECK)
    assert key!=initial[0] and hashes==expected
    if current.resolve()==ZIP.resolve():
        version=(Path(__file__).resolve().parents[1]/'VERSION').read_text().strip()
        expect(p.locator('.bottomnote')).to_contain_text(version+' · ')
    print('Offline hervatting',label,'→',p.locator('.bottomnote').inner_text())
    expect(p.locator('#sslSongs')).to_contain_text('downloaden',timeout=30000)
    p.locator('.hero31 [data-act^="load:"]').first.click()
    after=export(p,directory/'nieuwe-stand.json.gz')
    for key in ('id','day','year','seed','perHalf','fixtures'):
        assert before[key]==after[key],key
    click(p,'rulesworld')
    expect(p.locator('#careerlength')).to_have_value('6')
    click(p,'close')
    p.locator('header.mast [data-act=home]').click()
    context.set_offline(False)
    p.locator('#sslSongs').click()
    expect(p.locator('#sslSongs')).to_contain_text('beschikbaar',timeout=120000)
    context.set_offline(True)
    assert p.reload().from_service_worker
    expect(p.locator('#sslSongs')).to_contain_text('beschikbaar',timeout=30000)
    check_audio(p,current)
    context.close()


if __name__=='__main__':
    args=argparse.ArgumentParser()
    args.add_argument('previous',type=Path)
    args.add_argument('current',type=Path,nargs='?',default=ZIP)
    options=args.parse_args()
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        directory=Path(temp)
        with ZipFile(options.previous) as old:
            old.extractall(directory)
        server=ThreadingHTTPServer(('127.0.0.1',0),partial(UpdateServer,directory=directory))
        Thread(target=server.serve_forever,daemon=True).start()
        b=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            run(b,f'http://127.0.0.1:{server.server_port}/',options.current,directory)
        finally:
            b.close()
            server.shutdown()
            server.server_close()
