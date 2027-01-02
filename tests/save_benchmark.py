"""Vergelijk twee uitgepakte releases met dezelfde lokale carrière-export."""
from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer
import json
from pathlib import Path
from shutil import which, copyfile
from tempfile import TemporaryDirectory
from threading import Thread
from zipfile import ZipFile
from playwright.sync_api import sync_playwright
from browser import Handler, ROOT, DIST, ZIP

MEASURE = """async repeats=>{
 const S=window.storeTest, now=()=>performance.now(), raw=await (await fetch('./example')).blob();
 const {w}=await S.readBackupFile(raw), id=w.id;
 if(!S.validWorld(w)||!Number.isSafeInteger(w.year)||w.year<1)throw Error('Ongeldige carrière');
 const count=k=>w.fixtures.reduce((n,f)=>n+(f[k]?new Blob([JSON.stringify(f[k])]).size:0),0);
 const result={seed:w.seed,year:w.year,day:w.day,games:w.fixtures.filter(f=>f.sc).length,
  json:new Blob([JSON.stringify(w)]).size,packed23:count('packed23'),analysis21:count('analysis21'),
  persist:typeof navigator.storage?.persist==='function',clone:[],write:[],read:[]};
 const out=await S.backupFile({format:'ssl-backup-1',w});
 result.exportBytes=out.size;
 const original=JSON.stringify(w);
 const start=now();await S.saveWorld(w);result.first=now()-start;
 const estimate=async()=>(await navigator.storage.estimate()).usageDetails?.indexedDB??null;
 result.quota=await estimate();
 const rows=await Promise.all((await S.keys()).map(async key=>{
  const db=await new Promise((ok,no)=>{const r=indexedDB.open('soccer-stars-leagues-v1');r.onerror=()=>no(r.error);r.onsuccess=()=>ok(r.result)});
  try{return await new Promise((ok,no)=>{
   const get=db.transaction('records').objectStore('records').get(key);
   get.onerror=()=>no(get.error);get.onsuccess=()=>ok(get.result);
  })}finally{db.close()}
 }));
 result.payload=rows.reduce((n,r)=>n+(r instanceof Blob?r.size:new Blob([JSON.stringify(r)]).size+(r?.packed20?.blob?.size||0)),0);
 result.parts=rows.length;
 for(let i=0;i<repeats;i++){
  const t=now(),copy=structuredClone(w);result.clone.push(now()-t);
  if(copy.day!==w.day)throw Error();
  copy.perHalf=i%2?20:16;
  const before=now();await S.saveWorld(copy);result.write.push(now()-before);
  const mid=now(),loaded=await S.read(id);result.read.push(now()-mid);
  loaded.perHalf=w.perHalf;
  if(JSON.stringify(loaded)!==original)throw Error('Verschil na herladen');
 }
 return result
}"""


def measure(browser, source, save, repeats, modules):
    with TemporaryDirectory(dir=DIST) as temp:
        path = Path(temp)
        with ZipFile(source) as source_zip:
            source_zip.extractall(path)
        copyfile(save, path / 'example')
        index = json.loads(modules.read_text())['ui/game.js'].index('world/storage.js')
        js = (path / 'ui/game.js').read_text() + f'\nwindow.storeTest=module{index};'
        server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=path))
        Thread(target=server.serve_forever, daemon=True).start()
        context = browser.new_context(locale='nl-NL', service_workers='block')
        try:
            page = context.new_page()
            page.route('**/ui/game.js', lambda r: r.fulfill(body=js, content_type='application/javascript'))
            page.goto(f'http://127.0.0.1:{server.server_port}/')
            return dict(version=source.name, chromium=browser.version, **page.evaluate(MEASURE, repeats))
        finally:
            context.close()
            server.shutdown()
            server.server_close()


if __name__ == '__main__':
    args = ArgumentParser()
    args.add_argument('save', type=Path)
    args.add_argument('--archive', type=Path, default=ZIP)
    args.add_argument('--modules', type=Path, default=ROOT/'src/bundles.json')
    args.add_argument('--repeats', type=int, default=5)
    options = args.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('google-chrome') or which('chromium'))
        try:
            print(json.dumps(measure(browser, options.archive, options.save, options.repeats, options.modules)))
        finally:
            browser.close()
