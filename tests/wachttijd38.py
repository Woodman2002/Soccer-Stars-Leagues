"""Vergelijk twee Pages-ZIP's met volledige V8-voorstanden uit tools/wereld.

Voorbeeld: python3 tests/wachttijd38.py voor.zip dist/sim-23901-20 2 3 4 5 7 11 28 42 49 56 63 77 18 2+10 172-close --herhaal 2
Alle meetcode leeft alleen in een tijdelijke kopie, buiten de distributie.
"""
import argparse
from hashlib import sha256
from http.server import ThreadingHTTPServer
from functools import partial
from os import getloadavg
from pathlib import Path
from subprocess import run
from shutil import which
from tempfile import TemporaryDirectory
from threading import Thread
from zipfile import ZipFile
import json
from playwright.sync_api import sync_playwright
from browser import ROOT,Handler,DIST,ZIP

# Preserve exact, serialized career input for all runs. V8 checkpoints
# are trusted local simulator output only, never arbitrary user uploads.
PREPARE="""
import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
const {w}=deserialize(gunzipSync(read(process.argv[1])));
if(Object.keys(w.teams).length!==272||w.perHalf!==20||!w.exact)throw Error('Geen volledige wereld');
write(process.argv[2],JSON.stringify(w));
"""

WORKER="""
const timing38={};
const time38=()=>performance.timeOrigin+performance.now();
self.addEventListener('message',e=>{if(e.data.job)timing38.ontvangen=time38()});
const original38=self.postMessage.bind(self);
self.postMessage=(data,...rest)=>{
 if(data.w){timing38.klaar=time38();data.timing38=timing38}
 return original38(data,...rest)
};
"""

UI="""
const time38=()=>performance.timeOrigin+performance.now();
const log38={};
window.Worker=class extends Worker{
 constructor(...args){
  log38.start=time38();
  super(...args);
  this.addEventListener('message',({data})=>{
   if(data.timing38){log38.resultaat=time38();Object.assign(log38,data.timing38)}
  });
 }
 postMessage(data,...rest){
  if(data.job)log38.verzonden=time38();
  return super.postMessage(data,...rest)
 }
};
"""

MEASURE="""async days=>{
 const {storage,career,log,now}=window.proef38;
 const sha=async data=>{
  const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(data)));
  return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('');
 };
 const frames=[];
 let heap=performance.memory?.usedJSHeapSize||0;
 const watch=setInterval(()=>{heap=Math.max(heap,performance.memory?.usedJSHeapSize||0)},50);
 let stop=false;
 const frame=t=>{frames.push(t);if(!stop)requestAnimationFrame(frame)};
 requestAnimationFrame(frame);
 const data=await (await fetch('../invoer.json')).json();
 const initial=await sha(data);
 const begin0=now();
 await storage.saveWorld(data);
 const bewaard0=now();
 const w=await storage.read(data.id);
 const gelezen0=now();
 await career.openCareer(w);
 const loaded=now();
 const before=await sha(career.getW());
 const day=w.day,year=w.year,fixtureCount=v=>v.fixtures.filter(f=>f.sc).length;
 const count=fixtureCount(w),deals=w.globe20?.transfers?.length||0;
 const archive=()=>storage.careerInfo(w.id);
 const size0=(await archive()).bytes;
 const options=days?{until:day+days-1,stop:false}:undefined;
 const start=now();
 await career.run(days?'advance':'season',options);
 const render=now();
 await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
 const ready=now();
 stop=true;clearInterval(watch);
 const ui=career.getW();
 if(days?ui.day!==day+days:ui.year!==year+1)throw Error('Andere dag bereikt '+[day,ui.day,year,ui.year]);
 const after=await sha(ui),readStart=now(),saved=await storage.read(w.id),read=now();
 const digest=await sha(saved);
 if(after!==digest)throw Error('Bewaarde wereld is veranderd bij herlezen');
 if(!log.resultaat)throw Error('Geen workerantwoord');
 const ms=(a,b)=>Math.round((a-b)*10)/10;
 const gaps=frames.slice(1).map((t,i)=>t-frames[i]).sort((a,b)=>b-a);
 return {initial,before,after,digest,day,year,endDay:ui.day,endYear:ui.year,
  history:w.history.length,archief:ui.history.length,clubs:Object.keys(ui.teams).length,
  duels:days?fixtureCount(ui)-count:0,overstappen:days?(ui.globe20?.transfers?.length||0)-deals:0,
  perHalf:w.perHalf,exact:w.exact,seed:w.seed,
  bytes0:size0,bytes:(await archive()).bytes,heap,frames:frames.length,maxGap:Math.round(gaps[0]||0),
  wegschrijven0:ms(bewaard0,begin0),lezen0:ms(gelezen0,bewaard0),openen0:ms(loaded,gelezen0),
  voorbereiden:ms(log.start,start),workerAanmaak:ms(log.verzonden,log.start),
  ladenEnHeen:ms(log.ontvangen,log.verzonden),rekenen:ms(log.klaar,log.ontvangen),
  terug:ms(log.resultaat,log.klaar),samenvoegen:ms(log.bewaren,log.resultaat),
  opslag:ms(log.bewaard,log.bewaren),weergave:ms(render,log.bewaard),
  tweeFrames:ms(ready,render),bedienbaar:ms(ready,start),herlezen:ms(read,readStart)};
}"""

def prepare(archive,folder):
    with ZipFile(archive) as z:z.extractall(folder)
    path=folder/'ui/game.js'
    file=path.read_text()
    bundles=json.loads((ROOT/'src/bundles.json').read_text())['ui/game.js']
    save="await saveWorld(next,job==='fixture');"
    end="return {careerAction,getW,openCareer,resumeWorldMatch};"
    assert file.count(save)==file.count(end)==1
    file=file.replace(save,"log38.bewaren=time38();"+save+"log38.bewaard=time38();")
    file=file.replace(end,"return {careerAction,getW,openCareer,resumeWorldMatch,run};")
    api="\nwindow.proef38={storage:module%d,career:module%d,log:log38,now:time38};" % (
        bundles.index('world/storage.js'),bundles.index('ui/career.js'))
    path.write_text(UI+file+api)
    worker=folder/'world/game-worker.js'
    worker.write_text(WORKER+worker.read_text())

def measure(browser,url,days,snapshot=None,*,viewport=None):
    context=browser.new_context(service_workers='block',locale='nl-NL',viewport=viewport or {'width':412,'height':915},has_touch=True,is_mobile=True)
    try:
        page=context.new_page()
        page.set_default_timeout(120000)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(url)
        page.locator('.hero31').wait_for()
        result=page.evaluate(MEASURE,days)
        if snapshot:
            # A complete independent replay in Node can then compare
            # all fields, including cross-runtime numeric differences.
            with page.expect_download() as save:
                page.evaluate("""()=>{
                  const a=document.createElement('a');
                  a.download='wereld.json';
                  a.href=URL.createObjectURL(new Blob([JSON.stringify(proef38.career.getW())]));
                  a.click();
                }""")
            save.value.save_as(snapshot)
        assert not errors,errors
        return result
    finally:
        context.close()

def benchmark(browser,folder,source,days,repeat,output):
    records={}
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=folder)) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        try:
            for index in range(repeat):
                for i,scenario in enumerate(days):
                    day,_,count=scenario.partition('+')
                    n=0 if day.endswith('-close') else int(count or 1)
                    year,sep,today=day.partition('-')
                    slot=day if sep and today!='close' else '1-'+day
                    path=source/('before-'+slot+'.v8.gz')
                    run(['node','--input-type=module','-e',PREPARE,path,folder/'invoer.json'],check=True)
                    order=['voor','na'] if (i+index)%2==0 else ['na','voor']
                    for build in order:
                        snapshot=(output/(scenario+'-'+build+'.json')) if output and not index else None
                        result=measure(browser,f'http://127.0.0.1:{server.server_port}/{build}/',n,snapshot)
                        row=dict(scenario=scenario,ronde=index,build=build,load=getloadavg()[0],**result)
                        print(json.dumps(row),flush=True)
                        values=records.setdefault(scenario,[])
                        if values:
                            for key in ('initial','before','after','digest','duels','endDay','endYear'):
                                assert values[0][key]==row[key],(scenario,build,key,values[0][key],row[key])
                        values.append(row)
        finally:server.shutdown()

if __name__=='__main__':
    args=argparse.ArgumentParser()
    args.add_argument('vorige',type=Path)
    args.add_argument('map',type=Path)
    args.add_argument('dagen',nargs='+')
    args.add_argument('--huidige',type=Path,default=ZIP)
    args.add_argument('--herhaal',type=int,default=2)
    args.add_argument('--uitkomsten',type=Path,help='Nieuwe map voor gelijkheid38.mjs. Bewaar de volledige spelstanden alleen lokaal.')
    a=args.parse_args()
    if a.uitkomsten:a.uitkomsten.mkdir()
    with TemporaryDirectory(dir=DIST) as directory,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-precise-memory-info'])
        versions={'voor':a.vorige,'na':a.huidige}
        folder=Path(directory)
        try:
            print(json.dumps(dict(browser=browser.version,zip={k:sha256(v.read_bytes()).hexdigest() for k,v in versions.items()})),flush=True)
            for build,archive in versions.items():prepare(archive,folder/build)
            benchmark(browser,folder,a.map,a.dagen,a.herhaal,a.uitkomsten)
        finally:browser.close()
