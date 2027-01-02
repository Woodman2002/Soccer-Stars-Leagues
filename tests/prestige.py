"""Offline prestige list, old backup, dossier and navigation with touch input."""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from browser import VERSION
from coach_upgrade import install,click,export,seed_next_draw,DIST,ZIP

def check(p):
    for width,height in [(412,915),(568,320),(320,568)]:
        p.set_viewport_size(dict(width=width,height=height))
        extra=p.evaluate("""() => [...document.querySelectorAll('html,.pr36,.pr36 button,.prHead,.prBody,.prLink,#sheet[open]')]
              .filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.className,e.innerText.slice(0,48),e.scrollWidth,e.clientWidth])""")
        assert not extra,extra[:4]

def run(browser,previous,folder):
    backup=folder/'first.json.gz'
    with install(browser,previous) as p:
        expect(p.locator('.bottomnote')).to_contain_text('2.35')
        click(p,'setup:career')
        p.locator('#sheet [data-act^="pickleague:"]').filter(has_text='Nederland').click()
        p.locator('#sheet [data-act^="pickdivision:"]').first.click()
        click(p,'pickteam:c0')
        seed_next_draw(p,23618)
        click(p,'newcareer')
        click(p,'ct34:sign:c0')
        click(p,'nextday')
        a=export(p,backup)
    with install(browser,ZIP,touch=True) as p:
        expect(p.locator('.bottomnote')).to_contain_text(VERSION)
        p.set_default_timeout(7000)
        p.on('pageerror',lambda e: print(e))
        with p.expect_file_chooser() as picker:
            click(p,'import')
        picker.value.set_files(backup)
        p.locator('.hero31 [data-act^="load:"]').click()
        expect(p.locator('.bar15')).to_contain_text('PSV')
        b=export(p,folder/'second.gz')
        assert b['prestige36']['legacy'] and b['history']==a['history']
        for k,t in a['teams'].items():
            for field in ('cash','prestige','rep20','facilities','academy'):
                assert b['teams'][k].get(field)==t.get(field),(k,field)
        p.set_viewport_size(dict(width=320,height=568))
        click(p,'tab:Menu')
        click(p,'go15:Wereld:')
        click(p,'go15:Wereld:Clubprestige')
        rows=p.locator('.prRow:visible')
        expect(rows).to_have_count(272)
        check(p)
        p.screenshot(path=DIST/'list36.png')
        p.select_option('#prCountry','Nederland')
        expect(rows).to_have_count(34)
        p.select_option('#prTier','4')
        expect(rows).to_have_count(2)
        p.select_option('#prTier','')
        p.fill('#prFind','Kerkrade')
        expect(rows).to_have_count(1)
        rows.first.tap()
        expect(p.locator('#sheet')).to_contain_text('Fortuna Sittard')
        expect(p.locator('#sheet')).to_contain_text('MVV Maastricht')
        check(p)
        p.screenshot(path=DIST/'roda36.png')
        p.locator('#sheet summary').filter(has_text='Clubhistorie en rivalen').tap()
        p.locator('#sheet [data-act="clubpage:c32:identity"]').tap()
        expect(p.locator('#sheet')).to_contain_text('Roda JC')
        click(p,'clubpage:c32:prestige')
        check(p)
        p.screenshot(path=DIST/'score36.png')
        click(p,'clubpage:c32:honours')
        expect(p.locator('#sheet')).to_contain_text('Prijzenkast')
        check(p)
        click(p,'close')
        p.locator('#prMine').tap()
        expect(rows).to_have_count(272)
        expect(p.locator('.prSelf')).to_be_in_viewport()
        p.screenshot(path=DIST/'mine36.png')
        click(p,'tab:Overzicht')
        click(p,'nextday')
        p.locator('header.mast [data-act=home]').click()
        assert p.reload().from_service_worker
        p.locator('.hero31 [data-act^="load:"]').click()
        c=export(p,folder/'third.gz')
        assert c['day']>b['day'] and c['prestige36']==b['prestige36']
        print(f'2.35 → {VERSION} offline, filters, mijn club, profiel, rivalen en hervatten geslaagd')

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('previous',type=Path)
    with sync_playwright() as pw,TemporaryDirectory(dir=DIST) as temp:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:run(browser,args.parse_args().previous,Path(temp))
        finally:browser.close()
