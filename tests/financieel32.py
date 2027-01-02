"""Mediarechten in de eigenaarspost en openbare uitspraken in financieel nieuws."""
from argparse import ArgumentParser
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,ZIP
from facilities import tap
from owner_office import import_fixture
from media44 import choose
from nieuws import check

def fixtures(archive,folder):
    with ZipFile(archive) as source:
        source.extract("world/game-worker.js",folder)
    run(["node","--input-type=module","-e","""
import {media,recovery,F} from './tests/financieel32.mjs';
import {writeFileSync} from 'node:fs';
const sponsor=media();
sponsor.w.day=14;
F.saleDay9(sponsor.w);
for(const [kind,{w}] of Object.entries({media:media(),toezicht:recovery(),sponsor})){
 if(kind==='toezicht'){
  w.globe20.news=[];
  w.day=28;
  w.decisions11.push({...w.decisions11.at(-1),day:w.day});
 }
 writeFileSync(process.argv[1]+'/'+kind+'.json',JSON.stringify({format:'ssl-backup-1',w}));
}
""",str(folder)],env={**environ,"SSL_SITE":str(folder)},check=True)

def financial(p):
    tap(p,'tab:Menu')
    tap(p,'go15:Wereld:')
    p.locator('[data-news="topic"]').select_option('Financiën')
    return p.locator('#worldNews .newsList .newsItem')

def media(p,folder):
    import_fixture(p,folder,'media',320)
    p.set_default_timeout(30000)
    before=export(p,folder/'voor.gz')
    t=before['teams'][before['club']]
    offer=t['media44']
    assert offer['status']=='held'
    tap(p,'go15:Inbox:')
    tap(p,'topics21')
    tap(p,'mailbox:Financiën')
    row=p.locator('.letter14').filter(has_text='Bod op mediarechten')
    expect(row).to_have_count(1)
    expect(row).to_contain_text('Eigenaar · '+t['name'])
    expect(row).to_contain_text('Reageer')
    row.tap()
    tap(p,'go15:Geld:Overzicht:media44')
    expect(p.locator('#media44')).to_be_visible()
    choose(p,'yes',True,offer)
    expect(p.locator('#media44 h3')).to_contain_text('Afgesproken')
    tap(p,'tab:Overzicht')
    tap(p,'go15:Inbox:')
    expect(row).to_contain_text('Aanvaard')
    expect(row).not_to_contain_text('Beslis bij Geld')
    expect(row).not_to_contain_text('Reageer')
    public=financial(p).filter(has_text='mediarechten')
    expect(public).to_have_count(1)
    expect(public).to_contain_text('Bestuur')
    expect(public).to_contain_text(t['name'])
    expect(public).to_contain_text(offer['country'])
    print('Publicatie',public.inner_text())
    for width,height in [(320,568),(390,844),(844,390)]:
        p.set_viewport_size(dict(width=width,height=height))
        check(p,'#worldNews')
    p.locator('[data-news="date"]').select_option('1/2')
    expect(public).to_have_count(1)
    tap(p,'tab:Overzicht')
    after=export(p,folder/'na.gz')
    club=after['teams'][before['club']]
    assert club['media44']['status']=='signed'
    assert round((club['cash']-t['cash'])*1000)==round(offer['advance']*1000)
    assert p.reload().from_service_worker
    p.locator('.hero31 [data-act^="load:"]').first.tap()
    tap(p,'go15:Inbox:')
    expect(row).to_contain_text('Aanvaard')
    expect(row).not_to_contain_text('Reageer')
    expect(financial(p).filter(has_text='mediarechten')).to_have_count(1)
    print('Aanbod in de eigenaarspost. Eén betaling, geen actieve opdracht meer en één publieke kop na offline herstart.')

def sponsor(p,folder):
    import_fixture(p,folder,'sponsor',320)
    p.set_default_timeout(30000)
    tap(p,'go15:Inbox:')
    row=p.locator('.letter14').filter(has_text='nog geen hoofdsponsor')
    expect(row).to_have_count(1)
    expect(row).to_contain_text('Reageer')
    row.tap()
    tap(p,'office42:Geld:Overzicht:sponsors42')
    desk=p.locator('#sponsors42')
    expect(desk).to_be_visible()
    expect(desk).to_be_in_viewport()
    tap(p,'sponsor42:search')
    expect(desk.locator('[data-act^="sponsor42:sign:"]').first).to_be_visible()
    tap(p,'tab:Overzicht')
    tap(p,'go15:Inbox:')
    expect(row).to_contain_text('Reageer')
    print('De sponsorherinnering opent de voorstellen. Opvragen beslist nog niets.')

def register(p,folder):
    import_fixture(p,folder,'toezicht',320)
    p.set_default_timeout(30000)
    public=financial(p)
    expect(public).to_have_count(2)
    expect(public.first).to_be_visible()
    expect(public.last).to_be_hidden()
    p.get_by_text('Dezelfde kop op 1 eerdere datum').tap()
    expect(public.last).to_be_visible()
    p.locator('[data-news="date"]').select_option('1/21')
    expect(public).to_have_count(1)
    expect(public).to_contain_text('Toezicht beëindigd')
    expect(public).to_contain_text('Licentiecommissie')
    check(p,'#worldNews')
    public.tap()
    expect(p.locator('#sheet')).to_contain_text('PSV')
    expect(p.locator('#sheet')).to_contain_text('Toezicht beëindigd')
    print('Zonder korte krantenkop is de registeruitspraak eenmaal bereikbaar in het juiste clubrapport.')

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    opt=args.parse_args()
    with TemporaryDirectory() as temp,sync_playwright() as pw:
        folder=Path(temp)
        fixtures(opt.archive,folder)
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        with install(browser,opt.archive,touch=True) as page:
            media(page,folder)
        with install(browser,opt.archive,touch=True) as page:
            register(page,folder)
        with install(browser,opt.archive,touch=True) as page:
            sponsor(page,folder)
        browser.close()
