"""36-10 · Dezelfde persoon na aankoop, andere carrière, uitzetten en offline."""
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,DIST,ZIP,click
from facilities import load,tap
from beslisagenda import layout

def open_pins(p):
    tap(p,'tab:Menu')
    panel=p.locator('#pins49')
    if not panel.evaluate('e=>e.open'):panel.locator('summary').tap()
    expect(panel).to_contain_text('Op dit apparaat')
    return panel

def test(browser,folder):
    with install(browser,ZIP,touch=True) as p:
        backup=folder/'scout.json'
        run(['node','--input-type=module','-e',"""
import {oudeBeginstand} from './tests/beginstand.mjs';
import {writeFileSync} from 'node:fs';
const w=oudeBeginstand(23901);
w.teams.c0.cash=500000;
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
""",str(backup)],check=True)
        load(p,backup)
        p.set_default_timeout(30000)
        before=export(p,folder/'voor.gz')
        ident='p5bjffl-0'
        target='bid:extBRA:'+ident
        story='story20:'+ident
        player='pin49:player:'+ident
        competition='pin49:league:GER%2F2'
        panel=open_pins(p)
        expect(panel.locator('.pin49')).to_have_count(0)
        tap(p,'go15:Competities:')
        tap(p,'country:Duitsland')
        tap(p,'tier15:2')
        tap(p,competition)
        expect(p.locator('[data-act="'+competition+'"]')).to_have_attribute('aria-pressed','true')
        team=p.locator('.pages15 [data-act^="clubview:"]').first
        club=team.get_attribute('data-act').split(':')[1]
        name=before['teams'][club]['name']
        team.tap()
        tap(p,'followClub:'+club)
        tap(p,'close')
        tap(p,'tab:Menu')
        tap(p,'go15:Transfers:')
        tap(p,'dealview:international')
        p.locator('#markettext').fill('Rafael Nascimento')
        tap(p,'findmarket')
        tap(p,target)
        estimates=p.locator('.identity42').inner_text()
        tap(p,story)
        tap(p,player)
        expect(p.locator('[data-act="'+player+'"]')).to_have_attribute('aria-pressed','true')
        tap(p,'close')
        tap(p,'tab:Overzicht')
        after=export(p,folder/'gelezen.gz')
        assert before==after,[k for k in before if before[k]!=after.get(k)]
        panel=open_pins(p)
        expect(panel.locator('.pin49')).to_have_count(3)
        for label in [name,'Duitsland · Divisie 3','Rafael Nascimento','Brazilië']:
            expect(panel).to_contain_text(label)
        shots=DIST/'favorieten'
        shots.mkdir(exist_ok=True)
        panel.evaluate("e=>e.scrollIntoView({block:'start'})")
        expect(p.locator('#toast')).not_to_be_visible(timeout=12000)
        layout(p,shots,'favorieten','#pins49')
        tap(p,'openLeague49:GER%2F2')
        expect(p.locator('[data-act="country:Duitsland"]')).to_have_attribute('aria-pressed','true')
        expect(p.locator('[data-act="tier15:2"]')).to_have_attribute('aria-pressed','true')
        tap(p,'tab:Menu')
        tap(p,'go15:Transfers:')
        tap(p,'dealview:international')
        p.locator('#markettext').fill('Rafael Nascimento')
        tap(p,'findmarket')
        tap(p,target)
        assert estimates==p.locator('.identity42').inner_text()
        tap(p,target)
        p.locator('#sheet .bidSteps49 [data-bid-step=review]').tap()
        p.locator('#submitBorder42').tap()
        expect(p.locator('#sheet')).not_to_be_visible(timeout=30000)
        tap(p,'tab:Overzicht')
        assert p.reload().from_service_worker
        tap(p,'load:'+before['id'])
        for _ in range(3):click(p,'nextday')
        end=export(p,folder/'gekocht.gz')
        assert any(p['id']==ident for p in end['teams']['c0']['roster'])
        panel=open_pins(p)
        row=panel.locator('[data-act="'+story+'"]')
        expect(row).to_contain_text('PSV')
        expect(row).not_to_contain_text('Brazilië')
        row.tap()
        expect(p.locator('#sheet')).to_contain_text('Rafael Nascimento')
        tap(p,player)
        tap(p,'close')
        expect(panel.locator('.pin49')).to_have_count(2)
        tap(p,'unpin49:league:GER%2F2')
        expect(panel.locator('.pin49')).to_have_count(1)
        p.locator('header.mast [data-act=home]').tap()
        expect(p.locator('[data-act=import]').first).to_be_visible(timeout=30000)
        # Importing the very same seed creates a separate career with the same people.
        with p.expect_file_chooser() as picker:
            click(p,'import')
        picker.value.set_files(backup)
        saved=p.locator('#saves details')
        expect(saved.locator('summary')).to_contain_text('2 carrières',timeout=30000)
        saved.locator('summary').tap()
        load_other=p.locator('[data-act^="load:"]:not([data-act="load:'+before['id']+'"]):visible')
        expect(load_other).to_have_count(1)
        load_other.tap()
        expect(p.locator('.bar15')).to_contain_text('PSV')
        second=export(p,folder/'nieuw.gz')
        assert second['id']!=before['id']
        expect(open_pins(p).locator('.pin49')).to_have_count(0)
        p.locator('header.mast [data-act=home]').tap()
        expect(saved.locator('summary')).to_contain_text('2 carrières',timeout=30000)
        saved.locator('summary').tap()
        tap(p,'load:'+before['id'])
        panel=open_pins(p)
        expect(panel.locator('.pin49')).to_have_count(1)
        tap(p,'unpin49:club:'+club)
        expect(panel.locator('.pin49')).to_have_count(0)
        print('36-10 · Zelfde carrière gelijk na volgen, dezelfde speler na transfer, afzonderlijke kopie en alles uit.',flush=True)

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:test(browser,Path(temp))
        finally:browser.close()
