"""Controleer de gepubliceerde indeling en vervangingsraming offline op een telefoon."""
from pathlib import Path
from shutil import which
from subprocess import check_call
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,DIST,ZIP
from facilities import tap
from owner_office import import_fixture

def fixture(folder,club):
    check_call(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_finance:F}=await engine();
const id=process.argv[2],w=C.createWorld(id,23901),c=w.teams[id].country;
w.day=164;
w.pyramid[c]=[0,1,2,3,4].map(d=>Object.values(w.teams).filter(t=>t.country===c&&t.division===d).map(t=>t.id));
const estimate=F.wagePlan10(w,w.teams[id]);
console.log(id,estimate.outlook.field49.division,estimate.outlook.field49.home);
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
""",str(folder/(club+'.json')),club])

def play(browser,folder,club,width,label,home):
    fixture(folder,club)
    with install(browser,ZIP,touch=True)as p:
        import_fixture(p,folder,club,width)
        p.set_default_timeout(30000)
        tap(p,'tab:Menu')
        tap(p,'go15:Geld:')
        p.get_by_role('button',name='Jaarplan, sponsors en publiek',exact=True).tap()
        lab=p.locator('#planCash42')
        expect(lab).to_contain_text(label)
        values=lab.locator('[data-income] b')
        old=values.all_text_contents()
        assert len(old)==3
        select=lab.locator('[data-change42]')
        select.select_option(label='Zelfde divisie')
        assert values.all_text_contents()!=old
        select.select_option(index=0)
        assert values.all_text_contents()==old
        for key in ('Meerjarenbegroting','Verwachtingen en keuzeruimte'):
            p.locator('summary').filter(has_text=key).first.tap()
        details=p.locator('details').filter(has=p.locator('summary').filter(has_text='Verwachtingen en keuzeruimte')).last
        for text in (label,home,'Verwachte tv-rechten','Nieuwe sponsor','Geschat plaatsingsgeld'):
            expect(details).to_contain_text(text)
        expect(p.locator('body')).to_contain_text('Kas met vervanging tot en met')
        assert p.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth+1')
        print('OK',width,club,label,home)

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright()as api:
        browser=api.chromium.launch(executable_path=which('chromium')or which('google-chrome'))
        try:
            for args in [('c31',320,'Wachtkamer','Eén thuisduel'),('c32',390,'Divisie 4','7 thuisduels')]:
                play(browser,Path(temp),*args)
        finally:browser.close()
