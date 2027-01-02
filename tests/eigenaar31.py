"""Echte verkoop, eerder advies en twee kantoren in de offline Pages-ZIP."""
from os import environ
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from subprocess import run
from playwright.sync_api import sync_playwright,expect
from owner_office import import_fixture,fits
from coach_upgrade import install,export,DIST,ZIP
from facilities import tap
from json import loads

def compare(p):
    tap(p,'go15:Eigendom:Staf')
    p.locator('.cmSearch22 summary').tap()
    p.select_option('#cm_state','all')
    p.select_option('#cm_style','aanvallend')
    p.fill('#cm_years','0')
    tap(p,'coach22:filter')
    cards=p.locator('.cmGrid22 article')
    assert cards.count()>=2
    for card in cards.all():expect(card).to_contain_text('aanvallend')
    # Trigger both choices while the first save is still pending. A
    # duplicate press on the first choice should not cancel it.
    choices=p.locator('.cmGrid22 [data-act^="coach22:compare:"]')
    ids=choices.evaluate_all("""buttons=>{
        const [a,b]=buttons
        a.click()
        if(document.body.getAttribute('aria-busy')!=='true')throw Error('Geen opslag bezig')
        a.click()
        b.click()
        return [a,b].map(el=>el.dataset.act.split(':').pop())
    }""")
    table=p.locator('.cmCompare22')
    for word in ('Huidig contract','Jaarloon','Gewenst mandaat','Gewenst budget','Duels'):
        expect(table).to_contain_text(word)
    assert not table.evaluate('e=>e.scrollWidth>e.clientWidth+1')
    expect(p.locator('body')).not_to_have_attribute('aria-busy','true')
    assert choices.evaluate_all("""buttons=>buttons.filter(x=>x.textContent==='Gekozen').map(el=>el.dataset.act.split(':').pop())""")==ids
    fits(p,'trainer vergelijken')
    tap(p,'coach22:clear')
    for index in (0,1):
        choices.nth(index).tap()
        expect(choices.nth(index)).to_have_text('Gekozen')
    expect(table).to_contain_text('Huidig contract')
    expect(p.locator('body')).not_to_have_attribute('aria-busy','true')

    print(cards.count(),'kandidaten op de pagina, allen aanvallend',flush=True)
    tap(p,'go15:Eigendom:Mijn club')
    return ids

def sale(p,folder):
    raw=loads((folder/'verkoop.json').read_text())['w']
    owner=raw['owner21']['active']
    t=raw['teams'][owner]
    bid=t['desk42']['incoming']
    import_fixture(p,folder,'verkoop',320)
    p.set_default_timeout(25000)
    tap(p,'tab:Menu')
    tap(p,'go15:Eigendom:')
    expect(p.locator('.oaRoom31')).to_contain_text('Voorzichtige raming')
    expect(p.locator('.oaQueue42')).to_contain_text(bid['name'])
    fits(p,'beslissing')
    compared=compare(p)
    p.locator('.oaQueue42 [data-act^="ownerOffer49:"]').first.tap()
    tap(p,'acceptincoming')
    sheet=p.locator('.reviewSale49')
    expect(sheet).to_contain_text(t['boss20']['name'])
    expect(sheet).to_contain_text('eerst een vervanger')
    saving=sheet.locator('.releasedWage49')
    expect(saving).to_contain_text('Minder vast loon in S'+str(raw['year']+1))
    player=next(x for x in t['roster'] if x['id']==bid['id'])
    if 'week17' in player:
        due=round(52000*player['week17']) if player['contract']>1 else 0
        expect(saving.locator('strong').last).to_have_text('€ '+f'{due:,}'.replace(',','.'))
    fits(p,'advies bij verkoop')
    tap(p,'close')
    tap(p,'acceptincoming')
    tap(p,'approveSale49')
    expect(p.locator('#sheet')).to_be_hidden()
    tap(p,'back15')
    expect(p.locator('.oaQueue42')).to_contain_text('vervanger')
    tap(p,'go15:Eigendom:Overleg')
    expect(p.locator('#app')).to_contain_text('na verkoop')
    expect(p.locator('#app')).to_contain_text('Jij beslist over een vervanger')
    fits(p,'reactie')
    tap(p,'go15:Eigendom:Mijn club')
    tap(p,'tab:Overzicht')
    after=export(p,folder/'na-verkoop.gz')
    assert after['teams'][owner]['policy21']['compare22']==compared
    assert after['club']==raw['club']
    assert after['teams'][raw['club']]['cash']==raw['teams'][raw['club']]['cash']
    assert after['teams'][owner]['cash']==t['cash']+bid['price']
    assert after['teams'][owner]['policy21']['relation']==t['policy21']['relation']-3
    assert [a['name'] for a in after['teams'][bid['buyer']]['roster']].count(bid['name'])==1
    assert p.reload().from_service_worker
    p.locator('.hero31 [data-act^="load:"]').first.tap()
    tap(p,'tab:Menu')
    tap(p,'go15:Eigendom:')
    tap(p,'go15:Eigendom:Beleid')
    expect(p.locator('#app')).to_contain_text('Na jouw verkoop van '+bid['name'])
    fits(p,'na verkoop')
    print('Advies, annuleren, tekenen, opvolging, één betaling en hervatting',flush=True)

def main():
    with TemporaryDirectory(dir=DIST) as temp:
        folder=Path(temp)
        path=folder/'verkoop.json'
        run(['node','--test','--test-name-pattern=Beerschot','tests/eigenaar31.test.mjs'],env={**environ,'SSL_OWNER31':str(path)},check=True)
        with sync_playwright() as pw:
            b=pw.chromium.launch(executable_path=which('chromium'))
            try:
                with install(b,ZIP,touch=True) as p:
                    try:sale(p,folder)
                    except Exception:
                        print(p.locator('body').inner_text()[:1000])
                        print(p.locator('[data-act]:visible').evaluate_all("els=>els.map(x=>x.dataset.act).slice(0,40)"))
                        raise
            finally:b.close()
if __name__=='__main__':main()
