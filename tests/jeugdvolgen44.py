"""Controleer eigen en buitenlandse jeugd op beide shortlistroutes, ook na herladen."""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from subprocess import check_output
from tempfile import TemporaryDirectory
import json
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,DIST,ZIP
from facilities import load,tap

def trial(browser,archive,folder,shots):
    backup=folder/'jeugd.json'
    youth=json.loads(check_output(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,talent29:T}=await engine();
const w=C.createWorld('c0',23903),club=w.teams.c0;
w.day=1;C.academy14.open(w);
const local={p:T.list(w,club)[0],t:club};
const foreign=T.prospects(w,club).find(z=>z.t.outside42);
console.log(JSON.stringify([local,foreign].map(({p,t})=>({id:p.id,name:p.name,club:t.name,source:t.id}))));
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
""",str(backup)]))
    local,foreign=youth
    assert local['source']=='c0' and foreign['source'].startswith('ext')
    print('PSV 23903, dag 1',youth,flush=True)
    with install(browser,archive,touch=True) as p:
        load(p,backup)
        p.set_default_timeout(30000)
        tap(p,'tab:Menu')
        tap(p,'go15:Scout:')
        tap(p,'go15:Scout:Jeugd')
        for person in youth:
            tap(p,'academy14:inspect:'+person['id'])
            expect(p.locator('#sheet')).to_contain_text(person['name'])
            tap(p,'watchYouth29:'+person['id'])
            expect(p.locator('#sheet')).not_to_be_visible(timeout=30000)
        tap(p,'go15:Scout:Shortlist')
        def check():
            for person in youth:
                row=p.locator('[data-act="academy14:inspect:'+person['id']+'"]')
                print('Aantal op shortlist',person['name'],row.count(),flush=True)
                expect(row).to_have_count(1)
                expect(row).to_contain_text(person['name'])
                if person==foreign:
                    expect(row).to_contain_text(person['club'])
            expect(p.locator('.hub29').filter(has_text='Gevolgde jeugdspelers')).to_contain_text('Gevolgde jeugdspelers · 2')
        check()
        for w,h in [(320,568),(568,320),(390,844)]:
            p.set_viewport_size(dict(width=w,height=h))
            bad=p.evaluate("""() => [...document.querySelectorAll('html,.hub29,.hub29 [data-act^="academy14:inspect:"]')]
              .filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.id,e.className,e.scrollWidth,e.clientWidth])""")
            assert not bad,(w,h,bad)
        if shots:
            p.screenshot(path=shots/'jeugdvolgen44.png')
        assert p.reload().from_service_worker
        p.locator('.hero31 [data-act^="load:"]').tap()
        tap(p,'tab:Transfers')
        tap(p,'go15:Transfers:Shortlist')
        check()
        tap(p,'academy14:inspect:'+foreign['id'])
        expect(p.locator('#sheet')).to_contain_text('Eerste profcontract')
        expect(p.locator('#sheet')).to_contain_text('Ontvolgen')
        tap(p,'watchYouth29:'+foreign['id'])
        expect(p.locator('#sheet')).not_to_be_visible(timeout=30000)
        expect(p.locator('[data-act="academy14:inspect:'+foreign['id']+'"]')).to_have_count(0)
        expect(p.locator('[data-act="academy14:inspect:'+local['id']+'"]')).to_have_count(1)
        tap(p,'tab:Overzicht')
        state=export(p,folder/'ontvolgd.gz')
        assert state['day']==1 and [x['id'] for x in state['watchlist']]==[local['id']]
        print('OK offline, jeugd via Scouting en Transfers, interne en externe opleiding, volgselectie hersteld en extern ontvolgd')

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
