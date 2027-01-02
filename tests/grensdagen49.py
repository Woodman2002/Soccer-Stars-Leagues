"""Vergelijk twee onafhankelijke takken rond inschrijving, transfertermijnen en jaarafsluiting.

Gebruik alleen zelfgemaakte of vertrouwde simulatiebestanden. Het spel krijgt JSON.
Bij --oud wordt de bron op hetzelfde adres met de gecontroleerde 2.48-ZIP ingevoerd.
"""
from argparse import ArgumentParser
from functools import partial
from hashlib import sha256
from http.server import ThreadingHTTPServer
import json
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from threading import Thread
from zipfile import ZipFile
from playwright.sync_api import sync_playwright
from browser import Handler, DIST, ROOT, ZIP
from archive import FINGERPRINT
from opslag49 import RAW

ORIGINAL='e9fcf68304bfeded207a97adbd822e9fe3ca0fa96ac6fa0d766d10559562cca1'
MAKE_SOURCE="""
import {readFileSync,writeFileSync} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
const [source,dest]=process.argv.slice(1);
const binary=readFileSync(source),content=source.endsWith('.gz')?gunzipSync(binary):binary;
if(source.includes('.v8')){
 const {w}=deserialize(content);
 writeFileSync(dest,JSON.stringify({format:'ssl-backup-1',w}));
}else writeFileSync(dest,content);
"""
COMMON="""
const id='ssl-4971-bron',copy='ssl-4972-kopie',archive='ssl-4973-vervolg';
const fingerprint="""+FINGERPRINT+""";
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const summary=w=>({day:w.day,year:w.year,finished:!!w.finished,prepared:w.prepared,entry:w.registered42,
    teams:Object.keys(w.teams).length,players:Object.values(w.teams).reduce((n,t)=>n+t.roster.length,0),
    matches:w.fixtures.filter(f=>f.sc).length,planned:w.forward14?.length||0,history:w.history.length,
    retired:w.globe20.retired.length,deals:w.globe20.transfers?.length||0,bankrupt:w.estates22?.length||0});
const check=async (key,expected)=>{
 const w=await S.read(key);
 if(!w||!S.validWorld(w)||!same(await fingerprint(w),expected))throw Error('Stand wijkt af: '+key);
 return w;
};
const bytes=async key=>{
 const record=await S.careerInfo(key),meta=await S.read('meta/'+key);
 return {bytes:record.bytes,usage:(await navigator.storage.estimate()).usage,revision:meta.revision44,days:Object.keys(meta.reports||{}).length};
};
"""
SEED="""async()=>{"""+COMMON+"""
const data=await S.readBackupFile(await (await fetch('./stand.dat',{cache:'no-store'})).blob());
const digests=await fingerprint(data.w);
await S.importBackup(data,id);
const stored=await check(id,digests);
return {digests,before:summary(stored),initial:await bytes(id)};
}"""
INTERRUPT="""async ({step,digests})=>{"""+COMMON+"""
const w=await check(id,digests);
const wait=new Promise((ok,no)=>{
 const fail=e=>no(Error('Geen onderbreking op '+step+': '+e));
 if(step==='migratie'){
  const put=IDBObjectStore.prototype.put;
  IDBObjectStore.prototype.put=function(value,key){
   const req=put.call(this,value,key);
   if(key==='meta/'+id)req.addEventListener('success',()=>{
    const again=()=>{this.getKey(key).onsuccess=again};
    again();ok({target:key,newRevision:value.revision44});
   });
   return req;
  };
  S.saveWorld(w).then(()=>window.early=true,fail);
 }else{
  const blob=Response.prototype.blob;
  Response.prototype.blob=async function(){
   const data=await blob.call(this);
   ok({compressed:data.size});
   return new Promise(()=>{});
  };
  S.download({format:'ssl-backup-1',w},'onderbroken.json',()=>window.early=true).catch(fail);
 }
});
return await wait;
}"""
PLAY="""async ({digests,initial})=>{"""+COMMON+"""
const w=await check(id,digests),m=await bytes(id);
if(m.revision!==initial.revision||m.bytes!==initial.bytes)throw Error('Bron beschadigd tijdens afbreken');
await S.saveWorld(w);
const migrated=await bytes(id);
if(migrated.revision!==initial.revision+1)throw Error('Migratie niet eenmaal verwerkt');
const data=await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}));
await S.importBackup(data,copy);
const branch=await check(copy,digests),both=await bytes(copy);
const step=x=>{
 if(x.finished){if(!C.newSeason(x))throw Error('Geen jaarovergang');}
 else C.advance(x,{until:x.day,stop:false});
};
step(w);step(branch);
const end=await fingerprint(w),other=await fingerprint(branch);
if(!same(end,other))throw Error('Andere uitkomst na terugimport, groepen '+end.flatMap((x,i)=>x===other[i]?[]:[i]));
if(same(end,digests))throw Error('Geen voortgang');
await S.saveWorld(branch);
await check(id,digests);
const checked=await check(copy,end);
await S.importBackup(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w:checked})),archive);
return {end,after:summary(checked),migrated,both};
}"""
DONE="""async ({digests,end})=>{"""+COMMON+"""
await check(id,digests);await check(copy,end);await check(archive,end);
return {keys:(await S.keys()).length,final:await bytes(copy)};
}"""


RECOVER="""async ({digests,end})=>{"""+COMMON+"""
const tx="""+RAW+""",target='ssl-4974-herstel';
const packed=await tx(archive,(s,key)=>s.get(key));
const blob=packed.packed20?.blob;
if(!(blob instanceof Blob))throw Error('Geen afgesloten seizoenen');
const state=()=>tx(archive,(s,key)=>s.get(key));
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await b.arrayBuffer())));
const original=await hash(blob);
await S.remove('meta/'+archive);
// Damage only the copy. A valid header in the main world is insufficient.
const damaged=new Uint8Array(await blob.arrayBuffer());
damaged[0]^=1;
packed.packed20.blob=new Blob([damaged]);
await tx(archive,(s,key)=>s.put(packed,key));
const keys=await S.keys();
let rejected=false;
try{await S.recoverCareer(archive,target)}catch{rejected=true}
if(!rejected||!same(keys,await S.keys()))throw Error('Beschadigd archief niet geblokkeerd');
packed.packed20.blob=blob;
await tx(archive,(s,key)=>s.put(packed,key));
await S.recoverCareer(archive,target);
const recovered=await check(target,end);
await check(id,digests);await check(copy,end);
if(await S.read('meta/'+archive)||!same(await hash((await state()).packed20.blob),original))
 throw Error('Bronbestand aangepast');
return {archive:blob.size,years:recovered.history.length,retired:recovered.globe20.retired.length};
}"""


def exercise(browser,folder,old,checkpoints):
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=folder)) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        url=f'http://127.0.0.1:{server.server_port}/'
        modules=json.loads((ROOT/'src/bundles.json').read_text())['ui/game.js']
        code={}
        for archive in [old,ZIP]:
            with ZipFile(archive) as source:
                code[archive]=source.read('ui/game.js').decode()+'\nwindow.S=module%d;window.C=module%d;' % (
                    modules.index('world/storage.js'),modules.index('world/career.js'))
                if archive==ZIP:source.extractall(folder)
        for path in checkpoints:
            fingerprint=sha256(path.read_bytes()).hexdigest()
            run(['node','--input-type=module','-e',MAKE_SOURCE,str(path),str(folder/'stand.dat')],check=True)
            print(path.name,fingerprint,flush=True)
            context=browser.new_context(service_workers='block',locale='nl-NL')
            def tab(archive):
                p=context.new_page()
                p.route('**/ui/game.js',lambda r:r.fulfill(body=code[archive],content_type='application/javascript'))
                p.goto(url)
                return p
            try:
                p=tab(old)
                state=p.evaluate(SEED)
                p.close()
                print('Bron',state['before'],state['initial'],flush=True)
                if state['before']['history']:
                    for step in ['export','migratie']:
                        p=tab(ZIP)
                        info=p.evaluate(INTERRUPT,dict(state,step=step))
                        assert not p.evaluate('window.early')
                        p.close(run_before_unload=False)
                        print('Venster gesloten tijdens',step,info,flush=True)
                p=tab(ZIP)
                state.update(p.evaluate(PLAY,state))
                p.close()
                print('Speeldag',state['after'],'na migratie',state['migrated'],'2 exemplaren',state['both'],flush=True)
                p=tab(ZIP)
                result=p.evaluate(DONE,state)
                print('Drie standen na herstart gelijk aan respectieve bron of vervolg',result,flush=True)
                if state['after']['history']:
                    print('Afgesloten archief, beschadiging geblokkeerd en origineel daarna hersteld',p.evaluate(RECOVER,state),flush=True)
                assert fingerprint==sha256(path.read_bytes()).hexdigest()
            finally:
                context.close()
        server.shutdown()


if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('--oud',type=Path)
    args.add_argument('standen',type=Path,nargs='+')
    options=args.parse_args()
    old=options.oud or ZIP
    if options.oud:assert sha256(old.read_bytes()).hexdigest()==ORIGINAL
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            print('Opslagmodules',old.name,ZIP.name,sha256(ZIP.read_bytes()).hexdigest(),browser.version,flush=True)
            exercise(browser,Path(temp),old,options.standen)
        finally:browser.close()
