"""Eén eigenaar, een aparte trainersclub en dezelfde transferlijst op beide eigenaarsroutes."""
from verkoopoverleg49 import Path,TemporaryDirectory,which,sync_playwright,expect,DIST,ZIP,Run,install,export,fit,make_bids,view


def owner(browser,root):
    make_bids(ZIP,root)
    with install(browser,ZIP,touch=True) as page:
        before=view(page,root,'owner')
        page.set_default_timeout(60000)
        t=before['teams']['c95']
        p=t['roster'][-1]
        pid=p['id']
        r=Run(page,'nu',None)
        r.tap('tab:Menu')
        r.tap('go15:Eigendom:')
        r.tap('go15:Eigendom:Spelers')
        r.tap('desk22:filter:team')
        r.tap('desk22:release:'+pid)
        r.tap('desk22:advertise:'+pid)
        r.tap('desk22:release:'+pid)
        expect(page.locator('#sheet')).to_contain_text('Zonder vraagprijs')
        r.tap('office42:Transfers:Te koop')
        listing=page.locator('.listed49').filter(has_text=p['name'])
        expect(listing).to_contain_text('Zonder vraagprijs')
        expect(listing).not_to_contain_text('€ 0')
        expect(page.locator('.bar15')).to_contain_text(t['name'])
        fit(page,listing,'zonder vraagprijs')
        r.tap('listplayer:'+pid)
        expect(page.locator('#saleScope49')).to_have_value('invite')
        expect(page.locator('#listask')).to_be_hidden()
        r.select(page.locator('#saleScope49'),'public')
        r.fill('#listask','0')
        r.tap('confirmlist:'+pid)
        expect(listing.locator('.cashSum49')).to_have_text('€ 0')
        r.tap('listplayer:'+pid)
        r.fill('#listask','-1000')
        r.select(page.locator('#saleScope49'),'invite')
        r.tap('confirmlist:'+pid)
        expect(listing).to_contain_text('Zonder vraagprijs')
        r.tap('listplayer:'+pid)
        r.tap('unlist:'+pid)
        expect(listing).to_have_count(0)
        r.tap('back15')
        # Terug brengt de eigenaar bij de spelers van zijn eigen club.
        expect(page.locator('.bar15')).to_contain_text(t['name'])
        expect(page.locator('[data-act="desk22:filter:team"]')).to_be_visible()
        r.tap('tab:Overzicht')
        expect(page.locator('.bar15')).to_contain_text('PSV')
        after=export(page,root/'eigen.gz',download_timeout=90000)
        assert before['day']==after['day'] and before['club']==after['club']=='c0'
        target=after['teams']['c95']
        assert t['cash']==target['cash'] and t['desk42']['incoming']==target['desk42']['incoming']
        assert pid not in after.get('saleListings',{})
        signed=next(x for x in target['roster'] if x['id']==pid)
        assert all(k not in signed for k in ('available20','recovery43','review29'))
        print(t['name'],p['name'],'vrij bieden, gratis vertrek en intrekken, zelfde open bod',flush=True)


if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:owner(browser,Path(temp))
        finally:browser.close()
