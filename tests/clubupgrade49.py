"""Echte automatische overstap met originele ZIP’s op één lokaal Pages-subpad."""
from pathlib import Path
from zipfile import ZipFile
from urllib.parse import urlparse,unquote
from threading import Thread
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from collections import Counter
from hashlib import sha256
from shutil import which
import mimetypes,re,sys
from playwright.sync_api import sync_playwright,expect
from oudemodi49 import RECORD

PREFIX='/Soccer-Stars-Leagues/'
OLD={'c66':('Oxford United','oxford-united'),'c67':('Plymouth Argyle','plymouth-argyle'),'c133':('Mirandés','mirandes')}
NEW={'c900066':('Ipswich Town','ipswich-town'),'c900067':('Hull City','hull-city'),'c900133':('Deportivo La Coruña','deportivo-la-coruna')}
# Geen browserinterceptie of injectie. Alleen de normale spelcode registreert
# en vervangt de serviceworker. De server wisselt de complete ZIP in één stap.
class Pages(BaseHTTPRequestHandler):
    def log_message(self,*args):pass
    def do_GET(self):
        path=unquote(urlparse(self.path).path)
        index,release=self.server.version
        self.server.hits[index,path]+=1
        if not path.startswith(PREFIX):return self.send_error(404)
        key=path[len(PREFIX):] or 'index.html'
        if path.endswith('/index.html'):
            self.send_response(301)
            self.send_header('Location',PREFIX)
            self.end_headers()
            return
        try:body=release.read(key)
        except KeyError:return self.send_error(404)
        self.send_response(200)
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('Cache-Control','no-cache')
        self.send_header('Content-type',mimetypes.guess_type(key)[0] or 'application/octet-stream')
        self.send_header('Content-Length',str(len(body)))
        self.end_headers()
        try:self.wfile.write(body)
        except (BrokenPipeError,ConnectionResetError):pass

KEYS="""async()=>{
 const db=await new Promise((ok,no)=>{
  const req=indexedDB.open('soccer-stars-leagues-v1');
  req.onsuccess=()=>ok(req.result);req.onerror=()=>no(req.error);
 });
 try{
  const get=key=>new Promise((ok,no)=>{
   const s=db.transaction('records').objectStore('records'),q=key?s.get(key):s.getAllKeys();
   q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error);
  });
  const result=[];
  for(const id of await get())if(typeof id==='string'&&id.startsWith('ssl-')){
   const w=await get(id);
   const fields=[w.year,w.day,w.club,w.custom,w.strength,w.pyramid,w.fixtures,w.teams,w.history];
   const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(fields)));
   result.push([id,w.club,!!w.custom,w.fixtures.length,[...new Uint8Array(hash)].map(n=>n.toString(16).padStart(2,'0')).join('')]);
  }
  return result;
 }finally{db.close()}
}"""

VERIFY="""async names=>{
 const reg=await navigator.serviceWorker.ready;
 const info=[reg.scope,reg.active?.state,reg.waiting?.state||'',navigator.serviceWorker.controller?.scriptURL];
 const keys=await caches.keys(),files={};
 const cache=await caches.open(keys[0]);
 for(const path of names){
  const r=await cache.match('./'+path);
  if(!r)throw Error('Niet in cache: '+path);
  const bytes=await r.arrayBuffer();
  const hash=await crypto.subtle.digest('SHA-256',bytes);
  files[path]=[...new Uint8Array(hash)].map(n=>n.toString(16).padStart(2,'0')).join('');
  if(path.startsWith('logos/')){
   const im=new Image();im.src='./'+path;await im.decode();
   if(!im.naturalHeight||!im.naturalWidth)throw Error('Leeg logo: '+path);
  }
 }
 return [info,keys,files];
}"""

def verify(p,url,z,clubs):
    names=['index.html','ui/game.js','world/game-worker.js']+['logos/'+slug+'.webp' for _,slug in clubs.values()]
    info,keys,files=p.evaluate(VERIFY,names)
    assert info==[url,'activated','',url+'sw.js'],info
    tag=re.search("const CACHE=PREFIX[+]'([^']+)'",z.read('sw.js').decode()).group(1)
    assert keys==['ssl-table-v1:'+url+':'+tag],keys
    assert files=={name:sha256(z.read(name)).hexdigest() for name in names}
    print('Cache',tag,len(files),'bronbestanden gelijk',flush=True)

def test(browser,old,current,folder,first):
    context=browser.new_context(locale='nl-NL',viewport={'width':390,'height':844})
    context.set_default_timeout(60000)
    p=context.new_page()
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.on('console',lambda msg:print('Console',msg.text[:180],flush=True) if msg.type=='warning' else None)
    server=ThreadingHTTPServer(('127.0.0.1',0),Pages)
    server.version=(0,old)
    server.hits=Counter()
    Thread(target=server.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{server.server_port}'+PREFIX
    def act(k):
        p.locator('[data-act="'+k+'"]:visible').first.click()
    def pick(field,country,division,id):
        picker=p.locator('[data-field="'+field+'"]')
        if picker.locator('[data-act=pickroot]').count():
            picker.locator('[data-act=pickroot]').first.click()
        picker.locator('[data-act^="pickleague:"]').filter(has_text=country).first.click()
        picker.locator('[data-act^="pickdivision:"]').nth(division).click()
        item=picker.locator('[data-act="pickteam:'+id+'"]')
        name,logo=(OLD|NEW)[id]
        expect(item).to_contain_text(name)
        img=item.locator('img')
        assert img.get_attribute('src')=='./logos/'+logo+'.webp'
        img.evaluate('e=>e.decode()')
        item.click()
    def leave():
        p.locator('#board').wait_for()
        act('pause')
        act('exitlive')
        p.locator('#offline').wait_for()
    def offline():
        context.set_offline(True)
        assert p.reload().from_service_worker
        expect(p.locator('#offline')).to_contain_text('Gereed voor offline spelen',timeout=90000)
        assert not p.evaluate('navigator.onLine')
    try:
        p.goto(url)
        expect(p.locator('#offline')).to_contain_text('Gereed voor offline spelen',timeout=160000)
        offline()
        verify(p,url,old,OLD)
        act('setup:career')
        pick('homeclub','Engeland',4,first)
        act('newcareer')
        act('ct34:sign:'+first)
        expect(p.locator('.bar15')).to_contain_text(OLD[first][0])
        act('home')
        act('setup:custom')
        for country,d,id in [('Engeland',4,'c66'),('Spanje',3,'c133')]:
            pick('addition',country,d,id)
            act('addclub')
        act('newcustom')
        p.locator('.bar15').wait_for()
        act('home')
        p.locator('#offline').wait_for()
        stored=p.evaluate(KEYS)
        assert len(stored)==2 and sum(x[2] for x in stored)==1
        print('Bewaard',stored,flush=True)
        mode='local' if first=='c66' else 'training'
        act('setup:'+mode)
        pick('homeclub','Engeland',4,first)
        pick('awayclub','Spanje',3,'c133')
        act('newfree')
        if mode=='training':act('scenario:direct')
        leave()
        key='match/free' if mode=='local' else 'match/training'
        game=p.evaluate(RECORD,key)
        act('friendsCup')
        p.select_option('#friendCount','3')
        for i,id in enumerate(OLD):p.select_option('#friendClub'+str(i),id)
        act('drawFriends')
        act('playFriends')
        p.locator('#friendReady').wait_for()
        act('exitlive')
        p.locator('[data-act=playFriends]').wait_for()
        friends=p.evaluate(RECORD,'match/friends')
        act('close')
        # Eén actief hoofdmenu. Alleen de verbinding komt terug. Het spel
        # detecteert, installeert, activeert en herlaadt de nieuwe versie.
        server.version=(1,current)
        print('Verbinding herstellen',url,flush=True)
        with p.expect_navigation(timeout=180000) as event:
            context.set_offline(False)
        assert event.value.from_service_worker
        expect(p.locator('#offline')).to_contain_text('Gereed voor offline spelen',timeout=120000)
        verify(p,url,current,OLD|NEW)
        assert server.hits[1,PREFIX+'sw.js']>0
        print('Serviceworker opgehaald',server.hits[1,PREFIX+'sw.js'],'keer, nieuwe wapens',
              [server.hits[1,PREFIX+'logos/'+v[1]+'.webp'] for v in NEW.values()],flush=True)
        server.shutdown()
        server.server_close()
        server=None
        offline()
        verify(p,url,current,OLD|NEW)
        assert p.evaluate(KEYS)==stored
        for id,club,custom,_,_ in stored:
            if not p.locator('[data-act="load:'+id+'"]:visible').count():
                p.locator('#saves details summary').first.click()
            act('load:'+id)
            p.locator('.bar15').wait_for()
            if not custom:
                expect(p.locator('.bar15')).to_contain_text(OLD[club][0])
                p.screenshot(path=folder/'oude-carriere.png')
            act('home')
            p.locator('#offline').wait_for()
        act('resumefree' if mode=='local' else 'resumelab')
        leave()
        assert p.evaluate(RECORD,key)==game
        act('friendsCup')
        expect(p.locator('[data-act=playFriends]')).to_have_text('Duel hervatten')
        act('playFriends')
        p.locator('#friendReady').wait_for()
        act('exitlive')
        p.locator('[data-act=playFriends]').wait_for()
        assert p.evaluate(RECORD,'match/friends')==friends
        act('close')
        act('setup:local')
        pick('homeclub','Engeland',2,'c900066')
        pick('awayclub','Engeland',2,'c900067')
        pick('awayclub','Spanje',2,'c900133')
        act('newfree')
        p.locator('#board').wait_for()
        p.screenshot(path=folder/'nieuw-duel.png')
        leave()
        assert [x[0] for x in p.evaluate(RECORD,'match/free')[-1]]==['c900066','c900133']
        assert not errors,errors
        print('OK',mode,'carrière, eigen competitie, lopend duel, beker en nieuw duel offline',flush=True)
    except Exception:
        print('Fouten',errors,'scherm',p.locator('body').inner_text()[:280],flush=True)
        p.screenshot(path=folder/'fout.png')
        raise
    finally:
        context.close()
        if server:
            server.shutdown()
            server.server_close()

if __name__=='__main__':
    source,dest,folder,first=sys.argv[1:]
    out=Path(folder)
    out.mkdir(exist_ok=True,parents=True)
    expect.set_options(timeout=60000)
    with ZipFile(source) as old,ZipFile(dest) as current,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:test(browser,old,current,out,first)
        finally:browser.close()
