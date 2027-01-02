"""Eén lokale meetreeks voor installatie, oude film, bewaren en doorspelen.

De browser gebruikt een frisse opslag per meting. Alleen de dagmeting voegt
klokmetingen aan tijdelijke kopieën toe. Gebruik eigen simulatorbestanden.
"""
from argparse import ArgumentParser
from functools import partial
from hashlib import sha256
from http.server import ThreadingHTTPServer
import json
from os import getloadavg
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from threading import Thread
from time import monotonic
from zipfile import ZipFile
from playwright.sync_api import sync_playwright
from browser import Handler,DIST,ZIP
from oud_duel import installation,original,import_saved,export,comparison,played,archive
from wachttijd38 import measure,prepare,PREPARE


def record(name,**fields):
    print(json.dumps(dict(proef=name,belasting=getloadavg(),**fields),ensure_ascii=False),flush=True)


def playable(browser,folder,old,build,repeats):
    with installation(browser,folder,old,'oud') as p:
        prior,traces=original(p,folder)
    fixtures=played(prior)
    for i in range(repeats):
        with installation(browser,folder,build,f'nieuw-{i}') as p:
            ready=p.evaluate('performance.now()')
            size=p.evaluate("""async()=>{
              const list=await caches.keys(),entries=new Map();
              for(const key of list){
                const cache=await caches.open(key);
                for(const rq of await cache.keys()){
                  if(entries.has(rq.url))throw Error('Dubbele cachesleutel');
                  const response=await cache.match(rq),file=await response.blob();
                  entries.set(rq.url,[file.size,file.type.startsWith('audio/')]);
                }
              }
              const all=[...entries.values()];
              return {bestanden:all.length,cache:all.reduce((a,[n])=>a+n,0),
                      audio:all.filter(([,audio])=>audio).reduce((a,[n])=>a+n,0)};
            }""")
            assert size['bestanden'] and size['audio']
            import_saved(p,folder/'old.json')
            data=export(p,folder/f'import-{i}.json')
            comparison(prior,data)
            start=monotonic()
            result=archive(p,{k:fixtures[k] for k in traces})
            took=round(1000*(monotonic()-start),1)
            assert result==traces and result
            record('offline',reeks=i+1,installatieMs=round(ready,1),filmMs=took,
                   zetten=sum(len(x) for x in result.values()),**size)


def world(browser,folder,source,build,repeats,days):
    prepare(build,folder/'spel')
    previous={}
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=folder)) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        try:
            for i in range(repeats):
                for key in (days if i%2==0 else days[::-1]):
                    path=source/('before-1-'+key+'.v8.gz')
                    run(['node','--input-type=module','-e',PREPARE,path,folder/'invoer.json'],check=True)
                    data=measure(browser,f'http://127.0.0.1:{server.server_port}/spel/',int(not key.endswith('-close')),
                                 viewport={'width':390,'height':850})
                    assert data['clubs']==272 and data['exact'] and data['perHalf']==20
                    assert data['bytes0']>0 and data['bytes']>0
                    if key=='27':assert data['duels']==128,data
                    if key=='22':assert data['overstappen']>0,data
                    if key=='172-close':assert data['endYear']==2 and data['archief']==1,data
                    for field in ('initial','before','after','digest','duels','overstappen'):
                        assert previous.setdefault((key,field),data[field])==data[field],(key,field)
                    record(key,reeks=i+1,**data)
        finally:server.shutdown()


if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('oud',type=Path)
    args.add_argument('bron',type=Path)
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--herhaal',type=int,default=3)
    args.add_argument('--delen',nargs='+',choices=['offline','22','27','172-close'],default=['offline','22','27','172-close'])
    opt=args.parse_args()
    assert opt.herhaal>0
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-precise-memory-info'])
        try:
            with ZipFile(opt.archive) as z:
                record('versie',browser=browser.version,zip=opt.archive.stat().st_size,
                       bytes=sum(entry.file_size for entry in z.infolist()),
                       sha256=sha256(opt.archive.read_bytes()).hexdigest())
            if 'offline' in opt.delen:playable(browser,Path(temp),opt.oud,opt.archive,opt.herhaal)
            days=[key for key in opt.delen if key!='offline']
            if days:world(browser,Path(temp),opt.bron,opt.archive,opt.herhaal,days)
        finally:browser.close()
