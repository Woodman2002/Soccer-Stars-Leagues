"""Last registration morning with atypical but valid imported balances."""
from pathlib import Path
from tempfile import TemporaryDirectory
from shutil import which
import json
from playwright.sync_api import expect, sync_playwright
from owner_office import fixtures, import_fixture, fits
from facilities import install, tap, ZIP, DIST

with sync_playwright() as pw,TemporaryDirectory(dir=DIST) as temp:
 b=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
 folder=Path(temp)
 fixtures(ZIP,folder)
 backup=folder/'form.json'
 data=json.loads(backup.read_bytes())
 w=data['w']
 w['day']=17
 t=w['teams']['c0']
 t['cash']=-123456.789
 t['name']='Eindhovense Voetbalvereniging De Lichtstad'
 for p in t['roster'][4:]:p['injuredUntil']=60
 backup.write_text(json.dumps(data))
 with install(b,ZIP,touch=True) as page:
    import_fixture(page,folder,'form',320)
    tap(page,'tab:Menu')
    tap(page,'go15:Selectie:')
    page.locator('.rail15 [data-act="go15:Selectie:Planning"]').tap()
    box=page.locator('.entry43').first
    box.locator('summary').first.tap()
    box.locator('.entryCash43 summary').tap()
    print(box.inner_text()[:1000],flush=True)
    for width,height in [(320,568),(360,800),(390,844)]:
        page.set_viewport_size(dict(width=width,height=height))
        fits(page,'Planning')
        bad=box.locator('div,summary,b,button').evaluate_all(
            'els=>els.filter(e=>e.clientWidth>0&&e.scrollWidth>e.clientWidth+1).map(e=>[e.className,e.innerText.slice(0,60)])')
        assert not bad,bad
        box.locator('button').filter(has_text='Jaarplan').tap(trial=True)
        print(width,'handelingen bereikbaar')
    box.locator('button').filter(has_text='Jaarplan').tap()
    page.locator('summary').filter(has_text='Meerjarenbegroting').first.tap()
    payment=page.locator('summary').filter(has_text='Betaaldagen').first
    payment.tap()
    expect(page.locator('body')).to_contain_text('Laagste ruimte')
    for width in [320,360,390]:
        page.set_viewport_size(dict(width=width,height=670))
        fits(page,'Betaaldagen')
    print(payment.locator('..').inner_text()[:500])
    assert page.reload().from_service_worker
 b.close()
