"""De keuze voor een afdeling en de echte kosten van een tijdelijke scoutingassistent."""
from pathlib import Path
from os import environ
from subprocess import check_output
from shutil import which
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP,export
from facilities import load,tap
from cijfers49 import check

def prepare(archive,folder):
    with ZipFile(archive) as source:
        source.extract('world/game-worker.js',folder)
    return check_output(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_training:{health21:H}}=await engine();
const folder=process.argv[1],w=C.createWorld('c1',23901),t=w.teams.c1;
t.cash=13629.938;w.day=w.prepared=5;
H.injury(w,t.roster[0],{kind:'Kniebandletsel',days:104},t);
writeFileSync(folder+'/begin.json',JSON.stringify({format:'ssl-backup-1',w}));
console.log(t.name);
""",folder],env={**environ,'SSL_SITE':str(folder)}).decode().strip()

def trial(browser,archive,folder):
    club=prepare(archive,folder)
    with install(browser,archive,touch=True) as p:
        p.emulate_media(reduced_motion='reduce')
        load(p,folder/'begin.json',club)
        p.set_default_timeout(30000)
        tap(p,'tab:Menu')
        tap(p,'go15:Bestuur:')
        tap(p,'go15:Bestuur:Accommodatie')
        for dep in ['medical','academy']:
            tap(p,'support35:'+dep)
            quote=p.locator('#supportQuote49')
            for label in ('Basis','Regulier','Intensief','Volgend seizoen','Wijzigen vanaf vandaag','jaarafrekening'):
                expect(quote).to_contain_text(label)
            expect(quote.locator('button')).to_have_count(2)
            sizes=quote.locator('button').evaluate_all("aa=>aa.map(x=>[x.offsetHeight,x.offsetWidth])")
            assert min(min(a) for a in sizes)>=44,sizes
            check(p,'#supportQuote49','staf-'+dep)
            print(club,quote.inner_text()[:460],flush=True)
            tap(p,'close')
        tap(p,'go15:Bestuur:Overleg')
        tap(p,'career21:ask:assistant')
        expect(p.locator('#sheet')).to_contain_text('nieuwe opdrachten')
        expect(p.locator('#sheet')).to_contain_text('gelijktijdige opdrachten')
        check(p,'#sheet','extra-scout')
        print(p.locator('#sheet').inner_text(),flush=True)
        tap(p,'career21:discuss:assistant')
        expect(p.locator('#sheet')).to_contain_text('Akkoord')
        tap(p,'career21:close:')
        tap(p,'career21:ask:assistant')
        expect(p.locator('#sheet')).to_contain_text('betaald')
        expect(p.locator('#sheet [data-act="career21:discuss:assistant"]')).to_have_count(0)
        tap(p,'close')
        tap(p,'tab:Overzicht')
        end=export(p,folder/'eind.gz')
        t=end['teams']['c1']
        assert t['scoutStaff49']['amount']==-t['flows']['staff20']==26
        print(t['scoutStaff49'],flush=True)

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as folder,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            trial(browser,ZIP,Path(folder))
        finally:
            browser.close()
