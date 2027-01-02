"""Meet in een leeg Chromiumprofiel de bytes van dezelfde vertrouwde V8-standen."""
from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer
import json
from pathlib import Path
from shutil import which
import subprocess
from tempfile import TemporaryDirectory
from threading import Thread
from zipfile import ZipFile
from playwright.sync_api import sync_playwright
from browser import Handler, DIST, ROOT, ZIP

PREPARE="""
import {readFileSync,writeFileSync} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
const buffer=readFileSync(process.argv[1]);
const {w}=deserialize(buffer[0]===31&&buffer[1]===139?gunzipSync(buffer):buffer);
writeFileSync(process.argv[2],JSON.stringify({format:'ssl-backup-1',w}));
"""

MEASURE="""async()=>{
 const bytes=value=>new Blob([JSON.stringify(value)]).size;
 const file=await (await fetch('./bron')).blob(), data=await S.readBackupFile(file);
 const id=data.w.id,source=JSON.stringify(data.w);
 const start=performance.now();
 await S.importBackup(data,id);
 const imported=performance.now(),w=await S.read(id);
 if(JSON.stringify(w)!==source)throw Error('Niet alle bronvelden zijn teruggelezen');
 const info=await S.careerInfo(id),g=w.globe20;
 const db=await new Promise((ok,no)=>{
  const req=indexedDB.open('soccer-stars-leagues-v1');
  req.onsuccess=()=>ok(req.result);req.onerror=()=>no(req.error)
 });
 const [core,meta,days]=await new Promise((ok,no)=>{
  const tx=db.transaction('records','readonly'),s=tx.objectStore('records');
  const rows=[s.get(id),s.get('meta/'+id),s.getAll(IDBKeyRange.bound([id],[id,[]]))];
  tx.oncomplete=()=>ok(rows.map(r=>r.result));tx.onabort=()=>no(tx.error)
 });
 db.close();
 const parts={core:bytes(core),meta:bytes(meta),archive:core.packed20?.blob?.size||0,
   reports:days.reduce((n,x)=>n+x.size,0)};
 if(Object.values(parts).reduce((a,b)=>a+b,0)!==info.bytes)throw Error('Dubbele of ontbrekende onderdelen');
 const stats={year:w.year,day:w.day,finished:!!w.finished,seed:w.seed,matches:w.fixtures.filter(f=>f.sc).length,
  json:bytes(w),fixtures:bytes(w.fixtures),history:bytes(w.history),teams:bytes(w.teams),
  closed:bytes({history:w.history,retired:g.retired,awards:g.awards,yearly:g.yearly,
   archivedDeals:(g.transfers||[]).filter(row=>row[0]<w.year)}),
  payload:info.bytes,days:days.length,parts,importMs:Math.round(imported-start)};
 const usage=async()=> (await navigator.storage.estimate()).usageDetails?.indexedDB??null;
 stats.initialUsage=await usage();
 const put=IDBObjectStore.prototype.put,changes=[];
 IDBObjectStore.prototype.put=function(v,k){
  if(Array.isArray(k))changes.push(k);return put.call(this,v,k)
 };
 stats.saveMs=[];
 try{
  for(let n=0;n<3;n++){
   const t=performance.now();await S.saveWorld(w);stats.saveMs.push(Math.round(performance.now()-t));
   if(JSON.stringify(await S.read(id))!==source||changes.length)throw Error('Ongewijzigde stand opnieuw opgeslagen met verschil')
  }
 }finally{IDBObjectStore.prototype.put=put}
 stats.afterSave=(await S.careerInfo(id)).bytes;
 stats.afterSaveUsage=await usage();
 const exported=await S.backupFile(data);
 stats.exportBytes=exported.size;
 const copy=await S.readBackupFile(exported),second='ssl-vergelijk';
 if(JSON.stringify(copy.w)!==source)throw Error('Export gewijzigd');
 await S.importBackup(copy,second);
 if(JSON.stringify({...await S.read(second),id})!==source||JSON.stringify(await S.read(id))!==source)
  throw Error('Verschil na terugimport');
 stats.twoCopiesUsage=await usage();
 return stats
}"""

def run(browser,archive,checkpoints):
    with TemporaryDirectory(dir=DIST) as tmp:
        folder=Path(tmp)
        with ZipFile(archive) as source:source.extractall(folder)
        modules=json.loads((ROOT/'src/bundles.json').read_text())['ui/game.js']
        script=(folder/'ui/game.js').read_text()+'\nwindow.S=module%d;' % modules.index('world/storage.js')
        server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=folder))
        Thread(target=server.serve_forever,daemon=True).start()
        try:
            for path in checkpoints:
                subprocess.run(['node','--input-type=module','-e',PREPARE,path,folder/'bron'],check=True)
                context=browser.new_context(service_workers='block',locale='nl-NL')
                context.route('**/ui/game.js',lambda r:r.fulfill(body=script,content_type='application/javascript'))
                try:
                    page=context.new_page()
                    page.goto(f'http://127.0.0.1:{server.server_port}/')
                    print(json.dumps(dict(zip=archive.name,browser=browser.version,
                          source=path.name,**page.evaluate(MEASURE))),flush=True)
                finally:context.close()
        finally:
            server.shutdown()
            server.server_close()


if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('bron',type=Path,nargs='+')
    args.add_argument('--zip',type=Path,default=ZIP)
    options=args.parse_args()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:run(browser,options.zip,options.bron)
        finally:browser.close()
