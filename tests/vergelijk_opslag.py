"""KV-14. Gebruik een lokaal uitgepakte Kaatsvoetbal en een SSL-stand vóór dag 27."""
from argparse import ArgumentParser
from contextlib import contextmanager
from functools import partial
import gzip
from http.server import ThreadingHTTPServer
import json
from pathlib import Path
from shutil import which
from statistics import median
import subprocess
from tempfile import TemporaryDirectory
from threading import Thread
from time import perf_counter
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from browser import Handler,DIST,ZIP
from coach_upgrade import click
from wacht import wacht
from omvang49 import PREPARE

UPDATE="""async()=>{
 const reg=await navigator.serviceWorker.ready;
 try{await reg.update();return 'gelukt'}catch(e){return e.name}
}"""

class Server(Handler):
    broken=False
    errors=0

    def do_GET(self):
        if Server.broken and self.path.split('?')[0]=='/sw.js':
            Server.errors+=1
            self.send_response(200)
            self.send_header('Content-type','text/javascript')
            self.send_header('Content-length','1024')
            self.end_headers()
            self.wfile.write(b'// afgebroken')
            self.close_connection=True
        else:super().do_GET()

@contextmanager
def serve(folder):
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Server,directory=folder)) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        try:yield f'http://localhost:{server.server_port}/'
        finally:server.shutdown()

@contextmanager
def installed(browser,url,kv):
    context=browser.new_context(locale='nl-NL',viewport={'width':1366,'height':768})
    try:
        page=context.new_page()
        page.set_default_timeout(90000)
        page.on('dialog',lambda dialog:dialog.accept())
        page.goto(url)
        wacht(page,'!!navigator.serviceWorker.controller',timeout=90000)
        if not kv:expect(page.locator('#offline')).to_contain_text('Gereed voor offline spelen',timeout=90000)
        context.set_offline(True)
        times=[]
        for _ in range(3):
            start=perf_counter()
            assert page.reload().from_service_worker
            page.locator('#k75NewCareer' if kv else '.hero31 button').first.wait_for()
            times.append(ms(start))
        yield page, times
    finally:
        Server.broken=False
        context.close()

def ms(start):
    return round(1000*(perf_counter()-start))


def export(page,target,kv):
    if kv:
        page.locator('[data-k13exit]:visible').first.click()
        page.locator('#k14Manage').click()
        button=page.locator('#cmExport')
    else:
        click(page,'rulesworld')
        button=page.locator('[data-act=exportworld]')
    button.wait_for()
    start=perf_counter()
    with page.expect_download() as save:
        button.click()
    save.value.save_as(target)
    return ms(start)


def update(page,kv):
    Server.broken=True
    count=Server.errors
    page.context.set_offline(False)
    answer=page.evaluate(UPDATE)
    assert answer!='gelukt' and Server.errors>count
    page.context.set_offline(True)
    assert page.reload().from_service_worker
    if kv:page.locator('#k75Continue').click()
    else:page.locator('.hero31 [data-act^="load:"]').first.click()
    page.locator('[data-k13exit]:visible' if kv else '.bar15').first.wait_for()
    return answer


KV_STATE="""()=>{
 const leagues=[cm,...Object.values(cm.world)];
 return {day:cm.k121.d,phase:cm.phase,season:cm.season,format:cm.format,seconds:cm.duration,
  clubs:leagues.reduce((n,c)=>n+Object.keys(c.teams).length,0),
  leagues:leagues.map(c=>c.rounds.flat(2).filter(f=>f.score).length),
  first:cm.teams.c0.players[0].id,seed:cm.v16?.seed}
}"""


def kv_round(browser,url,root,oud=None):
    save=root/'oud-kv.json'
    with installed(browser,oud or url,True) as (p,_):
        bron=p.evaluate("()=>[KAATS_VERSION,KAATS_BUILD]")
        if oud:assert bron==['17.0','1'],bron
        p.locator('#k75NewCareer').click()
        p.locator('#careerSetup [data-k14m=nul]').click()
        p.locator('#cmNew').click()
        p.locator('[data-k13d=ff]:visible').first.wait_for()
        # De reguliere dagstap voor het opbouwen van de teststand. Stop
        # onmiddellijk op de eerste drukke competitieronde.
        p.evaluate("""async()=>{
          for(let i=0;i<80;i++){
           if(cm.phase==='league'&&K121.todayInfo()?.kind==='round')return;
           const result=await K121.step();
           if(!result?.moved&&!result?.again)throw Error('Kalender stopte '+JSON.stringify(result))
          }
          throw Error('Geen competitie aangetroffen')
        }""")
        before=p.evaluate(KV_STATE)
        export(p,save,True)
        print('KV-invoer',before,save.stat().st_size,flush=True)
    with installed(browser,url,True) as (p,times):
        doel=p.evaluate("()=>[KAATS_VERSION,KAATS_BUILD]")
        if oud:assert doel==['18.0','2'],doel
        print('KV-export en import',bron,doel,flush=True)
        p.locator('#k75NewCareer').click()
        with p.expect_file_chooser() as picker:p.locator('#cmLoad').click()
        start=perf_counter()
        picker.value.set_files(save)
        p.locator('[data-k13exit]:visible').first.wait_for()
        imported=ms(start)
        assert before==p.evaluate(KV_STATE)
        button=p.locator('[data-k13d=next]:visible').first
        button.wait_for()
        start=perf_counter()
        button.click()
        wacht(p,"day=>cm.k121.d!==day&&!wWorking",arg=before['day'],timeout=300000)
        elapsed=ms(start)
        after=p.evaluate(KV_STATE)
        played=sum(after['leagues'])-sum(before['leagues'])
        assert played==128 and after["day"]==before["day"]+1
        target=root/'nieuw-kv.json'
        exported=export(p,target,True)
        error=update(p,True)
        assert p.evaluate(KV_STATE)==after
        print('KV',dict(offline=times,median=median(times),read=imported,round=elapsed,games=played,
              download=exported,bytes=target.stat().st_size,update=error),after,flush=True)


def ssl_round(browser,url,root,checkpoint):
    save=root/'oud-ssl.json'
    subprocess.run(['node','--input-type=module','-e',PREPARE,checkpoint,save],check=True)
    before=json.loads(save.read_bytes())['w']
    assert before['unemployed20'] and before['day']==26
    with installed(browser,url,False) as (p,times):
        with p.expect_file_chooser() as picker:click(p,'import')
        start=perf_counter()
        picker.value.set_files(save)
        p.locator('.hero31 [data-act^="load:"]').first.click()
        p.locator('.bar15').wait_for()
        imported=ms(start)
        button=p.locator('[data-act=freeDay20]:visible').first
        button.wait_for()
        def one_day():
            button.click()
            p.locator('#stopDay').click()
            expect(p.locator('body')).not_to_have_attribute('aria-busy','true',timeout=300000)
        one_day() # dag 26 naar de ochtend van de eerste competitieronde
        ready=root/'dag27.json.gz'
        export(p,ready,False)
        old=json.loads(gzip.decompress(ready.read_bytes()))['w']
        assert old['day']==27
        # Volledig sluiten en hervatten na de gevraagde onderbreking.
        assert p.reload().from_service_worker
        p.locator('.hero31 [data-act^="load:"]').first.click()
        button.wait_for()
        start=perf_counter()
        one_day()
        elapsed=ms(start)
        target=root/'nieuw-ssl.json.gz'
        exported=export(p,target,False)
        after=json.loads(gzip.decompress(target.read_bytes()))['w']
        count=lambda w:sum(bool(f.get('sc')) for f in w['fixtures'])
        played=count(after)-count(old)
        assert played==128 and after['seed']==before['seed'] and after['day']==28
        current=[f for f in after['fixtures'] if f.get('sc') and f['day']==old['day']]
        assert len(current)==played
        click(p,'close')
        error=update(p,False)
        restored=root/'herstel-ssl.json.gz'
        export(p,restored,False)
        assert json.loads(gzip.decompress(restored.read_bytes()))['w']==after
        print('SSL',dict(offline=times,median=median(times),read=imported,round=elapsed,games=played,
              download=exported,bytes=target.stat().st_size,update=error,clubs=len(after['teams']),
              days=after['day']-old['day'],seed=before['seed'],source=save.stat().st_size,
              settings=[old['perHalf'],old['exact']],turns=sum(sum(r[0] for r in f['stats']) for f in current),
              reports=sum(bool(f.get('packed23') or f.get('analysis21')) for f in current)),flush=True)


if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('kv',type=Path)
    args.add_argument('voor_dag_27',type=Path)
    args.add_argument('--zip',type=Path,default=ZIP)
    args.add_argument('--oud',type=Path,help='Maak de invoer in een afzonderlijk uitgepakte 17.0 b1 voor import in 18.0 b2')
    options=args.parse_args()
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        directory=Path(temp)
        with ZipFile(options.zip) as current:current.extractall(directory/'site')
        b=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            print(b.version,flush=True)
            with serve(options.kv) as url:
                if options.oud:
                    with serve(options.oud) as oud:kv_round(b,url,directory,oud)
                else:kv_round(b,url,directory)
            with serve(directory/'site') as url:ssl_round(b,url,directory,options.voor_dag_27)
        finally:b.close()
