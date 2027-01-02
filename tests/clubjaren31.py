"""Heropen een geëxporteerde jaarwissel op een offline telefoon."""
from argparse import ArgumentParser
import gzip
import json
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,ZIP
from facilities import tap
from mobile import expect_fit


def verify(page,case,folder):
    raw=(case/'opening.ssl').read_bytes()
    w=json.loads(gzip.decompress(raw) if raw.startswith(bytes.fromhex("1f8b")) else raw)['w']
    proof=json.loads((case/'verschillen.json').read_text())['changed']
    year,club=w['year'],w['owner21']['active']
    t=w['teams'][club]
    assert w['day']==0 and w['unemployed20'] and year==proof['year'] and club==proof['club']
    assert round(t['cash']*1000)==proof['cash'] and t['policy21']['sponsorMandate']
    page.set_viewport_size(dict(width=320,height=568))
    page.set_default_timeout(60000)
    with page.expect_file_chooser() as picker:
        tap(page,'import')
    picker.value.set_files(case/'opening.ssl')
    page.locator('.hero31 [data-act^="load:"]').first.tap()
    expect(page.locator('.bar15')).to_be_visible(timeout=60000)

    def home():
        if page.locator('[data-act="go15:Eigendom:Mijn club"]:visible').count():
            tap(page,'go15:Eigendom:Mijn club')
        else:
            tap(page,'tab:Menu')
            tap(page,'go15:Eigendom:')
        banner=page.locator('.oaBanner42')
        expect(banner).to_contain_text(t['name'])
        expect(banner).to_contain_text(str(proof['pct'])+'% eigendom')
        expect(page.locator('.oaLead42')).to_contain_text(proof['name'])
        expect(page.locator('.oaLead42')).to_contain_text('Je beslist zelf over elk contract')

    home()
    for width,height in [(320,568),(844,390),(1280,800)]:
        page.set_viewport_size(dict(width=width,height=height))
        assert not expect_fit(page,'Opening '+str(year))['clipped']
    page.set_viewport_size(dict(width=320,height=568))
    tap(page,'office42:Scout:Jeugd')
    expect(page.locator('body')).to_contain_text('Jeugdopleiding')
    home()
    tap(page,'office42:Geld:Overzicht:sponsors42')
    expect(page.locator('#sponsors42 .sponsorRole')).to_contain_text('Het bestuur kiest')
    expect(page.locator(f'[data-act="sponsor42:revoke:{club}"]')).to_be_visible()
    euros=f"{proof['cash']:,}".replace(',','.')
    expect(page.locator('body')).to_contain_text('€ '+euros)
    home()
    tap(page,'office42:Selectie:Contracten')
    if proof.get('academy'):
        p=next(x for x in t['roster'] if x['id']==proof['academy'][0])
        expect(page.locator('body')).to_contain_text(p['name'])
        expect(page.locator('body')).to_contain_text(f"€ {round(1000*p['week17'])} per week")
        card=page.locator('.ownerContract49').filter(has_text=p['name'])
        expect(card).to_contain_text('Akkoord van de eigenaar')
    print('Opening',year,club,t['name'],proof['pct'],proof['name'],euros,proof.get('academy'),flush=True)
    home()
    tap(page,'go15:Eigendom:Clubhistorie')
    page.locator('[data-ha="year"]').tap()
    page.select_option('#haYear',str(year-1))
    tap(page,f'clubarchive:{club}:{year-1}')
    expect(page.locator('#archiveyear')).to_have_value(str(year-1))
    expect(page.locator('#archiveclub')).to_have_value(club)
    history=next(h for h in w['history'] if h['year']==year-1)
    available=[(i,f) for i,f in enumerate(history['reports']) if club in (f['h'],f['a'])]
    assert available
    index,f=next((i,f) for i,f in available if page.locator(f'[data-act="oldreport:{year-1}:{i}"]:visible').count())
    tap(page,f'oldreport:{year-1}:{index}')
    expect(page.locator('#sheet .fixture-pair strong')).to_have_text(' – '.join(map(str,f['sc'])))
    expect(page.locator('#sheet')).to_contain_text(t['name'])
    tap(page,'close')
    print('In archief',year-1,len(available),'bekeken',f['id'],f['sc'],flush=True)
    assert page.reload().from_service_worker
    page.locator('.hero31 [data-act^="load:"]').first.tap()
    expect(page.locator('.bar15')).to_be_visible(timeout=60000)
    home()
    new=export(page,folder/('hervat-'+str(year)+'.gz'),download_timeout=90000)
    for k in ['year','day','unemployed20','club','owner21','private21']:
        assert new[k]==w[k],k
    for k in ['name','cash','opening','policy21','sponsor42','boss20','offers22']:
        assert new['teams'][club].get(k)==t.get(k),k
    latest=new['teams'][club]['roster']
    assert [(p['id'],p['contract'],p['week17']) for p in latest]==[(p['id'],p['contract'],p['week17']) for p in t['roster']]
    print('Offline hervat, geen gewijzigde contracten, boekingen of bevoegdheden.',flush=True)


if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('cases',type=Path,nargs='+')
    args.add_argument('--archive',type=Path,default=ZIP)
    options=args.parse_args()
    expect.set_options(timeout=30000)
    with TemporaryDirectory() as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        for case in options.cases:
            with install(browser,options.archive,touch=True) as page:
                verify(page,case,Path(temp))
        browser.close()
