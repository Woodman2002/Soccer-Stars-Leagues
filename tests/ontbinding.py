"""Beide partijen beslissen bij ontbinding. Controle voor en na hervatten vanuit de ZIP."""
from argparse import ArgumentParser
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,ZIP,DIST
from facilities import tap,load
from beslisagenda import layout



def fixtures(archive,folder):
    with ZipFile(archive) as source:
        source.extract("world/game-worker.js",folder)
    run(["node","--input-type=module","-e",r"""
import {engine} from './tests/bundle.mjs';
import {oudeBeginstand} from './tests/beginstand.mjs';
import {writeFileSync} from 'node:fs';
const {world_market:M}=await engine();
const w=oudeBeginstand(23901),t=w.teams.c0;
const p=t.roster.find(x=>x.name==='Milan Hoekstra');
p.mood17.request='Transfer';
const q=M.separation.quote(w,t,p);
if(!q.ok||q.ask!==191.547)throw Error('Andere kandidaat');
writeFileSync(process.argv[1]+'/vertrek.json',JSON.stringify({format:'ssl-backup-1',w}));
""",str(folder)],check=True,env={**environ,'SSL_SITE':str(folder)})


def trial(page,folder,shots):
    load(page,folder/'vertrek.json')
    page.set_viewport_size(dict(width=390,height=844))
    page.set_default_timeout(45000)
    def contracts():
        tap(page,'tab:Selectie')
        tap(page,'go15:Selectie:Contracten')
    def form(player):
        page.locator('.sqBody').filter(has_text=player).first.tap()
        page.locator('[data-act^="proposeExit:"]').first.tap()
    contracts()
    form('Bradley Dupont')
    expect(page.locator('#sheet')).to_contain_text('Hij wil zijn contract houden')
    expect(page.locator('#exitPayment')).to_have_count(0)
    tap(page,'close')
    form('Milan Hoekstra')
    amount=page.locator('#exitPayment')
    expect(amount).to_have_value('191.547')
    for num in ['0','191546','191546.9','','-2','500000000']:
        amount.fill(num)
        expect(page.locator('[data-act=checkExit]')).to_be_disabled()
    amount.fill('191548')
    expect(page.locator('[data-act=checkExit]')).to_be_enabled()
    layout(page,shots,'ontbinding-voorstel','#sheet .renew15')
    tap(page,'checkExit')
    detail=page.locator('#sheet .reviewSale49')
    expect(detail).to_contain_text('191.548')
    balance=detail.locator('.item15').filter(has_text='Clubkas na vertrek')
    expect(balance.locator('small')).to_have_text('Nu € 5.136.306')
    expect(balance.locator('strong')).to_have_text('€ 4.944.758')
    expect(detail.locator('.exitCash49')).to_have_count(3)
    expect(detail).to_contain_text('9 → 8')
    expect(detail).to_contain_text('openstaande rekeningen')
    layout(page,shots,'ontbinding-controle','#sheet .reviewSale49')
    tap(page,'close')
    tap(page,'tab:Overzicht')
    before=export(page,folder/'voor.gz')
    assert before['teams']['c0']['cash']==5136.306
    contracts()
    form('Milan Hoekstra')
    amount.fill('191548')
    tap(page,'checkExit')
    approve=page.locator('[data-act=approveExit]')
    approve.evaluate('(b)=>{b.click();b.click()}')
    expect(page.locator('#sheet[open]')).to_have_count(0)
    tap(page,'tab:Overzicht')
    after=export(page,folder/'na.gz')
    def check(world):
        p=[x for x in world['free'] if x['name']=='Milan Hoekstra' and x['id']=='pzugq1k-7']
        assert len(p)==1 and p[0]['contract']==0 and p[0]['prior20']['exit42']=='mutual'
        assert world['teams']['c0']['cash']==4944.758
        assert world['teams']['c0']['flows']['fees']==191.548
        assert len(world['teams']['c0']['roster'])==8
    check(after)
    assert page.reload().from_service_worker
    tap(page,'load:'+after['id'])
    check(export(page,folder/'hervat.gz'))
    tap(page,'tab:Transfers')
    tap(page,'dealview:free')
    page.fill('#markettext','Milan Hoekstra')
    tap(page,'findmarket')
    tap(page,'bid:free:pzugq1k-7')
    card=page.locator('#sheet')
    card.locator('.freeCard49 summary').tap()
    expect(card.locator('.freeCard49 p')).to_be_visible()
    expect(card).to_contain_text('Vrij sinds 5 jul')
    expect(card).to_contain_text('onderling overleg')
    assert 'einde van seizoen' not in card.inner_text().split('onderling overleg')[0].split('Vrij sinds')[-1]
    print('13-10 · weigering, eigen bedrag, annuleren, dubbel tikken en offline hervatten met één afrekening',flush=True)


if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(exist_ok=True,parents=True)
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        fixtures(opt.archive,Path(temp))
        chromium=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            with install(chromium,opt.archive,touch=True) as page:
                page.on('pageerror',lambda e:print(e,flush=True))
                try:trial(page,Path(temp),opt.shots)
                except Exception:
                    if opt.shots:page.screenshot(path=opt.shots/'ontbinding-fout.png')
                    print(page.locator('body').inner_text()[:1400])
                    raise
        finally:chromium.close()
