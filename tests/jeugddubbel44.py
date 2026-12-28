"""Laat een werkgever en eigen club onafhankelijk op hetzelfde jeugdtalent reageren."""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,DIST,ZIP
from facilities import tap

def trial(browser,archive,folder,shots):
    backup=folder/'besluit.json'
    run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {oudeBeginstand} from './tests/beginstand.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_deals:D,talent29:T}=await engine();
const w=oudeBeginstand(23901,'c83'),t=w.teams.c98;
t.owner20='Consortium';
const price=D.shareQuote22(w,t,51).ask;
D.payPrivate21(w,price+6500,'Loopbaan','c1');
D.tradeOwner21(w,t,51,price);
w.day=1;C.academy14.open(w);w.day=26;
for(const a of w.teams.c83.roster.slice(0,4))a.injuredUntil=w.day+3;
const z=T.locate(w,'p1gmrbub-1'),q=T.ask(w,z.t,z.t,z.p);
if(T.offer(w,z.t,z.t,z.p,q.weekly,q.years,true))throw Error('Geen voorstel');
T.review(w);
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
""",str(backup)],check=True)
    with install(browser,archive,touch=True) as p:
        p.set_default_timeout(30000)
        p.on('dialog',lambda dialog:dialog.accept())
        with p.expect_file_chooser() as picker:
            tap(p,'import')
        picker.value.set_files(backup)
        def deadline():
            p.locator('.hero31 [data-act^="load:"]').first.tap()
            expect(p.locator('.bar15')).to_contain_text('Hamburger SV')
            tap(p,'nextday')
            expect(p.locator('#sheet')).to_contain_text('Philipp Zimmermann')
        def check():
            for width,height in [(320,568),(568,320),(390,844)]:
                p.set_viewport_size(dict(width=width,height=height))
                bad=p.evaluate("""() => [...document.querySelectorAll('html,#sheet[open],#sheet[open] [data-act]')]
                  .filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.id,e.className,e.scrollWidth,e.clientWidth])""")
                assert not bad,(width,height,bad)
        def offer(key):
            tap(p,key)
            expect(p.locator('#sheet')).to_contain_text('Eerste profcontract')
            expect(p.locator('#sheet')).to_contain_text('Bij doorgaan beslist hij meteen')
            tap(p,'academy14:send:p1gmrbub-1')
            expect(p.locator('#sheet')).not_to_be_visible(timeout=30000)
        own='office42:Jeugd:p1gmrbub-1'
        job='academy14:inspect:p1gmrbub-1'
        deadline()
        expect(p.locator('#sheet [data-act="'+own+'"]')).to_contain_text('Dynamo Dresden')
        expect(p.locator('#sheet [data-act="'+job+'"]')).to_contain_text('Hamburger SV')
        check()
        if shots:
            p.screenshot(path=shots/'jeugddubbel44.png')
        offer(own)
        print('OK uitnodigingen voor beide clubs. Eerst de eigenaar.')
        assert p.reload().from_service_worker
        deadline()
        expect(p.locator('#sheet [data-act="'+own+'"]')).to_have_count(0)
        expect(p.locator('#sheet [data-act="'+job+'"]')).to_contain_text('Hamburger SV')
        check()
        offer(job)
        state=export(p,folder/'afloop.gz')
        assert state['day']==26 and not state.get('youthReply42')
        winners=[t['name'] for t in state['teams'].values() for player in t['roster'] if player['id']=='p1gmrbub-1']
        assert len(winners)==1,winners
        print('OK offline, na herladen alleen werkgever over, twee offertes afgehandeld met één winnaar op dezelfde dag',winners)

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
