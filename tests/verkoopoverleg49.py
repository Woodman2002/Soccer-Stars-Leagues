"""Verlengen na een verkoopaanbod, met en zonder intrekking bij ondertekening."""
from pathlib import Path
from tempfile import TemporaryDirectory
from shutil import which
from playwright.sync_api import sync_playwright,expect
from taken49 import DIST,ZIP,Run,load,fixtures,install,export,loads
from verkoopruimte49 import DOUBLE
from beslisagenda import fixtures as make_bids,view


def fit(page, block, title):
    for width,height in ((320,568),(390,844),(568,320)):
        page.set_viewport_size(dict(width=width,height=height))
        for scale in (1,2):
            if scale==2:page.evaluate(DOUBLE)
            bad=block.evaluate("""b=>[b,...b.querySelectorAll('button,summary,label,header,strong,p,.cashSum49,.amountInput42,.listingState')]
            .filter(e=>e.clientWidth&&(e.scrollWidth>e.clientWidth+1||e.getBoundingClientRect().right>innerWidth+1||
              e.matches('summary,button')&&e.getBoundingClientRect().height<43.9)).map(e=>[e.className,e.innerText,e.clientWidth,e.scrollWidth])""")
            assert not bad,(title,width,scale,bad)
            if scale==2:page.evaluate('normal()')
    page.set_viewport_size(dict(width=390,height=844))


def check(browser,root,withdraw):
    source=root/'verleng.json'
    before=loads(source.read_text())['w']
    player=before['teams']['c0']['roster'][1]
    pid=player['id']
    with install(browser,ZIP,touch=True) as page:
        page.set_viewport_size(dict(width=390,height=844))
        page.emulate_media(reduced_motion='reduce')
        load(page,source)
        page.set_default_timeout(60000)
        r=Run(page,'nu',None)
        r.tap('tab:Selectie');r.tap('go15:Selectie:Contracten')
        r.tap('player:1:Beheer')
        r.tap('listplayer:'+pid)
        form=page.locator('.introduce49')
        expect(form).to_contain_text('Vertrek vanaf 16 dec')
        confirm=form.locator('[data-act^="confirmlist:"]')
        for bad in ('','-1000','832001'):
            r.fill('#listask',bad)
            expect(confirm).to_be_disabled()
        r.fill('#listask','832000')
        if not withdraw:
            r.select(page.locator('#saleScope49'),'direct')
            expect(confirm).to_be_disabled()
            r.fill('#saleFilter49','ajax')
            r.select(page.locator('#saleClub49'),'c2')
        expect(confirm).to_be_enabled()
        r.tap(form.locator('summary'))
        expect(form.locator('.releasedWage49')).to_be_visible()
        fit(page,form,'aanbieden')
        r.tap('confirmlist:'+pid)
        r.tap('tab:Transfers');r.tap('go15:Transfers:Te koop')
        listing=page.locator('.listed49')
        expect(listing).to_contain_text(player['name'])
        expect(listing).to_contain_text('Openbaar' if withdraw else 'Alleen Ajax')
        expect(listing).to_contain_text('Geen open koopbod')
        expect(listing.locator('.cashSum49')).to_have_text('€ 832.000')
        if not withdraw:expect(listing).to_contain_text('Nog niet bezorgd')
        fit(page,listing,'lijst')
        r.tap('renew:1')
        field=page.locator('#withdrawOnRenew49')
        expect(field).not_to_be_checked()
        expect(page.locator('.renewListing49')).to_contain_text('€ 832.000')
        fit(page,page.locator('.renewListing49'),'verlengen')
        r.tap(field)
        r.tap('close')
        expect(listing).to_have_count(1)
        r.tap('renew:1')
        expect(field).not_to_be_checked()
        if withdraw:r.tap(field)
        r.tap(page.locator('#ask17'))
        r.tap('playerTalk34:offer')
        expect(page.locator('#dialogue34')).to_contain_text('Persoonlijk akkoord')
        expect(field).to_be_checked(checked=withdraw)
        r.tap(page.locator('[data-act^="signrenew:"]:visible').first)
        expect(page.locator('#sheet')).not_to_be_visible()
        expect(listing).to_have_count(0 if withdraw else 1)
        r.tap('tab:Overzicht')
        after=export(page,root/('intrekken.gz' if withdraw else 'houden.gz'),download_timeout=90000)
        t=after['teams']['c0']
        p=next(x for x in t['roster'] if x['id']==pid)
        assert before['day']==after['day'] and player['contract']==1 and p['contract']==2
        assert p['week17']==15.8 and t['cash']==before['teams']['c0']['cash']-45
        current=after.get('saleListings',{}).get(pid)
        if withdraw:assert current is None
        else:assert current['ask']==832 and current['target49']=='c2' and current['day']==86
        print(p['name'],p['week17'],t['cash'],current,flush=True)


def bid(browser,root):
    make_bids(ZIP,root)
    with install(browser,ZIP,touch=True) as page:
        before=view(page,root,'listed')
        offer=before['incoming']
        r=Run(page,'nu',None)
        r.tap('tab:Transfers');r.tap('go15:Transfers:Te koop')
        listing=page.locator('.listed49')
        expect(listing).to_contain_text(offer['name'])
        expect(listing).to_contain_text('1 open bod')
        expect(listing).to_contain_text('Bod van PSV')
        fit(page,listing,'met bod')
        r.tap('focus28:'+offer['id']+':'+offer['buyer'])
        r.tap('acceptincoming')
        expect(page.locator('.reviewSale49')).to_contain_text(offer['name'])
        expect(page.locator('.reviewSale49')).to_contain_text('100.000')
        r.tap('close')
        r.tap('tab:Overzicht')
        saved=export(page,root/'bod.gz',download_timeout=90000)
        assert saved['incoming']==offer and saved['saleListings']==before['saleListings']
        assert saved['teams'][saved['club']]['cash']==before['teams'][saved['club']]['cash']
        print('Bod en vraagprijs apart, na sluiten beide intact',flush=True)


if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        root=Path(temp)
        fixtures(root)
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            for withdraw in (True,False):check(browser,root,withdraw)
            bid(browser,root)
        finally:browser.close()
