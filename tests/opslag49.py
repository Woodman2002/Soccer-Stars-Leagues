"""Regressies voor twee vensters, verdwenen dagen en herstellen vanuit het menu."""
from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer
import json
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from threading import Thread
from zipfile import ZipFile
from playwright.sync_api import sync_playwright, expect
from browser import Handler, DIST, ROOT, ZIP
from coach_upgrade import click, install, export, seed_next_draw

# Directe toegang alleen in een tijdelijk testprofiel. Geen toegevoegd spelgedrag.
RAW = """async (id,fn)=>{
 const db=await new Promise((ok,no)=>{
  const r=indexedDB.open('soccer-stars-leagues-v1');
  r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)
 });
 try{return await new Promise((ok,no)=>{
   const tx=db.transaction('records','readwrite'),s=tx.objectStore('records');
   const r=fn(s,id);
   tx.oncomplete=()=>ok(r?.result);tx.onabort=()=>no(tx.error)
 })}finally{db.close()}
}"""

def storage(browser, root):
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=root))
    Thread(target=server.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{server.server_port}/'
    context=browser.new_context(service_workers='block',locale='nl-NL')
    try:
        modules=json.loads((ROOT/'src/bundles.json').read_text())['ui/game.js']
        script=(root/'ui/game.js').read_text()
        script+='\nwindow.S=module%d;window.C=module%d;window.raw=%s;' % (
            modules.index('world/storage.js'),modules.index('world/career.js'),RAW)
        for alias,key in {'M':'market','F':'finance','V':'licence','E':'abroad'}.items():
            script+=f'\nwindow.{alias}=module{modules.index("world/"+key+".js")};'
        context.route('**/ui/game.js',lambda r:r.fulfill(body=script,content_type='application/javascript'))
        a,b=context.new_page(),context.new_page()
        a.goto(url)
        key=a.evaluate("""async()=>{
          const w=C.createWorld('c0',23903,['c0','c1','c2','c3']);
          C.advance(w,{until:5,stop:false});
          await S.saveWorld(w);
          return w.id
        }""")
        b.goto(url)
        b.evaluate("""async id=>{
          const w=await S.read(id);
          const f=w.fixtures.find(f=>!f.sc&&[f.h,f.a].includes(w.club));
          const state={m:C.matchFor(w,f),worldId:id,year:w.year,fid:f.id,controls:[f.h===w.club?0:1]};
          await S.put('match/'+id,state);
          if((await S.read('match/'+id))?.fid!==f.id)throw Error('Actueel duel ontbreekt');
        }""",key)
        b.close(run_before_unload=False)
        stale=a.evaluate("""async id=>{
          try{await S.read('match/'+id);return false}catch(e){return e.message.includes('ander venster')}
        }""",key)
        repaired=a.evaluate("""async id=>{
          const w=await S.read(id),saved=await S.read('match/'+id);
          const days=async()=>(await S.keys()).filter(k=>Array.isArray(k)&&k[0]===id);
          const keys=await days();
          if(keys.length<2)throw Error('Te weinig speeldagen');
          await S.remove(keys[0]);
          try{await S.read(id);throw Error('Ontbrekend verslag geopend')}catch(e){
           if(!e.message.includes('ontbreekt'))throw e
          }
          const put=IDBObjectStore.prototype.put,changes=[];
          IDBObjectStore.prototype.put=function(v,k){
           if(Array.isArray(k))changes.push(k);return put.call(this,v,k)
          };
          try{await S.saveWorld(w)}finally{IDBObjectStore.prototype.put=put}
          const repaired=JSON.stringify(await days())===JSON.stringify(keys);
          if(!repaired)return false;
          if(JSON.stringify(w)!==JSON.stringify(await S.read(id))||
             JSON.stringify(saved)!==JSON.stringify(await S.read('match/'+id))||
             JSON.stringify(changes)!==JSON.stringify([keys[0]]))throw Error('Afwijkende reparatie');
          // Keep the length and original index. A repeated save should
          // repair a damaged gzip too, without ever accepting it on load.
          const blob=await raw(id,s=>s.get(keys[0]));
          const data=new Uint8Array(await blob.arrayBuffer());
          data[data.length-1]^=1;
          await raw(id,s=>s.put(new Blob([data]),keys[0]));
          try{await S.read(id);throw Error('Gewijzigde bytes geaccepteerd')}catch(e){
           if(!e.message.includes('ontbreekt'))throw e
          }
          await S.saveWorld(w);
          if(JSON.stringify(w)!==JSON.stringify(await S.read(id)))throw Error('Beschadigde dag niet hersteld');
          // Delete a different day after the list was read, before commit.
          const original=SubtleCrypto.prototype.digest,onFailure=S.onFailure;
          const before=JSON.stringify(await S.read('meta/'+id));
          let removed=false,failed=false;
          try{
           S.onFailure=null;
           SubtleCrypto.prototype.digest=async function(...args){
            if(!removed){removed=true;await S.remove(keys[1])}
            return original.apply(this,args)
           };
           await S.saveWorld(w)
          }catch{failed=true}
          finally{SubtleCrypto.prototype.digest=original;S.onFailure=onFailure}
          if(!removed||!failed||JSON.stringify(await S.read('meta/'+id))!==before)
           throw Error('Onvolledige wereld vastgelegd tijdens bewaren');
          await S.saveWorld(w);
          return JSON.stringify(await S.read(id))===JSON.stringify(w)
        }""",key)
        dangling=a.evaluate("""async()=>{
          const w=C.createWorld('c0',23904,['c0','c1','c2','c3']);
          await S.saveWorld(w);
          w.fixtures[0].packed23=null;
          await raw(w.id,(s,id)=>s.put(w,id));
          try{await S.read(w.id);return false}catch(e){return e.message.includes('ontbreekt')}
        }""")
        print({'duel_uit_verkeerd_venster_geblokkeerd':stale,'verdwenen_dag_hersteld':repaired,
               'lege_verwijzing_herkend':dangling},flush=True)
        if stale and repaired and dangling:
            print(a.evaluate("""async()=>{
             const check=async w=>{
              const format='ssl-backup-1',id=w.id+'-kopie';
              const original=JSON.stringify(w);
              await S.saveWorld(w);
              const local=await S.read(w.id);
              if(JSON.stringify(local)!==original)throw Error('Lokale gegevens gewijzigd');
              const backup=await S.readBackupFile(await S.backupFile({format,w:local}));
              await S.importBackup(backup,id);
              const copy=await S.read(id);
              if(JSON.stringify({...copy,id:w.id})!==original)throw Error('Overdracht gewijzigd');
              const schools=Object.values(copy.globe20.nations).filter(n=>n.employer42);
              if(!schools.length||schools.some(n=>E.employer42(copy,n.employer42.id).roster!==n.depth21))
               throw Error('Externe werkgever niet meer gekoppeld');
              return copy
             };
             const w=C.createWorld('c0',34733);
             w.day=1;
             for(const t of Object.values(w.teams))F.licence9(w,t);
             const first=w.free.find(p=>M.offer(w,'free',p.id,0));
             if(!first||w.offers[0].state!=='open')throw Error('Geen open bod');
             const open=await check(w);
             const crisis=C.createWorld('c0',34734);
             crisis.day=1;
             for(const t of Object.values(crisis.teams))F.licence9(crisis,t);
             crisis.day=17;F.groundYear42(crisis,true);
             const f=crisis.fixtures.find(f=>f.type==='league'&&f.h!=='c0'&&f.a!=='c0');
             crisis.day=f.day;
             C.simulateFixture(crisis,f,true);
             crisis.day=35; // eerste hoorzitting na de gespeelde wedstrijd
             const t=crisis.teams[f.h];
             t.cash=-1e9;t.deadline22={year:crisis.year,day:crisis.day};
             V.distress22(crisis);
             if(!f.withdrawn22||!crisis.estates22.length||t.licence.action!=='bankrupt')throw Error('Geen faillissement');
             const after=await check(crisis);
             return {bod:open.offers[0].name,boedels:after.estates22.length,sanctie:after.teams[f.h].licence.action}
            }"""),flush=True)
        return stale and repaired and dangling
    finally:
        context.close()
        server.shutdown()
        server.server_close()


def menu(browser,zip_path,root):
    with install(browser,zip_path,touch=True) as p:
        hero=p.locator('.hero31 [data-act^="load:"]')
        def active():
            return hero.first.get_attribute('data-act').split(':')[1]
        for seed in [1421,1422]:
            click(p,'setup:custom')
            seed_next_draw(p,seed)
            click(p,'newcustom')
            if seed==1421:original=export(p,root/'eigen.json')
            p.locator('header.mast [data-act=home]').click()
            expect(p.locator('#saves summary')).to_contain_text(str(seed-1420)+' carrière')
        first,second=original['id'],active()
        assert first!=second
        p.locator('#saves summary').click()
        click(p,'load:'+first)
        p.locator('header.mast [data-act=home]').click()
        assert active()==first,'De laatst gekozen carrière is niet actief'
        assert p.reload().from_service_worker and active()==first
        raw=lambda op:p.evaluate('id=>('+RAW+')(id,'+op+')',first)
        raw('(s,id)=>s.put({corrupt:true},id)')
        click(p,'load:'+first)
        expect(p.locator('#sheet[open]')).to_contain_text('back-up',ignore_case=True)
        with p.expect_file_chooser() as picker:
            p.locator('#sheet [data-act=import]').click()
        picker.value.set_files(root/'eigen.json')
        expect(p.locator('#saves summary')).to_contain_text('3 carrières')
        restored=active()
        assert restored not in (first,second)
        assert raw('(s,id)=>s.get(id)')=={'corrupt':True}
        click(p,'load:'+restored)
        reread=export(p,root/'hersteld.json')
        assert {**reread,'id':first}==original
        # Chromium weet dat de aanvraag strandt, de webpagina krijgt
        # uitsluitend het aanmaken en aanvragen van de download te zien.
        click(p,'rulesworld')
        session=p.context.new_cdp_session(p)
        session.send('Page.setDownloadBehavior',{'behavior':'deny'})
        with p.expect_download() as canceled:
            click(p,'exportworld')
        assert canceled.value.failure()=='canceled'
        expect(p.locator('#saveResult')).to_have_text('Bestand gemaakt. Download aangevraagd. Controleer je downloads.')
        print('Offline hervatten en herstel als afzonderlijke derde carrière',first,second,restored,flush=True)


if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('--zip',type=Path,default=ZIP)
    args.add_argument('--alleen-opslag',action='store_true')
    options=args.parse_args()
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        directory=Path(temp)
        with ZipFile(options.zip) as archive:archive.extractall(directory)
        b=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            ok=storage(b,directory)
            if not options.alleen_opslag:menu(b,options.zip,directory)
            assert ok
        finally:b.close()
