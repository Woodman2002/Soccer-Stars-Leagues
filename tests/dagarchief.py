"""Controleer de archiefcache in IndexedDB bij uitstroom na de seizoensgrens."""
from functools import partial
from http.server import ThreadingHTTPServer
import json
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from threading import Thread
from zipfile import ZipFile
from playwright.sync_api import sync_playwright
from browser import Handler, DIST, ROOT, ZIP


# Een kleine synthetische jaargrens om alleen de uitgestelde schoolkeuze
# en echt bewaren te toetsen. Geen speldagen of wedstrijden doorrekenen.
CHECK = """async ()=>{
 const w=C.createWorld('c0',23903);
 w.day=1;C.academy14.open(w);
 const id='p1lkchag-2';
 const {p,t}=Y.locate(w,id);
 w.year=t.intake14.year=5;
 w.history=[4,3,2,1].map(year=>({year}));
 p.contact45={year:5,school:t.id,clubs:[t.id],after:'outside'};
 await S.saveWorld(w);
 const read=await S.read(w.id);
 const x=Y.locate(read,id);
 const count=v=>v.globe20.retired.filter(a=>a[0]===id).length;
 if(count(read)||!x.p||x.p.contact45?.after!=='outside')throw Error('Begintoestand wijkt af');
 const result=Y.route42(read,x.t,x.p,read.year,true,{before:87,after:87});
 if(result!=='outside'||count(read)!==1)throw Error('Geen vastgelegde uitstroom');
 x.t.intake14.players.splice(x.t.intake14.players.indexOf(x.p),1);
 await S.saveWorld(read);
 const restored=await S.read(w.id);
 if(count(restored)!==1||Y.locate(restored,id).p)throw Error('Schoolverlater ontbreekt bij herladen');
 if(JSON.stringify(restored.history)!==JSON.stringify(w.history)||
   JSON.stringify(restored.globe20.retired)!==JSON.stringify(read.globe20.retired))
   throw Error('Onbedoelde archiefwijziging');
 return {id:w.id,speler:p.name,year:read.year,day:read.day,archief:count(restored)};
}"""


def run(browser, url, root):
    modules=json.loads((ROOT/'src/bundles.json').read_text())['ui/game.js']
    script=(root/'ui/game.js').read_text()
    script+='\nwindow.S=module%d;window.C=module%d;window.Y=talent29;' % (
        modules.index('world/storage.js'), modules.index('world/career.js'))
    context=browser.new_context(service_workers='block',locale='nl-NL')
    context.route('**/ui/game.js',lambda r:r.fulfill(body=script,content_type='application/javascript'))
    page=context.new_page()
    page.goto(url)
    state=page.evaluate(CHECK)
    page.reload()
    assert page.evaluate("""async id=>{
      const w=await S.read(id);
      return w.history.length===4&&w.globe20.retired.filter(r=>r[0]==='p1lkchag-2').length===1
    }""",state['id'])
    print(state,'na nieuwe pagina nog één keer aanwezig')
    context.close()


if __name__ == '__main__':
    with TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        directory=Path(temp)
        with ZipFile(ZIP) as archive:
            archive.extractall(directory)
        server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=directory))
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            run(browser,f'http://127.0.0.1:{server.server_port}/',directory)
        finally:
            browser.close()
            server.shutdown()
            server.server_close()
