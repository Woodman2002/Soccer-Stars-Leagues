"""Verkoop en koop op dezelfde voorwaarden via de offline interface."""
from pathlib import Path
from os import environ
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from json import loads
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP,click,export
from verkoopruimte49 import fit as check_size

def fit(p,block,images,name):
    for width in [320,390]:
        p.set_viewport_size(dict(width=width,height=660))
        cut=block.evaluate("""async e=>{
          await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
          return [document.documentElement.scrollWidth-innerWidth,...[e,...e.querySelectorAll('*')]
            .filter(x=>x.clientWidth).map(x=>x.scrollWidth-x.clientWidth)];
        }""")
        assert max(cut)<=1,(name,width,max(cut))
        if images:
            if name=='verkopen':
                p.locator('#sheet').evaluate("e=>e.scrollTop=0")
                p.screenshot(path=images/f'{name}-{width}.png')
            else:block.screenshot(path=images/f'{name}-{width}.png')

def check(browser,file,sale,tmp,images):
    sample=loads(file.read_text())['w']
    with install(browser,ZIP,touch=True) as p:
        p.set_default_timeout(60000)
        p.set_viewport_size(dict(width=320,height=660))
        p.emulate_media(reduced_motion='reduce')
        with p.expect_file_chooser() as picker:click(p,'import')
        picker.value.set_files(file)
        p.locator('.hero31 .primary').filter(has_text='hervatten').tap()
        expect(p.locator('.bar15')).to_contain_text('FC Twente' if sale else 'Go Ahead Eagles',timeout=90000)
        click(p,'tab:Transfers')
        click(p,'go15:Transfers:Ontvangen')
        if sale:
            click(p,'counterincoming')
            panel=p.locator('#sheet')
            price=panel.locator('#askprice')
            price.fill('301000')
            expect(panel.locator('#counterPay49')).to_contain_text('€ 150.000 volgend seizoen')
            price.fill('370000')
            expect(panel.locator('#counterPay49')).to_contain_text('€ 11.000 extra')
            expect(panel.locator('#counterPay49')).not_to_contain_text('volgend seizoen')
            expect(panel.locator('[data-act="askincoming"]')).to_contain_text('ineens')
            expect(p.locator("#toast")).to_be_hidden(timeout=30000)
            fit(p,panel,images,'vragen')
            click(p,'askincoming')
            expect(panel).to_be_hidden()
            click(p,'acceptincoming')
            review=p.locator('.reviewSale49')
            for term in ('€ 370.000','€ 11.000','10%'):
                expect(review).to_contain_text(term)
            expect(review).not_to_contain_text('Tweede termijn')
            fit(p,review,images,'verkopen')
            click(p,'approveSale49')
        else:
            p.locator('.rail15 [data-act="go15:Transfers:Tegenbod"]').tap()
            article=p.locator('article.bid17').filter(has_text='Teun Bos')
            expect(article.locator('.cash29')).to_contain_text('€ 372.000')
            expect(article.locator('.cash29')).not_to_contain_text('volgend seizoen')
            expect(article).to_contain_text('€ 11.000')
            expect(article).to_contain_text('10%')
            expect(article.locator('.cash29')).to_contain_text('Afkoopsom ineens')
            expect(article.locator('.cash29 .dueNow49 b')).to_have_text('€ 372.000')
            expect(article.locator('.cash29 div').filter(has_text='Tekengeld').locator('b')).to_have_text('€ 2.000')
            expect(article.locator('[data-act^="accept:"]')).to_have_text('Afkoop accepteren · € 372.000')
            term=article.locator('.counterTerms div').filter(has_text='Latere termijn')
            expect(term.locator('dd')).to_have_text(['€ 150.000','€ 0'])
            expect(article.locator('.cash29')).to_contain_text('€ 11.000')
            expect(article.locator('.counterTerms .change49')).to_have_count(2)
            expect(article.locator('.cash29 .dueNow49 span').first).to_have_text('Bij akkoord')
            expect(article.locator('.dealOutlook summary')).to_contain_text('Looptijd en inschrijving')
            expect(article.locator('.dealOutlook h4').last).to_contain_text('22 jul')
            fit(p,article,images,'kopen')
            p.set_viewport_size(dict(width=320,height=660))
            for button in article.locator('.actions button').all():
                assert button.evaluate('''e=>{const r=document.createRange();r.selectNodeContents(e);
                   return new Set([...r.getClientRects()].map(q=>Math.round(q.top))).size===1}'''),button.inner_text()

            check_size(p,article,'bedragen',images)
            details=article.locator('.sameTerms49')
            details.locator('summary').tap()
            expect(details.locator('dl')).to_be_visible()
            for item in ('€ 2.000','€ 1.725','10%','€ 11.000'):
                expect(details).to_contain_text(item)
            fit(p,article,images,'afspraken')
            check_size(p,article,'afspraken',images)
            details.locator('summary').tap()
            article.locator('[data-act^="revise:"]').tap()
            p.locator('#revised').fill('335000')
            expect(p.locator('#contractPlan42')).to_contain_text('€ 167.000 volgend seizoen')
            click(p,'close')
            click(p,'accept:pj2o5op-8:370')
            expect(article).to_have_count(0)
        click(p,'tab:Overzicht')
        after=export(p,tmp/'na.gz',download_timeout=90000)
        player=next(x for x in after['teams']['c8']['roster'] if x['id']=='pj2o5op-8')
        assert player['sellOn']==dict(club='c4',holder='c8',price=370,percent=10)
        assert not player['terms20']['split']
        bills=[x for x in after['globe20']['bills'] if x['name']==player['name']]
        assert len(bills)==1 and bills[0]['conditional'] and bills[0]['amount']==11
        sign=sample['incoming']['deal17']['fee'] if sale else sample['offers'][0]['signing']
        assert after['teams']['c8']['flows']['fees']==sign
        for club,fee in [('c4',370000),('c8',-370000-sign*1000)]:
            assert round(1000*(after['teams'][club]['cash']-sample['teams'][club]['cash']))==fee
        print(f'FC Twente ontvangt € 370.000, Go Ahead Eagles betaalt ook € {sign}.000 tekengeld. Alleen € 11.000 bij promotie en 10% winst blijven open.',flush=True)

if __name__=='__main__':
    out=Path(environ['SSL_BEELD49']) if 'SSL_BEELD49' in environ else None
    if out:out.mkdir(exist_ok=True,parents=True)
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        file=Path(temp)/'aanbod'
        run(['node','--test','tests/termijnaankoop49.test.mjs'],env={**environ,'SSL_PROEF49':str(file)},check=True)
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            for sale in (False,True):check(browser,file.with_suffix('.verkoop' if sale else '.koop'),sale,Path(temp),out)
        finally:browser.close()
