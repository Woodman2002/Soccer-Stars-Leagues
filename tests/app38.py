"""Installeer in een tijdelijk Chromium-profiel, werk bij en herstart met uitgeschakelde server."""
from argparse import ArgumentParser
from contextlib import contextmanager
from functools import partial
from http.server import ThreadingHTTPServer
import json
import os
from pathlib import Path
from shutil import copytree,which
from tempfile import TemporaryDirectory
from threading import Thread
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from browser import Handler,DIST,ZIP,VERSION
from coach_upgrade import click,export
from vergelijk_opslag import KV_STATE
from wacht import wacht

@contextmanager
def serve(folder):
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=folder)) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        try:yield f'http://localhost:{server.server_port}/'
        finally:server.shutdown()

@contextmanager
def profile(pw,temp,touch=False):
    env={**os.environ,'HOME':str(temp),'XDG_CONFIG_HOME':str(temp/'config'),'XDG_DATA_HOME':str(temp/'data')}
    with pw.chromium.launch_persistent_context(temp/'profiel',executable_path=which('chromium'),
            headless=False,args=['--ozone-platform=headless','--mute-audio'],
            ignore_default_args=['--disable-extensions','--disable-component-extensions-with-background-pages'],
            env=env,locale='nl-NL',has_touch=touch) as c:
        c.set_default_timeout(120000)
        yield c,c.pages[0],c.new_cdp_session(c.pages[0])

def ready(page):
    expect(page.locator('#offline')).to_contain_text('Gereed voor offline spelen',timeout=120000)

def app(c,session,url):
    with c.expect_page() as page:
        session.send('PWA.launch',{'manifestId':url})
    p=page.value
    p.bring_to_front()
    ready(p)
    assert p.url==url
    assert p.evaluate("matchMedia('(display-mode:standalone)').matches"),'Geen zelfstandig venster'
    assert not p.locator('#installGame').count()
    return p

def kvstate(page):
    page.locator('[data-k13d=ff]:visible').first.wait_for()
    return page.evaluate(KV_STATE)

INVENTORY="""async()=>{
 const names=(await caches.keys()).sort();
 const cache=await caches.open(names.find(k=>k.startsWith('kaatsvoetbal-pwa-')));
 const rows=await cache.keys();
 return {cache:names,scopes:(await navigator.serviceWorker.getRegistrations()).map(r=>r.scope).sort(),
  databases:(await indexedDB.databases()).map(x=>x.name).sort(),
  kv:rows.map(r=>r.url).sort()};
}"""

def install(pw,temp,older,kv):
    site=temp/'site'
    with ZipFile(older) as archive:archive.extractall(site/'ssl')
    with serve(site) as origin, profile(pw,temp) as (c,p,session):
        url=origin+'ssl/'
        p.goto(url)
        ready(p)
        print('Oude app-ID',session.send('Page.getAppId'),flush=True)
        click(p,'setup:custom')
        click(p,'newcustom')
        click(p,'rulesworld')
        p.select_option('#careerlength','6')
        click(p,'setworld')
        original=export(p,temp/'origineel.gz')
        with ZipFile(ZIP) as archive:archive.extractall(site/'ssl')
        p.evaluate('async()=>{await (await navigator.serviceWorker.ready).update()}')
        wacht(p,'async()=>!!(await navigator.serviceWorker.ready).waiting',timeout=120000)
        p.locator('header.mast [data-act=home]').click()
        expect(p.locator('.bottomnote')).to_contain_text(VERSION,timeout=120000)
        ready(p)
        assert not (site/'kv').exists()
        assert session.send('Page.getInstallabilityErrors')['installabilityErrors']==[]
        info=session.send('Page.getAppManifest')
        print('App-ID',session.send('Page.getAppId'),info.get('manifest',{}).get('id'),flush=True)
        assert info['url']==url+'manifest.webmanifest' and not info['errors']
        manifest=json.loads(info['data'])
        assert session.send('Page.getAppId')['appId']==url
        assert manifest['scope']==manifest['start_url']=='./' and manifest['display']=='standalone'
        sizes=p.evaluate("""async icons=>Promise.all(icons.map(async icon=>{
          const img=new Image();img.src=icon.src;await img.decode();
          return img.naturalWidth+'x'+img.naturalHeight
        }))""",manifest['icons'])
        assert sizes==[x['sizes'] for x in manifest['icons']]
        assert {'192x192','512x512'}==set(sizes)
        session.send('PWA.install',{'manifestId':url,'installUrlOrBundleUrl':url})
        session.send('PWA.changeAppUserSettings',{'manifestId':url,'displayMode':'standalone'})
        session.send('PWA.getOsAppState',{'manifestId':url})
        print('Geïnstalleerd',manifest['name'],sizes,flush=True)
        a=app(c,session,url)
        a.locator('.hero31 [data-act^="load:"]').first.click()
        checked=export(a,temp/'na-update.gz')
        assert checked['id']==original['id'] and checked['fixtures']==original['fixtures']
        print('Oude carrière in zelfstandige app',original['id'],flush=True)
        copytree(kv,site/'kv')
        k=c.new_page()
        k.on('dialog',lambda dialog:dialog.accept())
        k.goto(origin+'kv/')
        k.wait_for_function('!!navigator.serviceWorker.controller')
        kvsession=c.new_cdp_session(k)
        assert kvsession.send('Page.getAppId')['appId']==origin
        kvsession.send('PWA.install',{'manifestId':origin,'installUrlOrBundleUrl':origin+'kv/'})
        kvsession.send('PWA.getOsAppState',{'manifestId':origin})
        k.locator('#k75NewCareer').click()
        k.locator('#careerSetup [data-k14m=nul]').click()
        k.locator('#cmNew').click()
        data=kvstate(k)
        k.locator('[data-k13exit]:visible').first.click()
        k.locator('#k75Continue').wait_for()
        before=k.evaluate(INVENTORY)
        assert before['scopes']==[origin+'kv/',url]
        assert len(before['kv'])>100
        assert 'soccer-stars-leagues-v1' in before['databases']
        # A controlled second update changes the build identifier only.
        # All core bytes must be reusable while Kaatsvoetbal remains open.
        worker=site/'ssl'/'sw.js'
        worker.write_text(worker.read_text().replace('const CACHE=PREFIX+',"const CACHE=PREFIX+'volgende-'+",1))
        p.evaluate('async()=>{await (await navigator.serviceWorker.ready).update()}')
        wacht(p,'async()=>!!(await navigator.serviceWorker.ready).waiting',timeout=120000)
        a.close()
        p.bring_to_front()
        p.evaluate('async()=>{(await navigator.serviceWorker.ready).waiting?.postMessage({kind:"idleHome"})}')
        p.wait_for_load_state('networkidle')
        for _ in range(90):
            try:
                status=p.evaluate('''async()=>{
                  const keys=await caches.keys(),reg=await navigator.serviceWorker.ready;
                  return {keys,waiting:!!reg.waiting,state:reg.active?.state,
                   own:reg.active===navigator.serviceWorker.controller}
                }''')
                if len(status['keys'])==2 and any(':volgende-' in n for n in status['keys']) and not status['waiting'] and status['state']=='activated' and status['own']:break
            except Exception as error:
                if 'destroyed' not in str(error):raise
            p.wait_for_timeout(250)
        else:
            print('Mislukte update',status,p.evaluate('''async()=>Promise.all((await caches.keys()).map(async n=>[n,(await (await caches.open(n)).keys()).length]))'''),flush=True)
            raise AssertionError('Geen volledig geactiveerde nieuwe installatie')
        ready(p)
        after=p.evaluate(INVENTORY)
        assert before['kv']==after['kv'] and before['scopes']==after['scopes']
        assert before['cache']!=after['cache'] and len(after['cache'])==2,after['cache']
        print('Onafhankelijke opslag',len(before['kv']),after['databases'],after['cache'],flush=True)
        return origin,original,data,after

def restart(pw,temp,origin,original,data,inventory):
    with profile(pw,temp) as (c,p,session):
        c.set_offline(True)
        url=origin+'ssl/'
        assert session.send('PWA.getOsAppState',{'manifestId':url})['badgeCount']==0
        a=app(c,session,url)
        expect(a.locator('.bottomnote')).to_contain_text(VERSION)
        assert a.reload().from_service_worker
        a.locator('.hero31 [data-act^="load:"]').first.click()
        restored=export(a,temp/'hersteld.gz')
        for key in ('id','year','day','seed','perHalf','fixtures'):assert original[key]==restored[key],key
        assert p.goto(origin+'kv/').from_service_worker
        p.locator('#k75Continue').click()
        assert kvstate(p)==data
        assert p.evaluate(INVENTORY)['kv']==inventory['kv']
        print('Zelfstandig herstart zonder server',VERSION,restored['id'],data['first'],data['clubs'],flush=True)
        session.send('PWA.getOsAppState',{'manifestId':origin})
        session.send('PWA.uninstall',{'manifestId':url})
        session.send('PWA.uninstall',{'manifestId':origin})

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('vorige',type=Path)
    args.add_argument('kaatsvoetbal',type=Path)
    options=args.parse_args()
    with TemporaryDirectory(dir=DIST) as directory,sync_playwright() as pw:
        temp=Path(directory).resolve()
        result=install(pw,temp,options.vorige,options.kaatsvoetbal)
        restart(pw,temp,*result)
