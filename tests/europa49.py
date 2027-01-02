"""Een Europees ticket, uitslag en boeking vanuit dezelfde offline carrière."""
from pathlib import Path
from os import environ
from subprocess import check_output
from shutil import which
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from json import loads
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP
from facilities import load,tap
from cijfers49 import check

def prepare(archive,folder):
    with ZipFile(archive) as source:
        source.extract('world/game-worker.js',folder)
    return loads(check_output(['node','--input-type=module','-e',"""
import {full,K,mine} from './tests/lotingspad49.mjs';
import {writeFileSync} from 'node:fs';
const w=full(),id='c0',t=w.teams[id],club=new Map();
const points=K.europeContribution(w,club);
writeFileSync(process.argv[1]+'/begin.json',JSON.stringify({format:'ssl-backup-1',w}));
console.log(JSON.stringify({country:points.Nederland,club:club.get(id).units/20,
 cash:t.flows.entry+t.flows.result+t.flows.title,
 games:w.fixtures.filter(f=>f.type==='euro'&&mine(id)(f)).map(f=>[f.id,f.h,f.a,f.stage,f.sc])}));
""",folder],env={**environ,'SSL_SITE':str(folder)}))

def trial(browser,archive,folder):
    info=prepare(archive,folder)
    print(info,flush=True)
    with install(browser,archive,touch=True) as p:
        p.emulate_media(reduced_motion='reduce')
        load(p,folder/'begin.json')
        p.set_default_timeout(12000)
        tap(p,'tab:Menu')
        tap(p,'go15:Competities:')
        tap(p,'go15:Competities:Coëfficiënten')
        ranks=p.locator('.ranks44').first.inner_text()
        tap(p,'tab:Menu')
        tap(p,'go15:Europa:')
        for game,h,a,stage,score in info['games']:
            if stage not in (0,3,4,5):
                continue
            tap(p,'report:'+game)
            report=p.locator('#sheet[open]')
            expect(report).to_contain_text('PSV')
            print('Wedstrijd',stage,report.inner_text()[:105],flush=True)
            tap(p,'close')
        tap(p,'go15:Europa:Deelnemers')
        row=p.locator('.item15').filter(has_text='Ajax').first
        expect(row).to_contain_text('plaats overgenomen van Feyenoord')
        expect(row.locator('img.flag')).to_have_attribute('alt','Nederland')
        check(p,'.item15','europese-loting')
        tap(p,'go15:Europa:Coëfficiënten')
        assert p.locator('.ranks44').first.inner_text()==ranks
        p.locator('.live44 summary').first.tap()
        expect(p.locator('.live44')).to_contain_text('eraf')
        expect(p.locator('.live44')).to_contain_text(str(info['country']).replace('.',','))
        tap(p,'go15:Europa:Prestaties')
        club=p.locator('.euroClub49').filter(has_text='PSV').first
        expect(club.locator('summary')).to_contain_text(str(info['club'])+' pt')
        expect(club.locator('summary')).to_contain_text(f"{info['cash']*1000:,}".replace(',','.'))
        expect(club).to_contain_text(str(info['country']).replace('.',',')+' landenpunten')
        expect(club.locator('[data-act^="report:"]')).to_have_count(6)
        check(p,'.euroClub49','europese-bijdrage')
        club.locator('[data-act^="report:"]').first.tap()
        expect(p.locator('#sheet[open]')).to_contain_text('PSV')
        tap(p,'close')
        club.locator('[data-act="clubpage:c0:money"]').tap()
        budget=p.locator('#sheet[open] .budget-sheet').filter(has_text='Start- en rondegelden').first
        expect(budget.locator('summary').first).to_contain_text(f"{info['cash']*1000:,}".replace(',','.'))
        budget.locator('summary').first.tap()
        for label,amount in [('Start- en rondegelden','16.300.000'),('Wedstrijdpremies','2.750.000'),('Titelpremie','5.000.000')]:
            expect(budget.locator('.moneyrow').filter(has_text=label)).to_contain_text(amount)
        print('Kasboek PSV',budget.inner_text()[:135],flush=True)
        tap(p,'close')
        for k,name in [(1,'Go Ahead Eagles'),(2,'AZ')]:
            tap(p,'cup15:'+str(k))
            details=p.locator('.euroClub49').filter(has_text=name).first
            details.locator('summary').tap()
            expect(details).to_contain_text('landenpunten')
            check(p,'.euroClub49','europese-bijdrage-'+str(k))

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as folder,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            trial(browser,ZIP,Path(folder))
        finally:
            browser.close()
