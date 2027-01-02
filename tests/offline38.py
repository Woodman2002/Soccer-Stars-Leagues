"""Herstel een verkeerd kernbestand en beschadigde optionele opname. Meet netwerk en browserquota apart."""
from collections import Counter
from functools import partial
from hashlib import sha256
from http.server import ThreadingHTTPServer
import json
from pathlib import Path
import re
from shutil import which
from tempfile import TemporaryDirectory
from threading import Thread
from urllib.parse import urlparse
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from browser import Handler,DIST,ZIP
from update_recovery import CHECK,UPDATE

class CounterServer(Handler):
    rows=[]
    online=True
    def do_GET(self):
        if not self.online:
            self.send_error(503)
            return
        path=urlparse(self.path).path
        if path=='/':path='/index.html'
        data=Path(self.directory)/path[1:]
        if data.is_file():self.rows.append((path,data.stat().st_size))
        super().do_GET()

def stats(cdp,url,name,page):
    count=page.evaluate("""async()=>{
      const keys=(await caches.keys()).filter(n=>n.startsWith('ssl-table-v1:'+location.href+':'));
      if(keys.length!==1)throw Error('Aantal installatiecaches '+keys.length);
      const cache=await caches.open(keys[0]);
      const list=await cache.keys();
      let bytes=0;
      for(let i=0;i<list.length;i+=8){
        await Promise.all(list.slice(i,i+8).map(async req=>{
          const size=(await (await cache.match(req)).arrayBuffer()).byteLength;bytes+=size;
        }))
      }
      return {namen:keys.length,items:list.length,bytes};
    }""")
    disk=cdp.send('Storage.getUsageAndQuota',{'origin':url})
    paths=Counter(k for k,n in CounterServer.rows)
    bytes_total=sum(n for k,n in CounterServer.rows)
    result={'naam':name,'inhoud':count,'netwerk':bytes_total,'verzoeken':sum(paths.values()),'bestanden':len(paths),
            'meermaals':{k:v for k,v in paths.items() if v>1},
            'quotaGebruik':disk['usage'],'cache':sum(x['usage'] for x in disk['usageBreakdown'] if x['storageType']=='cache_storage')}
    print(json.dumps(result),flush=True)
    CounterServer.rows.clear()
    return paths

def change(folder):
    # A test update changes only a comment in one core file. Prepare the
    # manifest with its correct hash but deliver one different byte.
    name='./world/game-worker.js'
    key=folder/name
    new=key.read_bytes()+b'\n// meetproef\n'
    key.write_bytes(new[:-2]+b'!\n')
    path=folder/'sw.js'
    sw=path.read_text()
    def entry(label):
        return json.loads(re.search('^const '+label+'=(.*);$',sw,re.M)[1])
    sizes=entry('sizes');sizes[entry('ASSETS').index(name)]=len(new)
    sums=entry('integrity');sums[name]=sha256(new).hexdigest()
    for k,data in [('sizes',sizes),('integrity',sums)]:
        sw=re.sub('^const '+k+'=.*;$','const '+k+'='+json.dumps(data)+';',sw,flags=re.M)
    path.write_text(sw.replace('const CACHE=PREFIX+',"const CACHE=PREFIX+'proef-'+",1))
    return key,new

def restored(page):
    expect(page.locator('#offline')).to_contain_text('Gereed voor offline spelen',timeout=120000)
    expect(page.locator('#retryOffline')).not_to_be_visible()

def stale_cache(browser,folder,url):
    context=browser.new_context()
    try:
        # The HTTP cache can retain an earlier version of a file after
        # deleting site data. A fresh worker still has to verify it.
        p=context.new_page()
        p.goto(url+'ui/style.css')
        key=folder/'world/game-worker.js'
        good=key.read_bytes()
        bad=bytearray(good)
        bad[-2]^=1
        key.write_bytes(bad)
        try:
            assert p.evaluate("async()=> (await (await fetch('/world/game-worker.js')).arrayBuffer()).byteLength")==len(good)
        finally:key.write_bytes(good)
        CounterServer.rows.clear()
        p.goto(url)
        restored(p)
        actual=p.evaluate(CHECK)
        assert bytes(actual[1][2])==sha256(good).digest()
        hits=sum(path=='/world/game-worker.js' for path,_ in CounterServer.rows)
        assert hits==1,hits
        print('Verouderde browserkopie van worker overgeslagen en precies één keer vernieuwd',flush=True)
    finally:
        context.close()
        CounterServer.rows.clear()

def run(browser,folder,url):
    def offline(value):
        # Chromium may check sw.js in a process outside the tab network
        # emulation. Refuse every request at the server as well.
        CounterServer.online=not value
        context.set_offline(value)
    context=browser.new_context(locale='nl-NL',viewport={'width':360,'height':750},has_touch=True,is_mobile=True)
    try:
        p=context.new_page()
        p.set_default_timeout(120000)
        p.goto(url)
        restored(p)
        cdp=context.new_cdp_session(p)
        initial=p.evaluate(CHECK)
        cold=stats(cdp,url,'Installatie',p)
        assert cold['/ui/game.js']==1 and cold['/index.html']==1,cold
        # Keep the home screen open while the update fails. The core
        # scripts must stay byte-identical after the rejection.
        key,new=change(folder)
        assert p.evaluate(UPDATE)=='redundant'
        assert p.evaluate(CHECK)==initial
        expect(p.locator('#offline')).to_contain_text('Update onderbroken',timeout=15000)
        expect(p.locator('#retryOffline')).to_be_visible(timeout=15000)
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        stats(cdp,url,'Corrupt kernbestand',p)
        key.write_bytes(new)
        # The waiting worker can activate immediately on this idle home.
        with p.expect_event('load',timeout=120000):
            p.locator('#retryOffline').tap()
        restored(p)
        assert p.evaluate(CHECK)[0]!=initial[0]
        changed=stats(cdp,url,'Kleine update',p)
        assert changed['/world/game-worker.js']==1
        assert set(changed)<={'/sw.js','/world/game-worker.js'},changed
        offline(True)
        assert p.reload().from_service_worker
        restored(p)
        assert not stats(cdp,url,'Offline herstart',p)
        offline(False)
        other=context.new_page()
        other.goto(url)
        restored(other)
        p.bring_to_front()
        # Two simultaneous requests must share one installation.
        request="navigator.serviceWorker.controller.postMessage({kind:'getSongs'})"
        p.evaluate(request)
        other.evaluate(request)
        expect(p.locator('#sslSongs')).to_contain_text('beschikbaar',timeout=120000)
        expect(other.locator('#sslSongs')).to_contain_text('beschikbaar',timeout=120000)
        paths=stats(cdp,url,'Twee gelijktijdige pakketaanvragen',p)
        assert paths['/assets/sound/rodaGoal.mp3']==1 and all(n==1 for k,n in paths.items() if k.endswith('.mp3'))
        other.close()
        offline(True)
        status=p.evaluate("""async()=>{
          const key='./assets/sound/rodaGoal.mp3';
          const name=(await caches.keys()).find(n=>n.startsWith('ssl-table-v1:'+location.href+':'));
          const cache=await caches.open(name),previous=await cache.match(key);
          const data=new Uint8Array(await previous.arrayBuffer());
          data[0]^=1;
          await cache.put(key,new Response(data,{headers:{'Content-type':'audio/mpeg'}}));
          return (await fetch(key)).status;
        }""")
        assert status==404,status
        expect(p.locator('#sslSongs')).to_contain_text('Opnieuw',timeout=15000)
        offline(False)
        p.locator('#sslSongs').tap()
        expect(p.locator('#sslSongs')).to_contain_text('beschikbaar',timeout=120000)
        paths=stats(cdp,url,'Reparatie van één beschadigd lied',p)
        assert [(k,n) for k,n in paths.items() if k.endswith('.mp3')]==[('/assets/sound/rodaGoal.mp3',1)]
        offline(True)
        assert p.reload().from_service_worker
        expect(p.locator('#sslSongs')).to_contain_text('beschikbaar',timeout=30000)
        assert p.evaluate("async()=> (await fetch('./assets/sound/rodaGoal.mp3')).status") == 200
        # A stale main script with a valid status and unchanged byte
        # count must give a recovery action instead of an empty screen.
        p.evaluate('''async()=>{
          const key='./ui/game.js';
          const name=(await caches.keys()).find(n=>n.startsWith('ssl-table-v1:'+location.href+':'));
          const cache=await caches.open(name),previous=await cache.match(key);
          const data=new Uint8Array(await previous.arrayBuffer());
          data[0]^=1;
          await cache.put(key,new Response(data,{headers:{'Content-type':'text/javascript'}}));
        }''')
        assert p.reload().from_service_worker
        expect(p.locator('#status')).to_contain_text('Niet alle spelbestanden')
        with p.expect_event('load',timeout=90000):offline(False)
        restored(p)
        expect(p.locator('#sslSongs')).to_contain_text('beschikbaar',timeout=30000)
        offline(True)
        assert p.reload().from_service_worker
        restored(p)
        paths=stats(cdp,url,'Herstel van het beschadigde startscript',p)
        assert paths['/ui/game.js']==1,paths
    finally:context.close()

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        with ZipFile(ZIP) as archive:archive.extractall(temp)
        with ThreadingHTTPServer(('127.0.0.1',0),partial(CounterServer,directory=temp)) as server:
            Thread(target=server.serve_forever,daemon=True).start()
            browser=pw.chromium.launch(executable_path=which('chromium'))
            try:
                url=f'http://127.0.0.1:{server.server_port}/'
                stale_cache(browser,Path(temp),url)
                run(browser,Path(temp),url)
            finally:
                browser.close()
                server.shutdown()
