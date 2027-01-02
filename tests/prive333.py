"""Controleer de gekozen privé-ZIP met schoon Chromium, zonder openbare site.

python3 -B tests/prive333.py --sha pad/naar/zip.sha [--kaatsvoetbal pad/naar/18.zip]
De webservers lezen uitsluitend de opgegeven ZIP's en luisteren alleen op de lokale machine.
"""
from argparse import ArgumentParser
from collections import Counter
from contextlib import contextmanager
import gzip
from hashlib import sha256
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
import json
from mimetypes import guess_type
from pathlib import Path
import re
from shutil import which
from threading import Thread
from urllib.parse import unquote,urlsplit
from zipfile import ZipFile

from playwright.sync_api import sync_playwright,expect
from browser import ROOT,ZIP,VERSION
from coach_upgrade import click

MODES={'firstSteps','setup:quick','setup:local','setup:training','tacticsLab','friendsCup','setup:custom','setup:cup16'}
READY='Gereed voor offline spelen'


def release(check):
    expected,name=check.read_text().strip().split(maxsplit=1)
    assert (ROOT/name.lstrip('*')).resolve()==ZIP.resolve()
    assert expected==sha256(ZIP.read_bytes()).hexdigest()
    return expected


def inventory(z):
    files=z.namelist()
    assert z.testzip() is None and len(files)==len(set(files))
    assert all(not f.startswith('/') and '\\' not in f and '..' not in f.split('/') for f in files)
    manifest=json.loads(z.read('manifest.webmanifest'))
    assert manifest['scope']==manifest['start_url']=='./' and manifest['name']=='Soccer Stars Leagues'
    sw=z.read('sw.js').decode()
    def entry(key):
        return json.loads(re.search('^const '+key+'=(.*);$',sw,re.M)[1])
    sums=entry('integrity')
    assert set(sums)==set(entry('ASSETS'))=={'./'+n for n in files if n not in ('sw.js','_headers')}
    assert all(sha256(z.read(k[2:])).hexdigest()==v for k,v in sums.items())
    songs=set(entry('songs'))
    core={k[2:]:v for k,v in sums.items() if k not in songs}
    print('ZIP',len(files),'bestanden · kern',len(core),'· optioneel',len(songs),
          '· logo’s',sum(x.startswith('logos/') and x.endswith('.webp') for x in files),
          '· mp3',sum(x.endswith('.mp3') for x in files),flush=True)
    return core


class Local(BaseHTTPRequestHandler):
    def log_message(self,*args):
        pass

    def do_GET(self):
        path=unquote(urlsplit(self.path).path)
        prefix,_,name=path.lstrip('/').partition('/')
        z=self.server.opened.get(prefix)
        if z is None:
            self.send_error(503)
            return
        name=name or 'index.html'
        if name not in z.NameToInfo:
            self.server.missing.add((prefix,name))
            self.send_error(404)
            return
        content=z.read(name)
        self.server.fetched[prefix,name]+=1
        self.send_response(200)
        self.send_header('Content-type',guess_type(name)[0] or 'application/octet-stream')
        self.send_header('Cache-Control','no-store')
        self.send_header('Content-Length',str(len(content)))
        self.end_headers()
        self.wfile.write(content)


@contextmanager
def local():
    with ThreadingHTTPServer(('127.0.0.1',0),Local) as host:
        # Ook Kaatsvoetbal 18 staat installatie via http alleen op localhost toe.
        host.url=f'http://localhost:{host.server_port}/'
        host.opened={}
        host.missing=set()
        host.fetched=Counter()
        Thread(target=host.serve_forever,daemon=True).start()
        try:
            yield host
        finally:
            host.shutdown()


def page(context,errors):
    p=context.new_page()
    p.set_default_timeout(45000)
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('dialog',lambda a:a.accept())
    return p


def offline(context,host):
    # Weiger ook aanvragen van de browser die buiten de netwerkemulatie vallen.
    host.opened={}
    context.set_offline(True)


def reload(p):
    assert p.reload().from_service_worker
    expect(p.locator('#offline')).to_contain_text(READY,timeout=90000)
    assert not p.evaluate('navigator.onLine')
    return p.locator('.hero31 [data-act^="load:"]')


def install(p,host,archive,core):
    host.opened={'ssl':archive}
    p.context.set_offline(False)
    prefix=host.url+'ssl/'
    p.goto(prefix)
    expect(p.locator('#offline')).to_contain_text(READY,timeout=120000)
    expect(p.locator('.bottomnote')).to_contain_text(VERSION)
    assert set(p.locator('.modes31 [data-act]').evaluate_all('xs=>xs.map(x=>x.dataset.act)'))==MODES
    assert not p.locator('.hero31 [data-act^="load:"]').count()
    offline(p.context,host)
    reload(p)
    # Controleer alle werkelijk geïnstalleerde bestanden opnieuw via hun bytes.
    cached=p.evaluate("""async()=>{
      const keys=await caches.keys(), scope=location.href;
      if(keys.length!==1||!keys[0].startsWith('ssl-table-v1:'+scope+':'))throw Error('Geen eigen cache');
      const c=await caches.open(keys[0]), result={};
      for(const r of await c.keys()){
        if(!r.url.startsWith(scope))throw Error('Bestand buiten de installatie');
        const b=await (await c.match(r)).arrayBuffer();
        result[decodeURIComponent(r.url.slice(scope.length))]=Array.from(
            new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
      }
      return result;
    }""")
    assert cached==core,(set(cached)-set(core),set(core)-set(cached))
    assert all(('ssl',key) in host.fetched for key in core)
    assert p.evaluate("navigator.serviceWorker.controller.scriptURL")==prefix+'sw.js'
    print('Privé-installatie en herstart offline ·',len(cached),'bestanden bytegelijk',flush=True)


def home(p):
    p.locator('header.mast [data-act=home]').click()
    expect(p.locator('.hero31')).to_be_visible()


def modes(p):
    def act(key):click(p,key)
    act('firstSteps')
    expect(p.locator('#learn canvas')).to_be_visible()
    p.locator('#learn [data-learn="1"]').last.click()
    p.select_option('#learnIn',index=1)
    p.locator('#learn [data-learn=replace]').last.click()
    expect(p.locator('#learnStage')).to_contain_text('Wissel gelukt')
    reload(p)
    act('tacticsLab')
    p.locator('#labNew').click()
    p.locator('#labTitle').fill('Mijn proefopstelling')
    p.locator('#labSave').click()
    expect(p.locator('.labList')).to_contain_text('Mijn proefopstelling')
    act('close')
    print('Uitleg met wissel en tactieklab met opgeslagen opstelling',flush=True)
    for name in ('quick','local','training'):
        act('setup:'+name)
        p.select_option('#length','6')
        act('newfree')
        if name=='training':act('scenario:direct')
        expect(p.locator('#board')).to_be_visible()
        act('pause')
        if name=='training':act('exitlive')
        else:
            act('leave16')
            act('discard16')
        expect(p.locator('.hero31')).to_be_visible()
    print('Los duel, samen spelen en oefenveld tot op het speelveld',flush=True)
    act('friendsCup')
    p.select_option('#friendCount','2')
    p.select_option('#friendTime','6')
    act('drawFriends')
    act('playFriends')
    ready=p.locator('#friendReady')
    expect(ready).to_be_visible()
    first=p.locator('.cupPass h2').inner_text()
    ready.click()
    act('pass21')
    expect(ready).to_be_visible()
    assert first!=p.locator('.cupPass h2').inner_text()
    act('exitlive')
    reload(p)
    act('setup:cup16')
    act('pickcup:2')
    p.select_option('#time16','6')
    act('draw16:2')
    act('sim16')
    expect(p.locator('.cup16')).to_contain_text('Groepsfase · ronde 2',timeout=120000)
    act('play16')
    expect(p.locator('#board')).to_be_visible()
    act('pause')
    act('exitlive')
    home(p)
    print('Vriendenbeker met beurtwissel en landentoernooi met simulatie en aftrap',flush=True)
    act('setup:custom')
    act('newcustom')
    act('rulesworld')
    p.select_option('#careerlength','6')
    act('setworld')
    act('advance')
    act('csim')
    expect(p.locator('#sheet')).to_contain_text('Wedstrijduitslag',timeout=90000)
    act('close')
    home(p)
    print('Eigen competitie met uitslag',flush=True)
    act('setup:career')
    act('newavailable')
    act('go15:Trainer:Vacatures')
    expect(p.locator('#app')).to_have_attribute('data-hub','Trainer')
    home(p)
    act('setup:career')
    p.locator('#sheet [data-act^="pickleague:"]').filter(has_text='Nederland').click()
    p.locator('#sheet [data-act^="pickdivision:"]').first.click()
    act('pickteam:c0')
    act('newcareer')
    act('ct34:sign:c0')
    expect(p.locator('.bar15')).to_contain_text('PSV')
    act('nextday')
    print('Carrière met vrije start en contract bij PSV, dag verwerkt',flush=True)


def backup(p):
    click(p,'rulesworld')
    with p.expect_download(timeout=90000) as save:click(p,'exportworld')
    raw=save.value.path().read_bytes()
    name=save.value.suggested_filename
    click(p,'close')
    data=json.loads(gzip.decompress(raw) if raw[:2]==b'\x1f\x8b' else raw)
    w=data['w']
    assert data['format']=='ssl-backup-1' and w['club']=='c0' and w['day']>=1 and len(w['teams'])==272
    return w,dict(name=name,buffer=raw,mimeType='application/gzip' if name.endswith('.gz') else 'application/json')


def reopened(before,after):
    # init20 vult bij gewoon openen ontbrekende eerste spelersrelaties aan.
    # Controleer alle bestaande waarden en de exacte vorm van iedere toevoeging.
    assert before.keys()==after.keys()
    assert all(v==after[k] for k,v in before.items() if k!='teams')
    assert before['teams'].keys()==after['teams'].keys()
    added=0
    for key,team in before['teams'].items():
        other=after['teams'][key]
        assert team==dict(other,roster=team['roster'])
        for a,b in zip(team['roster'],other['roster'],strict=True):
            if a==b:continue
            relation=b['rel21']
            assert 'rel21' not in a and b==dict(a,rel21=relation)
            assert relation==dict(club=key,boss=team['boss20']['id'],feel=56,settled=relation['settled'],link=0,met=0)
            assert 0<=relation['settled']<=100
            added+=1
    print('Gewoon heropenen · nieuwe spelersrelaties',added,flush=True)


def migrate(p,source,file,prior):
    with p.expect_file_chooser() as picker:click(p,'import')
    picker.value.set_files(file)
    btn=p.locator('.hero31 [data-act^="load:"]')
    key=btn.get_attribute('data-act').removeprefix('load:')
    assert key and key!=source['id']
    raw=p.evaluate("""key=>new Promise((resolve,reject)=>{
      const req=indexedDB.open('soccer-stars-leagues-v1');
      req.onerror=()=>reject(req.error);
      req.onsuccess=()=>{
        const db=req.result, tx=db.transaction('records','readonly');
        const r=tx.objectStore('records').get(key);
        tx.oncomplete=()=>{db.close();resolve(JSON.stringify(r.result))};
        tx.onabort=()=>reject(tx.error);
      };
    })""",key)
    assert json.loads(raw)==dict(source,id=key)
    btn.click()
    expect(p.locator('.bar15')).to_contain_text('PSV')
    saved,_=backup(p)
    assert saved==dict(prior,id=key)
    print('Overgezet naar schoon adres · alle spelgegevens gelijk vóór en na openen',flush=True)
    click(p,'nextday')
    home(p)
    reload(p).click()
    advanced,_=backup(p)
    assert advanced['day']>saved['day']
    print('Opnieuw geopend na doorspelen op het nieuwe adres · dag',advanced['day'],flush=True)


def coexist(p,host,ref,original,errors):
    # Pas na alle zelfstandige routes wordt de apart aangeleverde ZIP geopend.
    q=page(p.context,errors)
    p.context.set_offline(False)
    host.opened={'kaats':ref}
    q.goto(host.url+'kaats/')
    q.locator('#k75NewCareer').click()
    q.locator('#cmNew').click()
    expect(q.locator('[data-k13nav=menu]').first).to_be_visible(timeout=90000)
    q.wait_for_function('()=>!!navigator.serviceWorker.controller',timeout=120000)
    state="()=>[KAATS_VERSION,KAATS_BUILD,cmTeam(cm.my).name,cm.my,cmTeam(cm.my).cash,cmTeam(cm.my).players.map(x=>x.name)]"
    other=q.evaluate(state)
    assert other[:3]==['18.0','2','ADO Den Haag']
    offline(q.context,host)
    assert q.reload().from_service_worker
    q.locator('#k75Continue').click()
    expect(q.locator('[data-k13nav=menu]').first).to_be_visible(timeout=60000)
    assert q.evaluate(state)==other
    reload(p).click()
    current,_=backup(p)
    assert current==original
    home(p)
    click(p,'tacticsLab')
    expect(p.locator('.labList')).to_contain_text('Mijn proefopstelling')
    assert q.evaluate(state)==other
    records=p.evaluate("""async()=>({
        scope:(await navigator.serviceWorker.getRegistrations()).map(a=>a.scope).sort(),
        databases:(await indexedDB.databases()).map(x=>x.name).sort(),
        caches:(await caches.keys()).map(k=>k.split(':')[0]).sort()
    })""")
    assert records['scope']==[host.url+'kaats/',host.url+'ssl/']
    assert 'soccer-stars-leagues-v1' in records['databases']
    assert any(k.startswith('kaatsvoetbal-') for k in records['databases'])
    assert 'ssl-table-v1' in records['caches'] and any(k.startswith('kaatsvoetbal-pwa-') for k in records['caches'])
    print('Twee adressen onder dezelfde oorsprong · twee werkers · ADO en PSV herladen ·',
          records['databases'],flush=True)


def run(browser,archive,core,kv):
    errors=[]
    workers=set()
    with local() as one,local() as two:
        context=browser.new_context(locale='nl-NL',viewport=dict(width=390,height=844),has_touch=True,is_mobile=True)
        allowed=[one.url+'ssl/',two.url+'ssl/']
        def route(r):
            if r.request.url.startswith(tuple(allowed)):return r.continue_()
            errors.append('Aanvraag buiten installatie')
            r.abort()
        context.route('**/*',route)
        def observe(r):
            if urlsplit(r.url).scheme in ('https','http') and not r.url.startswith(tuple(allowed)):
                errors.append('Adres buiten installatie')
        context.on('request',observe)
        try:
            assert not context.cookies()
            p=page(context,errors)
            p.on('worker',lambda w:workers.add(w.url.split('/')[-1]))
            install(p,one,archive,core)
            modes(p)
            a,file=backup(p)
            print('Export',len(file['buffer']),'bytes · dag',a['day'],flush=True)
            home(p)
            assert {'game-worker.js','game-round.js'}<=workers,workers
            assert not one.missing and not errors,(one.missing,errors)
            assert not any(name=='kaats' for name,_ in one.fetched)
            reload(p).click()
            prior,_=backup(p)
            reopened(a,prior)
            home(p)
            second=page(context,errors)
            install(second,two,archive,core)
            migrate(second,a,file,prior)
            second.close()
            assert not two.missing and not errors,(two.missing,errors)
            reload(p).click()
            original,_=backup(p)
            assert original==prior
            home(p)
            if kv:
                allowed.append(one.url+'kaats/')
                with ZipFile(kv) as ref:coexist(p,one,ref,original,errors)
            else:print('Geen tweede spel-ZIP opgegeven. Scheiding op één adres is niet getoetst.')
            assert not one.missing and not errors,(one.missing,errors)
            print('Geen externe aanvragen, ontbrekende ZIP-bestanden of paginafouten',flush=True)
        finally:context.close()


if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--sha',type=Path,required=True)
    args.add_argument('--kaatsvoetbal',type=Path)
    opt=args.parse_args()
    if not __debug__:raise RuntimeError('Geen -O bij de controles.')
    digest=release(opt.sha)
    print('SSL',digest,flush=True)
    with ZipFile(ZIP) as archive,sync_playwright() as pw:
        core=inventory(archive)
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'),
            args=['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost','--mute-audio'])
        try:
            print('Chromium',browser.version,flush=True)
            run(browser,archive,core,opt.kaatsvoetbal)
        finally:browser.close()
    assert digest==release(opt.sha)
    print('ZIP ongewijzigd',digest)
