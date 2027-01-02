"""Onderhandel op de telefoon over een premie en zet precies die afspraak in het contract."""
from argparse import ArgumentParser
import json
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,ZIP,DIST
from contractkosten import fixtures
from facilities import tap,load
from voorstel import role


def check(browser,archive,folder,shots):
    fixtures(archive,folder)
    with install(browser,archive,touch=True) as page:
        page.set_default_timeout(60000)
        page.emulate_media(reduced_motion='reduce')
        page.on('dialog',lambda dialog:dialog.accept())
        path=folder/'actief.json'
        old=json.loads(path.read_text())['w']['teams']['c0']
        load(page,path)
        role(page,'Selectie','Contracten')
        tap(page,'renew:1')
        week=page.locator('#weekly17')
        talk=page.locator('#dialogue34')
        box=page.locator('.terms28')
        box.locator('summary').tap()
        bonus=box.locator('[data-bonus34="goal28"]')
        game=box.locator('[data-bonus34="appearance"]')
        select=box.locator('[data-clause20="goal28"]')
        duel=box.locator('[data-clause20="appearance"]')
        unit=box.locator('[data-premium49="goal28"]')
        expect(select).not_to_be_checked()
        expect(bonus).to_be_hidden()
        actual=unit.text_content()
        initial=week.input_value().replace('.','')
        assert '€' in actual
        for width,height in [(320,568),(390,844)]:
            page.set_viewport_size(dict(width=width,height=height))
            select.tap()
            expect(bonus).to_be_visible()
            assert bonus.get_attribute('placeholder')==actual
            assert bonus.get_attribute('data-euros')=='1'
            week.fill(str(int(initial)+200))
            expect(unit).to_have_text(actual)
            bonus.fill('120.5')
            expect(unit).to_have_text('Ongeldig bedrag')
            expect(page.locator('#agent17')).to_contain_text('hele euro')
            bonus.fill('123')
            expect(unit).to_contain_text('€ 123')
            expect(talk).to_contain_text('€ 123')
            duel.tap()
            game.fill('1001')
            expect(talk).to_contain_text('€ 1.001')
            page.locator('#ask17').tap()
            expect(bonus).to_have_value('123')
            expect(game).to_have_value('1.001')
            select.scroll_into_view_if_needed()
            page.evaluate("document.fonts.ready")
            for selector in ('html','#sheet','.sheetbody','.terms28','.price28','.amountInput42','#dialogue34'):
                for element in page.locator(selector+':visible').all():
                    assert element.evaluate('e=>e.scrollWidth<=e.clientWidth+1'),(width,selector,element.inner_text())
            if shots:page.screenshot(path=shots/f'premies-{width}.png')
            select.tap()
            expect(bonus).to_be_hidden()
            expect(talk).not_to_contain_text('€ 123 per doelpunt')
            select.tap()
            expect(bonus).to_have_value('123')
            if width==320:
                bonus.fill('')
                game.fill('')
                select.tap()
                duel.tap()
                expect(unit).to_have_text(actual)
            print('bediening',width,initial,actual,flush=True)
        page.locator('#ask17').tap()
        tap(page,'playerTalk34:offer')
        expect(talk).to_contain_text('Persoonlijk akkoord')
        sign=page.locator('[data-act^="signrenew:"]')
        expect(sign).to_be_enabled()
        bonus.fill('124')
        expect(sign).to_be_hidden()
        bonus.fill('123')
        expect(sign).to_be_enabled()
        agreed=int(week.input_value().replace('.',''))
        sign.tap()
        expect(page.locator('#sheet')).to_be_hidden()
        tap(page,'tab:Overzicht')
        after=export(page,folder/'na.json.gz')['teams']['c0']
        player=next(p for p in after['roster']if p['id']==old['roster'][1]['id'])
        assert player['week17']==agreed/1000
        assert player['terms20']['goal28']==.123 and player['terms20']['appearance']==1.001
        assert not player['terms20'].get('title28')
        assert after['roster'][0].get('terms20')==old['roster'][0].get('terms20')
        assert old.get('flows',{}).get('bonus')==after.get('flows',{}).get('bonus')
        print('getekend',player['name'],agreed,player['terms20'],flush=True)


if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:check(browser,opt.archive,Path(temp),opt.shots)
        finally:browser.close()
