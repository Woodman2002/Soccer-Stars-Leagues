"""Upgrade in place, keeping a club career in the same browser database."""
from copy import deepcopy
from wacht import wacht
from coach_upgrade import click,export,seed_next_draw
from browser import Handler,DIST,ZIP,VERSION
from argparse import ArgumentParser
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from pathlib import Path
from tempfile import TemporaryDirectory
from http.server import ThreadingHTTPServer
from threading import Thread
from functools import partial
from shutil import which

SCRIPTS=('ui/game.js','world/game-worker.js','world/game-round.js')

def verify_cache(p,archive):
    wacht(p, '() => !!navigator.serviceWorker.controller')
    names=p.evaluate("""async () => (await caches.keys()).filter(
        name => name.startsWith('ssl-table-v1:'+location.href+':'))""")
    assert len(names)==1,names
    with ZipFile(archive) as ar:
        for path in SCRIPTS:
            with p.expect_response(p.url+path) as response:
                p.evaluate('async path => (await (await fetch(path)).arrayBuffer()).byteLength',path)
            assert response.value.from_service_worker and response.value.body()==ar.read(path),path
    return names[0]

def verify_upgrade(old,current,version):
    # Remove *only* validated additions from a copy, then compare the entire
    # export, including all previous foreign players in their original order.
    restored=deepcopy(current)
    year=old['year']
    assert old['day']==1
    assert restored.pop('rights41From')==year+1
    assert restored.pop('externalRegistry42') is True
    nations=restored['globe20']['nations']
    players=0
    for key,nation in nations.items():
        code=key[1:]
        club='ext'+code
        employer=nation.pop('employer42')
        assert employer['id']==club and employer['code']==code and employer['outside42'] is True,key
        assert employer['opening42']==employer['cash']>0 and employer['receipts42']>0,key
        assert 'roster' not in employer,key
        squad=nation['depth21']
        players+=len(squad)
        ratings=[(p['power']+p['aim']+p['mass']+p['stamina']+2)//4 for p in squad]
        for p,rating in zip(squad,ratings,strict=True):
            role=max(0,7-sum(other>rating for other in ratings))
            assert p.pop('origin42')==dict(code=code,employer=club,year=year,initial=True,rating=rating),p['id']
            assert p.pop('mood17')==dict(club=club,role=role,year=year,recent=[],state=0,run=0,eligible=0,minutes=0),p['id']
            assert p.pop('week17')>0,p['id']
    assert (len(nations),players)==(87,1044)
    for key,t in restored['teams'].items():
        assert t['site37'],key
        if version=='2.36':
            assert t.pop('site37')['legacyYear']==year,key
        assert t==old['teams'][key],key
    assert restored==old
    print('Preserved all fields, including',players,'players at',len(nations),'external employers',flush=True)

def inspect(browser,folder,previous,version):
    site=folder/'site'
    with ZipFile(previous) as ar,ZipFile(ZIP) as target:
        assert ar.read('sw.js')!=target.read('sw.js'),'Same service worker'
        assert any(ar.read(path)!=target.read(path) for path in SCRIPTS),'Same game scripts'
        ar.extractall(site)
    srv=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=site))
    Thread(target=srv.serve_forever,daemon=True).start()
    try:
        cx=browser.new_context(locale='nl-NL',is_mobile=True,has_touch=True,viewport={'width':390,'height':844})
        p=cx.new_page()
        errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)))
        p.goto(f'http://127.0.0.1:{srv.server_port}/')
        expect(p.locator('#offline')).to_contain_text('Gereed voor offline spelen',timeout=90000)
        expect(p.locator('.bottomnote')).to_contain_text(version)
        old_cache=verify_cache(p,previous)
        click(p,'setup:career')
        p.locator('#sheet [data-act^="pickleague:"]').filter(has_text='Nederland').click()
        p.locator('#sheet [data-act^="pickdivision:"]').first.click()
        click(p,'pickteam:c0')
        seed_next_draw(p,23722)
        click(p,'newcareer')
        click(p,'ct34:sign:c0')
        click(p,'nextday')
        a=export(p,folder/'old.gz')
        # Compare to the previous build's own reload. The game fills in previously missing
        # player relationships and refreshes the history index on each open.
        p.locator('header.mast [data-act=home]').click()
        p.locator('.hero31 [data-act^="load:"]').click()
        expect(p.locator('.bar15')).to_contain_text('PSV')
        old=export(p,folder/'reopened.gz')
        with ZipFile(ZIP) as ar:
            ar.extractall(site)
        p.evaluate('async () => (await navigator.serviceWorker.ready).update().then(()=>true)')
        wacht(p, 'async () => !!(await navigator.serviceWorker.ready).waiting',timeout=120000)
        # Wait for the worker change and reload even when both builds show 2.37.
        with p.expect_event('load',timeout=60000):
            p.locator('header.mast [data-act=home]').click()
        expect(p.locator('.bottomnote')).to_contain_text(VERSION,timeout=60000)
        expect(p.locator('#offline')).to_contain_text('Gereed voor offline spelen',timeout=90000)
        cx.set_offline(True)
        assert p.reload().from_service_worker
        new_cache=verify_cache(p,ZIP)
        assert new_cache!=old_cache,new_cache
        p.locator('.hero31 [data-act^="load:"]').click()
        expect(p.locator('.bar15')).to_contain_text('PSV')
        b=export(p,folder/'new.gz')
        for k in ('id','day','year','club','history','fixtures','private21'):
            assert a[k]==old[k]==b[k],k
        for key,t in a['teams'].items():
            for k in ('cash','facilities','academy','commerce9','rep20','prestige'):
                assert b['teams'][key].get(k)==t.get(k),(key,k)
            for original,reopened in zip(t['roster'],b['teams'][key]['roster'],strict=True):
                assert all(reopened[k]==v for k,v in original.items()),(key,original['id'])
        verify_upgrade(old,b,version)
        click(p,'nextday')
        c=export(p,folder/'next.gz')
        assert c['day']>b['day'] and not errors
        print(version,'→',VERSION,old_cache.split(':')[-1],'→',new_cache.split(':')[-1],
              'PSV, same origin, direct offline IndexedDB load OK',len(a['teams']),a['day'],c['day'],flush=True)
    finally:
        srv.shutdown()
        srv.server_close()
if __name__=='__main__':
    parser=ArgumentParser(description=__doc__)
    parser.add_argument('previous',type=Path)
    parser.add_argument('--from-version',choices=('2.36','2.37','2.37.1'),default='2.36')
    args=parser.parse_args()
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('google-chrome') or which('chromium'))
        try:inspect(browser,Path(temp),args.previous,args.from_version)
        finally:browser.close()
