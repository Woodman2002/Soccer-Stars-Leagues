"""Eén huur en één loonronde bij twee tabs en een afgebroken opslag."""
import json
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread
from tempfile import TemporaryDirectory
from shutil import which
from zipfile import ZipFile
from playwright.sync_api import sync_playwright
from browser import Handler,DIST,ROOT,ZIP

def check(browser,root):
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=root))
    Thread(target=server.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{server.server_port}/'
    context=browser.new_context(service_workers='block',locale='nl-NL')
    try:
        # Alleen in de tijdelijke proefcontext de al gebouwde modules
        # bereikbaar maken, precies zoals in de opslagtest.
        modules=json.loads((ROOT/'src/bundles.json').read_text())['ui/game.js']
        script=(root/'ui/game.js').read_text()
        for alias,key in {'S':'storage','C':'career','L':'loans','D':'deals','F':'finance'}.items():
            script+=f'\nwindow.{alias}=module{modules.index("world/"+key+".js")};'
        script+="""
        window.money=w=>{
         const t=w.teams.c0,s=w.teams.c1;
         return [w.day,t.cash,s.cash,t.flows?.signings||0,s.flows?.sales||0,t.flows?.playerPaid11||0,t.flows?.coachPaid11||0,
          t.flows?.fixed11||0,w.deals?.length||0,t.roster.filter(p=>p.loan).length];
        };
        window.hour=w=>{
         const worker='p1ucg9h-5';
         const rent=()=>L.borrow(w,'c1',worker,0,false,{rights:1,goal:0});
         if(!rent()||rent())throw Error('Dubbele huur of geen akkoord');
         return money(w);
        };
        window.week=w=>{
         w.day=D.payDay11(w,1);
         F.saleDay9(w);D.careerDay21(w);
         return money(w);
        };
        """
        context.route('**/ui/game.js',lambda r:r.fulfill(body=script,content_type='application/javascript'))
        a,b=context.new_page(),context.new_page()
        a.goto(url)
        key,before=a.evaluate("""async()=>{
         const w=C.createWorld('c0',23901);
         await S.saveWorld(w);
         return [w.id,money(w)];
        }""")
        b.goto(url)
        for tab in (a,b):
            tab.evaluate("async id=>{window.book=await S.read(id)}",key)
        actual=a.evaluate("async()=>{hour(book);await S.saveWorld(book);return money(book)}")
        assert actual[3:5]==[355,355]and actual[8:]==[1,1],actual
        assert round(before[1]-actual[1],3)==355==round(actual[2]-before[2],3)
        stale=b.evaluate("""async()=>{
         hour(book);
         try{await S.saveWorld(book);return false}catch(e){return e.message.includes('ander venster')}
        }""")
        assert stale
        assert a.evaluate("async id=>money(await S.read(id))",key)==actual
        b.close(run_before_unload=False)
        # Breek een werkelijke IndexedDB-transactie af bij het schrijven
        # van de nieuwe clubkas. De laatste volledige kopie moet overblijven.
        paid,aborted=a.evaluate("""async id=>{
         const copy=await S.read(id),expected=week(copy);
         if(!expected[5])throw Error('Geen loon betaald');
         const initial=IDBObjectStore.prototype.put;
         let aborted=false;
         IDBObjectStore.prototype.put=function(value,k){
          const result=initial.call(this,value,k);
          if(k===id){this.transaction.abort();aborted=true}
          return result
         };
         try{await S.saveWorld(copy);throw Error('Opslag niet onderbroken')}
         catch(e){if(!aborted||e.message==='Opslag niet onderbroken')throw e}
         finally{IDBObjectStore.prototype.put=initial}
         return [expected,aborted]
        }""",key)
        assert aborted and paid[0]==3
        a.reload()
        persisted,again,twice,imported=a.evaluate("""async id=>{
         const w=await S.read(id),persisted=money(w),again=week(w);
         await S.saveWorld(w);
         const fresh=await S.read(id),twice=week(fresh);
         await S.importBackup({format:'ssl-backup-1',w:structuredClone(fresh)},'ssl-81-nieuw');
         const imported=await S.read('ssl-81-nieuw');
         return [persisted,again,twice,week(imported)]
        }""",key)
        assert persisted==actual and paid==again==twice==imported,(persisted,actual,paid,again,twice,imported)
        print('Conflict tegengehouden, herhaald tekenen en herhaalde loonronde na import',actual,paid)
    finally:
        context.close()
        server.shutdown()
        server.server_close()

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        with ZipFile(ZIP) as archive:archive.extractall(temp)
        check(browser,Path(temp))
        browser.close()
