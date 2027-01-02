"""Kies als eigen trainer twee seizoenen op de pagina's Cijfers en Loopbaan.

De proef maakt een plaatselijk trainersarchief met vijf officiële uitslagen en
één oefenduel. Alleen de normale import brengt de gegevens in de offline ZIP.
"""
from argparse import ArgumentParser
from hashlib import sha256
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory

from playwright.sync_api import expect, sync_playwright
from archiefkeuzes346 import change
from coach_upgrade import ZIP, install
from facilities import load, tap
from jaarboek346 import menu, size


LEAGUE = 'league/Nederland/2'
CUP = 'cup/Nederland'
COMP = {'': 'Alle officiële duels', LEAGUE: 'Nederland · Divisie 3', CUP: 'Beker · Nederland'}
TEAM = {'': 'Alle ploegen', 'c23': 'Roda JC Kerkrade', 'c19': 'FC Volendam'}
YEAR = {'': 'Alle seizoenen', '1': 'S1', '2': 'S2'}


def fixture(path):
    run(['node', '--input-type=module', '-e', """
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_jobs:J,hall32:H}=await engine();
const w=C.createWorld('c23',23903),first=H.current(w);
const row=(day,type,f,a)=>[day,w.club,type,f,a,0,60,0,60,'c16',0,0,0,0];
const league='league/Nederland/2',cup='cup/Nederland';
first.form.me=[row(4,league,2,1),row(7,league,1,1),row(10,cup,0,3)];
w.day=14;
H.sync(w);
w.history=[{year:1,club:w.club,clubs:{},reports:[],scores:[],track32:first}];
delete w.track32;
w.year=2;
w.day=0;
J.changeEmployer(w,'c19',null,true);
w.private21.contract.club='c19';
H.sync(w);
const second=H.current(w);
second.form.me=[row(3,league,4,2),row(7,cup,2,0)];
second.friendly34={me:[row(1,'friendly',9,0)]};
w.day=9;
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
""", path], check=True)


def choose(root, key, value, labels):
    field = root.locator(f'[data-q32="{key}"]')
    expect(field).to_be_visible()
    change(field, value)
    expect(field).to_have_value(value)
    expect(field.locator('option:checked')).to_have_text(labels[value])


def figures(root):
    # De archiefregels zijn zelfstandig berekend, van nieuw naar oud.
    rows = [('2', 'c19', CUP, '2–0'), ('2', 'c19', LEAGUE, '4–2'),
            ('1', 'c23', CUP, '0–3'), ('1', 'c23', LEAGUE, '1–1'),
            ('1', 'c23', LEAGUE, '2–1')]
    def verify(year, comp, club=''):
        choose(root, 's', year, YEAR)
        choose(root, 'k', comp, COMP)
        choose(root, 'c', club, TEAM)
        for key, value in [('s', year), ('k', comp), ('c', club)]:
            expect(root.locator(f'[data-q32="{key}"]')).to_have_value(value)
        filtered = [r for r in rows if (not year or r[0]==year) and
                    (not comp or r[2]==comp) and (not club or r[1]==club)]
        results = root.locator('.results49 .item15')
        expect(results).to_have_count(len(filtered))
        for result, (_, cid, k, score) in zip(results.all(), filtered):
            expect(result.locator('strong')).to_have_text(score)
            expect(result).to_contain_text(TEAM[cid])
            expect(result).to_contain_text(COMP[k])
        if not filtered:
            expect(root).to_contain_text('Nog geen officiële duels voor deze selectie.')
        else:
            expect(root).to_contain_text('Uitslagen · '+str(len(filtered)))
            stats = dict(root.locator('.cells32').first.locator('div').evaluate_all(
                "els=>els.map(e=>[e.querySelector('small').textContent,e.querySelector('b').textContent])"))
            scores = [tuple(map(int, row[3].split('–'))) for row in filtered]
            wins = sum(f>a for f,a in scores)
            draws = sum(f==a for f,a in scores)
            assert stats['Officieel']==str(len(scores)), stats
            assert stats['W / G / V']==f'{wins} – {draws} – {len(scores)-wins-draws}', stats
            assert stats['Voor / tegen']==f'{sum(f for f,a in scores)} / {sum(a for f,a in scores)}', stats
            points = sum(3 if f>a else int(f==a) for row,(f,a) in zip(filtered,scores) if row[2]==LEAGUE)
            assert stats['Competitiepunten']==('–' if comp==CUP else str(points)), stats
        if not comp and year!='1' and club!='c23':
            expect(root.locator('.cells32').last).to_contain_text('9–0')
        else:
            expect(root).not_to_contain_text('9–0')
        print('Cijfers', YEAR[year], COMP[comp], TEAM[club], [r[3] for r in filtered], flush=True)

    for year in ['1', '2', '']:
        for comp in [LEAGUE, CUP, '']:
            verify(year, comp)
    verify('1', '', 'c19')
    verify('2', '', 'c19')
    verify('', '')


def timeline(page, root):
    expect(root.locator('[data-q32="k"]')).to_have_count(0)
    def verify(year, club='', revisit=False):
        choose(root, 's', year, YEAR)
        choose(root, 'c', club, TEAM)
        expect(root.locator('[data-q32="s"]')).to_have_value(year)
        expected = [record for record in [('2', 'c19', 2, '2 W · 0 G · 0 V · 6–2 goals'),
                    ('1', 'c23', 3, '1 W · 1 G · 1 V · 3–5 goals')]
                    if (not year or year==record[0]) and (not club or club==record[1])]
        deals = root.locator('.deal32')
        expect(deals).to_have_count(len(expected))
        expect(root.locator('.cells32').first.locator('b')).to_have_text(
            [str(sum(r[2] for r in expected)), '0', str(len(expected))])
        if not expected:
            expect(root).to_contain_text('Geen dienstverband binnen deze selectie.')
        for deal, (season, cid, n, totals) in zip(deals.all(), expected):
            employer = deal.locator(f'[data-act="clubview:{cid}"]')
            expect(employer).to_contain_text(TEAM[cid])
            expect(employer.locator('strong')).to_have_text(f'{n} duels')
            expect(deal).to_contain_text(totals)
            expect(deal).to_contain_text(YEAR[season]+' · Nederland · Divisie 3')
            expect(deal).not_to_contain_text('S'+str(3-int(season))+' ·')
            if revisit:
                employer.tap()
                expect(page.locator('#sheet[open] .dossier345')).to_have_attribute('data-club',cid)
                tap(page, 'close')
                expect(root).to_have_attribute('data-tab32', 'Loopbaan')
                expect(root.locator('[data-q32="s"]')).to_have_value(year)
                expect(root.locator('[data-q32="c"]')).to_have_value(club)
                expect(deals).to_have_count(len(expected))
                expect(deal).to_contain_text(totals)
        print('Loopbaan', YEAR[year], TEAM[club], [(TEAM[c],n) for _,c,n,_ in expected],
              '· clubbezoek en terug' if revisit else '',flush=True)
    verify('1',revisit=True)
    verify('2')
    verify('2','c23')
    verify('1','c23',revisit=True)
    verify('')


def trial(page, path):
    page.set_viewport_size(dict(width=390,height=844))
    page.emulate_media(reduced_motion='reduce')
    load(page,path,TEAM['c19'])
    menu(page,'Trainer','Cijfers')
    root=page.locator('.pages15 .coach346[data-coach32="me"]')
    expect(root).to_have_attribute('data-tab32','Cijfers')
    figures(root)
    size(page,'Eigen trainer · Cijfers')
    tap(page,'go15:Trainer:Loopbaan')
    expect(root).to_have_attribute('data-tab32','Loopbaan')
    timeline(page,root)
    size(page,'Eigen trainer · Loopbaan')
    expect(page.locator('.bar15')).to_contain_text(TEAM['c19'])


if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    archive=args.parse_args().archive
    sha=sha256(archive.read_bytes()).hexdigest()
    print('Pages-ZIP',sha,flush=True)
    with TemporaryDirectory() as tmp,sync_playwright() as pw:
        path=Path(tmp)/'eigen-trainer.json'
        fixture(path)
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            with install(browser,archive,touch=True) as page:
                trial(page,path)
        finally:
            browser.close()
    assert sha==sha256(archive.read_bytes()).hexdigest()
    print('Eigen trainer · beide tabbladen offline, breedte 412 en 320 gecontroleerd, ZIP ongewijzigd.')
