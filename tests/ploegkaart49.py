"""Selectie, persoonlijke aanbieding, sortering en verlengen in de offline export."""
from argparse import ArgumentParser
import json
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP,DIST
from facilities import tap,load
from beslisagenda import layout


def save(archive,folder):
    with ZipFile(archive) as source:
        source.extract("world/game-worker.js",folder)
    run(["node","--input-type=module","-e",r"""
import {engine} from './tests/bundle.mjs';
import {oudeBeginstand} from './tests/beginstand.mjs';
import {writeFileSync} from 'node:fs';
const {world_listings:L}=await engine();
const w=oudeBeginstand(23901),t=w.teams.c0;
const [first,second,third]=t.roster;
first.name='Álvaro van der Sterrenbergen-Dumont de Figueirêdo';
first.injuredUntil=w.day+8;
second.fit=62.12345;
third.suspended20=w.day+5;
if(!L.putOnMarket(w,t.roster.at(-1).id,10,'c1'))throw Error('Geen gerichte aanbieding');
writeFileSync(process.argv[1]+'/selectie.json',JSON.stringify({format:'ssl-backup-1',w}));
""",str(folder)],env={**environ,"SSL_SITE":str(folder)},check=True)
    return folder/'selectie.json'


def verify(p,backup,shots):
    get=p.locator
    p.emulate_media(reduced_motion='reduce')
    p.set_viewport_size(dict(width=390,height=844))
    data=json.loads(backup.read_text())['w']
    players=data['teams']['c0']['roster']
    load(p,backup)
    expect(get('#toast')).to_be_hidden()
    tap(p,'tab:Selectie')
    body=get('.sqRoom')
    expect(body).to_contain_text('Geschorst t/m 9 jul')
    expect(body).to_contain_text('Blessure')
    expect(get('.line345 [data-value345=fit]').nth(1)).to_contain_text('62%')
    expect(get('.sqShirt svg').first).to_have_css('fill','rgb(227, 52, 69)')
    expect(get('.line345')).to_have_count(len(players))
    layout(p,shots,'selectie','.sqRoom')
    get('.sqChoose49 summary').tap()
    expect(get('[data-act="lineups"]')).to_be_visible()
    expect(get('[data-act="tactics"]')).to_be_visible()
    tap(p,'suggest14')
    expect(get('#sheet #plan14')).to_be_visible()
    tap(p,'close')
    if not get('[data-act="lineups"]:visible').count():
        get('.sqChoose49 summary').tap()
    tap(p,'lineups')
    expect(get('#sheet')).to_contain_text('Wedstrijdselecties')
    tap(p,'close')
    get('[data-toggle345]').tap()
    get('[data-find345]').fill('alvaro')
    expect(get('.line345')).to_have_count(1)
    expect(get('.line345')).to_contain_text(players[0]['name'])
    get('[data-find345]').fill('geen-resultaat-voor-deze-vraag')
    expect(body).to_contain_text('Geen spelers gevonden')
    get('.filters345 [data-reset345]').tap()
    get('[data-sort345=fit]').tap()
    expect(get('.line345').first).to_have_attribute('data-act','player:1')
    get('[data-sort345=fit]').tap()
    expect(get('.line345').last).to_have_attribute('data-act','player:1')
    tap(p,'player:1')
    expect(get('#sheet')).to_contain_text(players[1]['name'])
    tap(p,'close')
    for section in ['Waarde','Contracten']:
        tap(p,'go15:Selectie:'+section)
        expect(body).to_contain_text('Alleen bij Feyenoord voor € 10.000')
    last=get('.sqCard').filter(has_text=players[-1]['name'])
    expect(last).to_contain_text('Alleen bij Feyenoord')
    due=get('.sqCard').filter(has_text=players[1]['name'])
    expect(due).to_contain_text('Loopt af')
    expect(get('.sqLead')).to_contain_text('Nu per week')
    expect(get('.sqLead')).to_contain_text('Dit seizoen')
    layout(p,shots,'contracten','.sqRoom')
    tap(p,'player:1:Beheer')
    expect(get('#sheet')).to_contain_text(players[1]['name'])
    tap(p,'close')
    tap(p,'renew:1')
    expect(get('#sheet')).to_contain_text(players[1]['name'])
    expect(get('#sheet [data-term]').first).to_be_visible()
    print('Kleur, blessure, schorsing, opstellingen, sorteren, kaart, persoonlijk aanbod en verlenging in orde.')


if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('--zip',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(parents=True,exist_ok=True)
    expect.set_options(timeout=60000)
    with TemporaryDirectory(dir=DIST) as folder,sync_playwright() as pw:
        backup=save(opt.zip,Path(folder))
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            with install(browser,opt.zip,touch=True) as page:
                verify(page,backup,opt.shots)
        finally:browser.close()

