"""Een vrijwillige afspraak meenemen van de bespreking tot de daadwerkelijke inschrijving."""
from pathlib import Path
from tempfile import TemporaryDirectory
from shutil import which
from playwright.sync_api import sync_playwright,expect
from betalingscontrole49 import open_player,agree,send
from coach_upgrade import DIST,ZIP,install,export,click
from videos49 import step
from voorstel import role


def trial(page,folder):
    before=open_player(page,True)
    page.locator('#ask17').tap()
    choice=page.locator('#pact49')
    expect(choice).to_have_value('')
    choice.select_option('minutes')
    summary=page.locator('#pactInfo49')
    expect(summary).to_contain_text('drie beschikbare duels')
    amount=int(summary.inner_text().split()[0])
    agree(page)
    expect(page.locator('#personalBid49')).to_contain_text(f'{amount} minuten')
    step(page,'contract')
    expect(choice).to_have_value('minutes')
    choice.select_option('start')
    step(page,'talk')
    expect(page.locator('#reviewTerms')).to_have_count(0)
    expect(page.locator('#dialogue34')).to_contain_text('basisplaats')
    step(page,'contract')
    choice.select_option('minutes')
    step(page,'review')
    pending=send(page,folder)
    offer,=pending['offers']
    assert offer['flags']['pact49']=='minutes' and offer['state']=='open'
    assert pending['teams']['c0']['cash']==before['teams']['c0']['cash']
    assert page.reload().from_service_worker
    page.locator('.hero31 [data-act^="load:"]').first.tap()
    expect(page.locator('.bar15')).to_contain_text('PSV')
    role(page,'Transfers','Verstuurd')
    card=page.locator('article.offerReply49').filter(has_text='Seppe Vandenberghe')
    expect(card).to_contain_text(f'Belofte · {amount} minuten in drie beschikbare duels')
    click(page,'tab:Overzicht')
    for _ in range(3):
        click(page,'nextday')
    end=export(page,folder/'aangekomen.gz')
    player,=[p for p in end['teams']['c0']['roster'] if p['id']==offer['id']]
    promise=player['mood17']['promise20']
    assert (promise['kind'],promise['goal'],promise['left'],promise['day14'])==('minutes',amount,3,2)
    assert 'pact49' not in player['terms20']
    print('Seppe Vandenberghe',amount,'minuten afgesproken, pas actief na ondertekening op dag 2.')


def purchase(page,folder):
    open_player(page)
    page.locator('#amount').fill('261000')
    step(page,'contract')
    page.locator('#pact49').select_option('start')
    page.locator('#sign28').fill('3000')
    page.locator('#weekly17').fill('727')
    agree(page)
    expect(page.locator('#personalBid49')).to_contain_text('basisplaats')
    page.locator('#today14').check()
    signed=send(page,folder)
    club=signed['teams']['c0']
    buyer,=[p for p in club['roster'] if p['name']=='Wout Kuipers']
    promise=buyer['mood17']['promise20']
    assert (promise['kind'],promise['club'],promise['day14'],promise['left'])==('start','c0',0,3)
    assert promise['count14']==len(club['roster'])
    print('Wout Kuipers tekent met één persoonlijke afspraak over een basisplaats.')


if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            with install(browser,ZIP,touch=True) as page:
                trial(page,Path(temp))
            with install(browser,ZIP,touch=True) as page:
                purchase(page,Path(temp))
        finally:
            browser.close()

