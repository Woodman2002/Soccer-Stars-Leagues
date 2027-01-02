"""De twee bevoegde loketten naast een andere baan, vanuit de offline Pages-ZIP."""
import json
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from playwright.sync_api import sync_playwright,expect
from owner_office import import_fixture,fits
from coach_upgrade import install,export,DIST,ZIP
from facilities import tap


def fixtures(folder):
    with ZipFile(ZIP) as archive:
        for name in ('world/game-worker.js','ui/game.js'):
            archive.extract(name,folder)
    run(['node','--test','tests/huurbrief49.test.mjs'],check=True,
        env={**environ,'SSL_BRIEF49':str(folder)+'/', 'SSL_SITE':str(folder)})


def seller(page,folder,w):
    club=w['owner21']['active']
    player=next(p['id'] for p in w['teams'][club]['roster'] if p['name']=='Joel Doekhi')
    tap(page,'go15:Eigendom:Spelers')
    tap(page,'desk22:filter:team')
    tap(page,'desk22:release:'+player)
    page.select_option('#loanshare','0.75')
    page.select_option('#saleoption','must')
    page.select_option('#borrower11','c0')
    page.select_option('#security42','half')
    page.select_option('#split42','yes')
    for key,value in [('goal27','0'),('fee28','48000'),('price28','3000000')]:
        page.locator('#'+key).fill(value)
    quote=page.locator('#quote27')
    print(quote.inner_text(),flush=True)
    expect(quote).to_contain_text('1.950.000')
    expect(quote).to_contain_text('300.000')
    expect(quote).to_contain_text('750.000')
    expect(quote).not_to_contain_text('/wk')
    fits(page,'verkoopofferte')
    tap(page,'desk22:lend:'+player)
    expect(page.locator('#sheet')).not_to_be_visible()
    tap(page,'tab:Overzicht')
    saved=export(page,folder/'sluiten.gz')
    deal=next(p for p in saved['teams']['c0']['roster'] if p['id']==player)['loan']
    assert deal['purchase42']['deposit']==1500 and deal['purchase42']['later']==750
    assert saved['teams'][club]['cash']==w['teams'][club]['cash']+48
    assert saved['teams']['c0']['cash']==w['teams']['c0']['cash']-1548
    print('Huurcontract ondertekend',flush=True)


def verify(page,folder,case,width):
    w=json.loads((folder/(case+'.json')).read_text())['w']
    page.emulate_media(reduced_motion='reduce')
    import_fixture(page,folder,case,width)
    page.set_default_timeout(35000)
    club=w['owner21']['active']
    if case=='twee':
        both=[(i,x) for i,x in enumerate(w['news']) if 'belangenconflict' in x['msg']]
        assert len(both)==2
        for kind in ('overzicht','kalender'):
            if kind=='kalender':
                tap(page,'tab:Kalender')
                tap(page,'go15:Kalender:Maand')
            for i,n in both:
                office=('Eigenaar · ' if n.get('owner32') else '')+w['teams'][n['office32']]['name']
                item=page.locator(f'[data-act="letter:{i}"]:visible').filter(has_text='belangenconflict')
                label=item.locator('.office32' if kind=='overzicht' else 'small')
                expect(label).to_contain_text(office)
                assert not item.evaluate('e=>e.scrollWidth>e.clientWidth+1')
            fits(page,kind)
        print('Beide loketten zichtbaar in Overzicht en Kalender',width,flush=True)
        return
    assert club!=w['club']
    sheet=page.locator('#sheet')
    if case=='voorstel':
        tap(page,'tab:Menu')
        tap(page,'go15:Eigendom:')
        seller(page,folder,w)
        return
    if case.startswith('antwoord'):
        i,letter=next((k,n) for k,n in enumerate(w['news']) if n.get('loan27'))
        player,office=letter['loan27'][:2]
        assert office==club
        key=':'+player+':'+office
        if not page.locator(f'[data-act="letter:{i}"]:visible').count():
            tap(page,'mailbox')
        tap(page,'letter:'+str(i))
        tap(page,'contract27'+key)
        expect(sheet).to_contain_text('Zonder instemming')
        fits(page,'aanbod')
        yes=case=='antwoord1'
        if yes:
            tap(page,'mutual27'+key)
            expect(sheet).to_contain_text('4.000')
            fits(page,'verrekening')
        tap(page,('accept44' if yes else 'decline44')+key)
        expect(sheet).not_to_be_visible()
        saved=export(page,folder/'na.json.gz')
        for team in ['c0','c1',w['club']]:
            delta=saved['teams'][team]['cash']-w['teams'][team]['cash']
            assert abs(delta-({'c0':-4,'c1':4}.get(team,0) if yes else 0))<1e-6
        assert any(p['id']==player for p in saved['teams']['c0' if yes else 'c1']['roster'])
        result=saved['news'][:len(saved['news'])-len(w['news'])]
        assert [(n['office32'],n.get('owner32')) for n in result]==[(office,True)],result
        print(case,width,office,result[0]['msg'],flush=True)
        return
    p=next(x for t in w['teams'].values() for x in t['roster'] if x.get('loan'))
    tap(page,'tab:Menu')
    tap(page,'go15:Eigendom:')
    tap(page,'office42:Transfers:Huur')
    tap(page,'contract27:'+p['id']+':'+club)
    fits(page,'huurcontract')
    expect(sheet).not_to_contain_text('dag 1 daarna')
    expect(sheet).not_to_contain_text('Vooruit of in depot')
    def amount(label,k):
        line=sheet.locator('.item15').filter(has_text=label)
        expect(line.locator('strong')).to_have_text(f'€ {round(1000*k):,}'.replace(',','.'))
    purchase=p['loan']['purchase42']
    amount('Termijn op 6 jul 2027',purchase['later'])
    amount('In depot' if purchase['deposit'] else 'Voorschot aan de verkoper',purchase['deposit']+purchase['advance'])
    if case=='ontvangst':
        amount('Voor de vorige club bij overname',300)
        amount('Netto te ontvangen bij overname',1950)
    else:
        amount('Te betalen bij overname',898)
        expect(sheet).not_to_contain_text('Voor de vorige club')
        if case=='depot':
            expect(sheet).to_contain_text('Voorwaardelijke koop')
            expect(sheet).to_contain_text('Bij Europees ticket · bij de jaarovergang')
        else:
            expect(sheet).to_contain_text('Koopverplichting')
    assert not sheet.evaluate('e=>e.scrollWidth>e.clientWidth+1')
    print(case,width,sheet.inner_text().split('Huursom')[-1][:260],flush=True)


def calendar(page,folder,case,width):
    w=json.loads((folder/(case+'.json')).read_text())['w']
    page.emulate_media(reduced_motion='reduce')
    import_fixture(page,folder,case,width)
    page.set_default_timeout(35000)
    p=next(x for t in w['teams'].values() for x in t['roster'] if x.get('loan'))
    tap(page,'tab:Menu')
    tap(page,'go15:Eigendom:')
    tap(page,'office42:Geld:Overzicht:sponsors42')
    box=page.locator('#planCash42 details').filter(has_text='Betaalkalender')
    box.locator('summary').first.tap()
    if case=='ontvangst':
        rows=box.locator('.moneyrow').filter(has_text=p['name'])
        expect(rows).to_have_count(2)
        expect(rows.locator('b')).to_have_text(['€ 1.950.000','€ 750.000'])
        expect(rows.first).to_contain_text('Netto bij verkoop')
        expect(rows.first).to_contain_text('16 dec 2026')
    else:
        group=box.locator('.payClause49').filter(has_text=p['name'])
        expect(group).to_have_count(1)
        expect(group.locator('strong')).to_have_text(p['name'])
        expect(group.get_by_text('Bij Europees ticket',exact=True)).to_have_count(1)
        rows=group.locator('.moneyrow')
        expect(rows.locator('span')).to_have_text(['Bij overname','Restant op 6 jul 2027'])
        expect(rows.locator('b')).to_have_text(['−€ 898.000','−€ 898.000'])
        expect(box).not_to_contain_text('doorverkoop')
    expect(box).to_contain_text('6 jul 2027')
    assert not box.evaluate('e=>e.scrollWidth>e.clientWidth+1')
    box.scroll_into_view_if_needed()
    if environ.get('SSL_KALENDER49'):
        page.screenshot(path=Path(environ['SSL_KALENDER49'])/(case+'.png'))
    home='go15:Eigendom:Mijn club'
    tap(page,home if page.locator(f'[data-act="{home}"]:visible').count() else 'back15')
    expect(page.locator('.oa42')).to_be_visible()
    saved=export(page,folder/'kalender.gz')
    assert saved['globe20']['bills']==w['globe20']['bills']
    for club in ['c0','c1','c271']:
        assert saved['teams'][club]['cash']==w['teams'][club]['cash']
    assert next(a for a in saved['teams']['c0']['roster'] if a['id']==p['id'])['loan']==p['loan']
    print('Betaalkalender',case,width,flush=True)


if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        folder=Path(temp)
        fixtures(folder)
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            for case,width in [('ontvangst',320),('depot',390)]:
                with install(browser,ZIP,touch=True) as page:
                    calendar(page,folder,case,width)
            for case,width in [('antwoord1',320),('antwoord2',390),('vooruit',320),('depot',390),('ontvangst',320),('voorstel',320),('twee',320)]:
                with install(browser,ZIP,touch=True) as page:
                    verify(page,folder,case,width)
        finally:
            browser.close()
