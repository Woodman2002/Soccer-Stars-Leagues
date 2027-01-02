"""De echte opgeslagen huurbrief, reactie en boeking vanuit beide rollen."""
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from subprocess import run
from os import environ
from owner_office import import_fixture, fits
from coach_upgrade import install,export,DIST,ZIP
from playwright.sync_api import sync_playwright,expect
from facilities import tap
import json
with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
 folder=Path(temp)
 run(['node','--test','tests/huur44.test.mjs'],env={**environ,'SSL_HUUR44':str(folder/'huur')},check=True)
 b=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
 for side in [1,2]:
  src=json.loads((folder/f'huur{side}.json').read_text())['w']
  player,my=src['news'][0]['loan27'][:2]
  key=':'+player+':'+my
  for yes in [False,True,None]:
   kind=f'huur{side}'
   if yes is None:
    src['teams']['c0']['cash']=3
    kind+='tekort'
    (folder/(kind+'.json')).write_text(json.dumps({'format':'ssl-backup-1','w':src}))
   with install(b,ZIP,touch=True) as page:
    import_fixture(page,folder,kind,320 if side==1 else 360)
    if not page.locator('[data-act="letter:0"]:visible').count():
        tap(page,'mailbox')
    tap(page,'letter:0')
    tap(page,'contract27'+key)
    expect(page.locator('#sheet')).to_contain_text('Zonder instemming')
    fits(page,'aanbod')
    if yes is None:
        expect(page.locator('#sheet')).to_contain_text('kan de terugbetaling nu niet voldoen')
        expect(page.locator('[data-act^="mutual27:"]')).to_have_count(0)
    if yes:
        tap(page,'mutual27'+key)
        expect(page.locator('#sheet')).to_contain_text('4.000')
        sheet=page.locator('#sheet')
        home,away=(src['teams'][x]['name'] for x in ('c0','c1'))
        expect(sheet).to_contain_text('Kas '+(home if side==1 else away)+' na beëindiging')
        expect(sheet).not_to_contain_text('Kas '+(away if side==1 else home)+' na beëindiging')
        expect(sheet).to_contain_text(home+' betaalt aan '+away)
        expect(sheet).to_contain_text('Speelgerechtigd bij '+home)
        expect(sheet).to_contain_text('Weekloon bij '+home)
        expect(sheet).to_contain_text('Weekloon bij '+away)
        fits(page,'verrekening')
    tap(page,('accept44' if yes else 'decline44')+key)
    expect(page.locator('#sheet')).not_to_be_visible()
    saved=export(page,folder/'na.json.gz')
    for team in ['c0','c1']:
        delta=saved['teams'][team]['cash']-src['teams'][team]['cash']
        assert abs(delta-((-4 if team=='c0' else 4) if yes else 0))<1e-6
    assert any(p['id']==player for p in saved['teams']['c0' if yes else 'c1']['roster'])
    print(kind,'aanvaard' if yes else 'geweigerd',flush=True)
 b.close()
