"""Vergelijk twee lokale spellen op een herhaalbare route met ADO Den Haag.

Het tweede spel komt uitsluitend uit de meegegeven uitgepakte map.
Zoektijd is hier de tijd van de automatische proef om de knop te vinden.
Dit zegt niets over het begrip of de leessnelheid van een persoon.
"""
import re
from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from json import dumps
from pathlib import Path
from shutil import which
from threading import Thread
from time import perf_counter
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP
from taken49 import Run,denhaag

def target(button,game,key,start):
    at=perf_counter()
    rank,inside,text=button.evaluate("""e=>{
     e=e.closest('button')||e;
     const buttons=[...document.querySelectorAll('button')].filter(n=>n.getClientRects().length&&!n.disabled);
     const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
     const seen=e.contains(document.elementFromPoint(x,y));
     return [buttons.indexOf(e)+1||null,seen,(e.getAttribute('aria-label')||e.innerText).slice(0,40)];
    }""")
    print(dumps(dict(spel=game,taak=key,zoek_ms=round((at-start)*1000),knop=rank,
         direct=inside,tekst=text),ensure_ascii=False),flush=True)

class Check(Run):
    def tap(self,key):
        if getattr(self,'label',None) and not self.steps:
            start=perf_counter()
            button=self.one().locator('[data-act="'+key+'"]:visible').first if isinstance(key,str) else key
            expect(button).to_be_visible(timeout=5000)
            target(button,self.version,self.label,start)
        super().tap(key)

class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass

def compare(browser,source,shots):
    assert (source/'index.html').is_file(),source
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=source))
    Thread(target=server.serve_forever,daemon=True).start()
    try:
        p=browser.new_page(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True,locale='nl-NL')
        p.set_default_timeout(12000)
        p.on('dialog',lambda a:a.accept())
        url='http://127.0.0.1:'+str(server.server_port)+'/'
        p.route('**/*',lambda route:route.continue_() if route.request.url.startswith(url) else route.abort())
        p.goto(url)
        def control(key):
            if key.startswith(('#','.','[')):return p.locator(key+':visible').first
            return p.get_by_text(key,exact=True).filter(visible=True).first
        def step(task,key,finished):
            start=perf_counter()
            button=control(key)
            expect(button).to_be_visible()
            target(button,'KV',task,start)
            button.tap()
            end=control(finished) if isinstance(finished,str) else p.get_by_text(finished).filter(visible=True).first
            expect(end).to_be_visible(timeout=30000)
            print(dumps(dict(spel='KV',taak=task,ms=round(1000*(perf_counter()-start)),
                        acties=1),ensure_ascii=False),flush=True)
            if shots:p.screenshot(path=shots/('KV-'+task+'.png'),animations='disabled')
        step('nieuw','#k75NewCareer','#mStartFixed')
        step('clubkeuze','#mStartFixed','#cmNew')
        step('start','#cmNew','[data-k13nav=menu]')
        step('menu','[data-k13nav=menu]','#k13Exit')
        step('afsluiten','#k13Exit','#k75Continue')
        step('hervat','#k75Continue','.k13date')
        expect(p.locator('body')).to_contain_text(re.compile('ADO DEN HAAG',re.I))
        before=control('.k13date').inner_text()
        step('agenda','.k13date','[data-k13back]')
        step('terug','[data-k13back]','[data-k13nav=home]')
        if not p.locator('.k13date:visible').count():
            step('terug-naar-overzicht','[data-k13nav=home]','.k13date')
        assert control('.k13date').inner_text()==before
        step('dag','Volgende dag',re.compile('11 augustus'))
        assert control('.k13date').inner_text()!=before
        # Deliberately open the wrong section once and restore the original task.
        day=control('.k13date').inner_text()
        expect(p.locator('body')).to_contain_text('Je contract ligt klaar')
        deadline=p.get_by_text(re.compile('Reageer vóór')).first.inner_text()
        step('verkeerde-ingang','.k13mail','[data-k13back]')
        step('herstel','[data-k13back]','.k13date')
        assert day==control('.k13date').inner_text()
        expect(p.locator('body')).to_contain_text(deadline)
        expect(p.locator('body')).to_contain_text('Je contract ligt klaar')
        step('contract-lezen','Bekijk het voorstel',re.compile('Ik teken dit contract|Ik stel iets anders voor|Ik zie ervan af',re.I))
        p.close()
    finally:
        server.shutdown()
        server.server_close()

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--before',type=Path)
    args.add_argument('--kaatsvoetbal',type=Path,required=True)
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(parents=True,exist_ok=True)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            compare(browser,opt.kaatsvoetbal,opt.shots)
            for version,archive in [('voor',opt.before),('na',opt.archive)]:
                if not archive:continue
                with install(browser,archive,touch=True) as p:
                    p.set_viewport_size(dict(width=390,height=844))
                    p.emulate_media(reduced_motion='reduce')
                    p.on('dialog',lambda d:d.accept())
                    r=Check(p,version,opt.shots)
                    denhaag(r)
                    club=p.locator('.bar15 b').first.inner_text()
                    date=p.locator('.bar15 small').first.inner_text()
                    card=p.locator('.upcoming21').first.inner_text()
                    r.start('verkeerde-ingang')
                    r.tap(p.locator('.bar15 .post15'))
                    expect(p.locator('.head15')).to_contain_text('Inbox')
                    r.end()
                    r.start('herstel')
                    r.tap('back15')
                    expect(p.locator('[data-act=nextday]:visible').first).to_be_visible()
                    assert p.locator('.bar15 b').first.inner_text()==club
                    assert p.locator('.bar15 small').first.inner_text()==date
                    assert p.locator('.upcoming21').first.inner_text()==card
                    r.end()
                    if version=='na':
                        tasks=p.locator('.turnDesk .directTask49')
                        expect(tasks).to_have_count(2)
                        expect(tasks.first).to_contain_text('Nico Koch')
                        expect(tasks.last).to_contain_text('Nieuwe jeugdlichting')
                        tasks.first.tap()
                        expect(p.locator('#sheet')).to_contain_text('Nico Koch')
                        r.tap('close')
                        tasks.last.tap()
                        expect(p.locator('.head15')).to_contain_text('Scouting')
                        expect(p.locator('#app')).to_contain_text('Lucas van Beek')
                        r.tap('back15')
                        expect(tasks).to_have_count(2)
                        assert p.locator('.upcoming21').first.inner_text()==card
                        assert p.locator('.bar15 small').first.inner_text()==date
        finally:browser.close()
