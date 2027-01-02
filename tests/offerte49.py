"""Openbare koopvraag, schatting, betaaldag en inschrijving in de offline ZIP."""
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
from voorcontract42 import market


def fixtures(archive,folder):
    with ZipFile(archive) as source:
        source.extract("world/game-worker.js",folder)
    run(["node","--input-type=module","-e",r"""
import {engine} from './tests/bundle.mjs';
import {oudeBeginstand} from './tests/beginstand.mjs';
import {writeFileSync} from 'node:fs';
const {world_recruitment:R,core_players:Q}=await engine();
const w=oudeBeginstand(23901);
const source=Object.values(w.teams).find(t=>t.roster.some(p=>p.name==='Tommaso Ferrari'));
const p=source.roster.find(p=>p.name==='Tommaso Ferrari');
const report=R.report9(w,w.teams.c0,p);
if(Q.overall(report)!==78||Q.overall(p)!==77||Q.value(report)!==6471)throw Error('Andere kandidaat');
w.saleListings??={};
w.saleListings[p.id]={owner:source.id,season:w.year,ask:2453};
writeFileSync(process.argv[1]+'/prijs.json',JSON.stringify({format:'ssl-backup-1',w}));
""",str(folder)],check=True,env={**environ,'SSL_SITE':str(folder)})


def trial(page,folder,shots):
    load(page,folder/'prijs.json')
    page.set_viewport_size(dict(width=390,height=844))
    page.set_default_timeout(30000)
    market(page)
    page.locator('#markettext').fill('Tommaso Ferrari')
    tap(page,'findmarket')
    card=page.locator('[data-act="bid:c141:p3s7s1e-5"]')
    expect(card).to_contain_text('Tommaso Ferrari')
    expect(card).to_contain_text('Vraagprijs')
    expect(card).to_contain_text('2.453.000')
    for fictive in ['Waarde','4.907.000','6.471.000','10.325,92','12.820,16','≈']:
        expect(card).not_to_contain_text(fictive)
    card.scroll_into_view_if_needed()
    page.locator('#sort31').select_option('price')
    expect(card).to_contain_text('Incl. tekengeld')
    layout(page,shots,'markt-prijs','.marketList .offer16')
    def limit(fee,wage):
        tap(page,'showfilters')
        page.locator('#marketfee').fill(str(fee))
        page.locator('#marketwage').fill(str(wage))
        tap(page,'applyfilters')
    limit(2452999,12800)
    expect(card).to_have_count(0)
    limit(2453000,12799)
    expect(card).to_have_count(0)
    limit(2453000,12800)
    expect(card).to_have_count(1)
    card.tap()
    expect(page.locator('.bidCard49')).to_contain_text('Vraagprijs')
    expect(page.locator('.bidCard49')).to_contain_text('2.453.000')
    page.locator('#skip17').tap()
    page.locator('.offerDraft49 summary').tap()
    draft=page.locator('#staffDraft49')
    expect(draft).to_be_visible()
    draft.tap()
    for field,v in [('amount','2.453.000'),('sign28','18.000'),('weekly17','12.800'),('deallength','3')]:
        expect(page.locator('#'+field)).to_have_value(v)
    expect(page.locator('#fixedTerms')).to_contain_text('2.471.000')
    expect(page.locator('#fixedTerms')).to_contain_text('665.600')
    expect(page.locator('.staffDraft49')).to_contain_text('4.467.800')
    print('12-01/05 · exact voorstel in formulier, bedrag en weekloon op één euro gecontroleerd',flush=True)
    tap(page,'close')
    tap(page,'clearfilters')
    tap(page,'dealview:free')
    page.locator('#markettext').fill('Jordan Legrand')
    tap(page,'findmarket')
    tap(page,'bid:free:p14sptp6-0')
    page.locator('#skip17').tap()
    page.locator('[data-bid-step=review]').tap()
    detail=page.locator('#contractPlan42 .dealOutlook')
    detail.locator('summary').tap()
    expect(detail).to_contain_text('Spelersloon op')
    expect(detail).to_contain_text('Inschrijving S1')
    old=detail.inner_text()
    if page.locator('#today14').is_visible():page.locator('#today14').check()
    page.locator('#focusPay').tap()
    page.locator('#weekly17').fill('81000')
    page.locator('[data-bid-step=review]').tap()
    if not detail.evaluate('(e)=>e.open'):detail.locator('summary').tap()
    expect(detail).to_be_visible()
    assert detail.inner_text()!=old
    expect(detail).to_contain_text('Inschrijving S1')
    detail.scroll_into_view_if_needed()
    layout(page,shots,'contract-prognose','#contractPlan42 .dealOutlook')
    print('13-01/13 ·',detail.inner_text(),flush=True)
    tap(page,'close')
    tap(page,'tab:Overzicht')
    after=export(page,folder/'controle.gz')
    assert not after['offers']
    assert page.reload().from_service_worker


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
                    if opt.shots:page.screenshot(path=opt.shots/'offerte-fout.png')
                    print(page.locator('body').inner_text()[:1400])
                    raise
        finally:chromium.close()
