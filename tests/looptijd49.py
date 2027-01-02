"""Onderhandel over één en twee extra contractjaren via de offline Pages-ZIP."""
from argparse import ArgumentParser
from pathlib import Path
from tempfile import TemporaryDirectory
from shutil import which
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,ZIP
from mobile import act
from voorstel import start,role
from facilities import load

def check(browser,archive,folder,shots,years):
    with install(browser,archive,touch=True) as page:
        page.on('dialog',lambda dialog:dialog.accept())
        start(page)
        role(page,'Selectie','Contracten')
        act(page,'renew:0')
        options=page.locator('#sheet [data-term]')
        assert options.all_inner_texts()==['1 jaar','2 jaar']
        sign=page.locator('[data-act^="signrenew:"]')
        pay=page.locator('#weekly17')
        def choose(extra,euros):
            page.locator(f'[data-term="{extra+2}"]').tap()
            expect(page.locator('[data-term][aria-pressed=true]')).to_have_text(str(extra)+' jaar')
            expect(page.locator('#endDate49 b')).to_have_text('24 dec '+str(2027+extra))
            expect(pay).to_have_value(f'{euros:,}'.replace(',','.'))
        for term,euros in [(2,12500),(1,13000)]:
            choose(term,euros)
        pay.fill('13371')
        choose(2,13371)
        page.locator('#ask17').tap()
        wage=[13000,12500][years-1]
        choose(years,wage)
        for width,height,zoom in [(320,568,1),(390,844,1),(844,390,1),(320,568,2)]:
            page.set_viewport_size(dict(width=width,height=height))
            page.evaluate("z=>document.documentElement.style.fontSize=16*z+'px'",zoom)
            page.locator('.sheetbody').evaluate('e=>e.scrollTop=0')
            page.evaluate('document.fonts.ready')
            failure=page.evaluate("""()=>[...document.querySelectorAll('html,#sheet,.sheetbody,.termChoice49,.termHead49,#endDate49,#agentQuote,.pills15,[data-term]')].filter(e=>e.clientWidth&&(e.scrollWidth>e.clientWidth+1||e.matches('[data-term]')&&(e.offsetWidth<44||e.offsetHeight<44))).map(e=>[e.id,e.className,e.offsetWidth,e.scrollWidth,e.innerText])""")
            assert not failure,(width,zoom,failure)
            if shots:page.screenshot(path=shots/f'keuze-{years}-{width}-{zoom}.png')
        page.evaluate("document.documentElement.style.fontSize=''")
        page.set_viewport_size(dict(width=390,height=844))
        act(page,'playerTalk34:offer')
        expect(sign).to_be_enabled()
        expect(sign).to_contain_text('Ik verleng dit contract')
        expect(page.locator('.offer34')).to_contain_text(str(years)+' jaar erbij')
        expect(sign).to_contain_text('24 dec '+str(2027+years))
        if shots:page.screenshot(path=shots/f'antwoord-{years}.png')
        page.locator('[data-term="4"]' if years==1 else '[data-term="3"]').tap()
        expect(sign).to_be_hidden()
        act(page,'close')
        act(page,'renew:0')
        expect(page.locator('#renewlength')).to_have_value(str(years+2))
        expect(sign).to_be_enabled()
        sign.tap()
        expect(page.locator('#sheet')).to_be_hidden()
        act(page,'tab:Overzicht')
        path=folder/f'na{years}.json.gz'
        after=export(page,path)['teams']['c0']
        p=after['roster'][0]
        assert (p['contract'],p['week17'],round(after['cash']*1000))==(years+2,wage/1000,7100774-[41000,48000][years-1])
    with install(browser,archive,touch=True) as page:
        load(page,path)
        role(page,'Selectie','Contracten')
        expect(page.locator('[data-act="renew:0"]')).to_have_count(0)
        card=page.locator('.sqDeal49').filter(has_text='Boaz Kuipers')
        expect(card).to_contain_text('Vandaag getekend')
        expect(card).to_contain_text('24 dec '+str(2027+years))
        expect(card).to_contain_text('13.000' if years==1 else '12.500')
        print('Boaz Kuipers',years,wage,after['cash'],'na import bevestigd',flush=True)

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    with sync_playwright() as pw,TemporaryDirectory() as temp:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        for term in (1,2):check(browser,opt.archive,Path(temp),opt.shots,term)
        browser.close()
