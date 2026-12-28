"""Offline terugbelverzoek, laden en een echt nieuw voorstel bij bevestigd ticket."""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
import json
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,DIST,ZIP
from facilities import load,tap

def trial(browser,archive,folder,shots):
    late=folder/'laat.json'
    new=folder/'begin.json'
    pid='p1lkchag-2'
    run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,talent29:Y}=await engine();
const w=C.createWorld('c0',23903);
// Same previously affordable scenario as JT3. The current unadjusted cash is tested separately in Node.
w.teams.c0.cash=3879.219;w.teams.c172.cash=158.581;
w.day=1;C.academy14.open(w);w.day=164;
const {t,p}=Y.locate(w,'p1lkchag-2');
Object.assign(p,{power:87,aim:87,mass:87,stamina:87});
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
""",str(late)],check=True)
    def layout(p,label):
        for width,height in [(320,568),(568,320),(390,844)]:
            p.set_viewport_size(dict(width=width,height=height))
            bad=p.evaluate("""() => [...document.querySelectorAll('html,#sheet[open],#preview29,#preview29 button')]
                .filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.id,e.className,e.scrollWidth,e.clientWidth])""")
            assert not bad,(label,width,bad)
            if shots and width in [320,390]:
                p.locator('#preview29 button').first.scroll_into_view_if_needed()
                p.screenshot(path=shots/f'jeugdplaatsing45-{label}-{width}.png')
    def sheet(p):
        p.set_default_timeout(30000)
        tap(p,'tab:Menu')
        tap(p,'go15:Scout:')
        tap(p,'go15:Scout:Jeugd')
        tap(p,'academy14:inspect:'+pid)
        expect(p.locator('#sheet')).to_contain_text('Sander van Vliet')
    with install(browser,archive,touch=True) as p:
        load(p,late);sheet(p)
        expect(p.locator('#preview29')).to_contain_text('wacht op bevestiging')
        expect(p.locator('#preview29')).to_contain_text('Belangstelling doorgeven')
        expect(p.locator('[data-act="academy14:send:'+pid+'"]')).to_have_count(0)
        layout(p,'vraag')
        tap(p,'academy14:call:'+pid)
        expect(p.locator('#preview29')).to_contain_text('belangstelling is doorgegeven',timeout=30000)
        assert p.reload().from_service_worker
        p.locator('.hero31 [data-act^="load:"]').first.tap()
        sheet(p)
        expect(p.locator('#preview29')).to_contain_text('belangstelling is doorgegeven')
        expect(p.locator('[data-act="academy14:call:'+pid+'"]')).to_have_count(0)
        tap(p,'close')
        tap(p,'tab:Overzicht')
        state=export(p,folder/'vraag.gz')
        person=next(q for q in state['teams']['c0']['intake14']['players'] if q['id']==pid)
        assert person['contact45']==dict(year=1,school='c0',clubs=['c0']) and 'race29' not in person
        new.write_text(json.dumps(state))
        print('OK · Aanvraag zonder bod, verplichtingen of dubbel verzoek, offline herladen',flush=True)
    run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
const {talent29:Y}=await engine();
const w=JSON.parse(readFileSync(process.argv[1],'utf8')),{t,p}=Y.locate(w,'p1lkchag-2');
w.entries=w.nextEntries41=[[t.id],[],[]];
if(Y.route42(w,t,p,w.year+1,true,{before:87,after:87})!=='stay')throw Error('Geen herbeoordeling');
delete w.nextEntries41;
w.year++;w.day=0;t.intake14.year=w.year;Y.openContacts45(w);
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
""",str(new)],check=True)
    with install(browser,archive,touch=True) as p:
        load(p,new);sheet(p)
        expect(p.locator('#preview29')).to_contain_text('ticket is bevestigd')
        expect(p.locator('[data-act="academy14:call:'+pid+'"]')).to_have_count(0)
        layout(p,'bod')
        p.on('dialog',lambda dialog:dialog.accept())
        tap(p,'academy14:send:'+pid)
        expect(p.locator('#sheet')).not_to_be_visible(timeout=30000)
        tap(p,'tab:Overzicht')
        state=export(p,folder/'bod.gz')
        person=next(q for q in state['teams']['c0']['intake14']['players'] if q['id']==pid)
        assert len(person['race29']['offers'])==1 and person['race29']['offers'][0]['club']=='c0'
        print('OK · Nieuwe peiling met ticket, gewone voorwaarden en echt voorstel vanaf de openingsdag',flush=True)

if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            trial(browser,opt.archive,Path(temp),opt.shots)
        finally:
            browser.close()
