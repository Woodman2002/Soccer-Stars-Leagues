"""Controleer leeftijden en profielkoppelingen in twee seizoenen van de offline ZIP."""
from argparse import ArgumentParser
from datetime import date
from gzip import decompress
from json import loads
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright
from coach_upgrade import ZIP, install, export
from doorklikken346 import tap
from facilities import load
from terugroute49 import android

SHORT = 'jan feb mrt apr mei jun jul aug sep okt nov dec'.split()
MONTHS = 'januari februari maart april mei juni juli augustus september oktober november december'.split()


def opening(archive, folder):
    with ZipFile(archive) as source:
        source.extract('world/game-worker.js', folder)
    # Grensproef: vijf verjaardagen rond de opening, afsluiting en jaarwisseling.
    # De seizoensovergang gebruikt de beginvolgorde zonder gespeelde duels,
    # net als identiteit49. Geen simulatie van het sportieve seizoen.
    run(['node', '--input-type=module', '-e', """
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const {world_career:C,world_birthdays:B,world_competitions:K}=await engine();
const folder=process.argv[1];
const save=(name,w)=>writeFileSync(folder+'/'+name+'.gz',gzipSync(JSON.stringify({format:'ssl-backup-1',w})));
const w=C.createWorld('c0',23901),t=w.teams.c0;
const selected=t.roster.filter(p=>p.contract>1&&!p.loan).sort((a,b)=>a.age-b.age).slice(0,5);
for(const [i,key] of [705,704,101,1224,706].entries()){
 const p=selected[i];p.birth={key,year:2026-p.age-Number(key>705)};
}
B.birthdays(w,true);
save('before',w);
delete w.invitation;
w.finished=true;w.day=w.prepared=172;
w.fixtures=w.fixtures.filter(f=>f.sc);
for(const country of Object.keys(K.initialCo)){
 w.pyramid[country]=[0,1,2,3,4].map(d=>K.division(w,country,d));
 w.winners[country]=w.pyramid[country][0][0];
}
B.birthdays(w,true);
assert(C.newSeason(w));
save('after',w);
// Een verjaardag op de eerste dag valt niet in de voorafgaande seizoenspauze.
const person=key=>w.teams.c0.roster.find(p=>p.birth.key===key);
const report=p=>w.news.filter(n=>n.year===w.year&&n.day===0&&n.msg.startsWith(p.name+' ')).map(n=>n.msg);
for(const key of [101,704]){
 const p=person(key);
 assert.deepEqual(report(p),[p.name+' werd '+p.age+' in de seizoenspauze.']);
}
const first=person(705),next=person(706);
assert.deepEqual(report(first),[first.name+' is vandaag '+first.age+' geworden.']);
assert.deepEqual(report(next),[]);
assert.deepEqual(B.birthdays(w),[]);
w.day++;
const before=next.age;
assert(B.birthdays(w).includes(next.name+' is vandaag '+(before+1)+' geworden.'));
assert.equal(next.age,before+1);
assert.deepEqual(B.birthdays(w),[]);
""", str(folder)], check=True, env={**environ, 'SSL_SITE': str(folder)})


def trainer(p, w, club):
    boss = w['teams'][club]['boss20']
    # Het spel bewaart van deze trainers uitsluitend een leeftijd.
    assert not boss.get('birth')
    if club == w['club']:
        p.locator('.bar15 .crest').tap()
    else:
        tap(p, 'agenda:games')
        details = p.locator('.schedule28 .later28')
        if details.count():
            details.locator('summary').first.tap()
        tap(p, 'clubview:'+club, p.locator('.schedule28'))
    sheet = p.locator('#sheet[open]')
    dossier = sheet.locator('.dossier345')
    expect(dossier).to_have_attribute('data-club', club)
    expected = boss['name']
    button = dossier.locator('.coach345')
    expect(button).to_contain_text(expected)
    button.tap()
    profile = sheet.locator('.coach346')
    expect(profile).to_have_attribute('data-coach32', boss['id'])
    expect(profile.locator('.coachName346 h3')).to_have_text(expected)
    expect(profile.locator('.origin34')).to_contain_text(f"{boss['age']} jaar")
    android(p)
    expect(dossier).to_have_attribute('data-club', club)
    tap(p, 'close')
    print(w['year'], club, expected, boss['age'], 'jaar. Geen geboortedatum in de bron.', flush=True)
    return boss


def player(p, person, button):
    button.tap()
    sheet = p.locator('#sheet[open]')
    expect(sheet.locator('.passport344>b')).to_have_text(person['name'])
    expect(sheet.locator('.passport344')).to_contain_text(f"{person['age']} jaar")
    sheet.locator('.morePlayer49').tap()
    sheet.locator('[data-player12="Beheer"]').tap()
    dob = person['birth']
    month, day = divmod(dob['key'], 100)
    expect(sheet.locator('#pd12-Beheer')).to_contain_text(f"{day} {MONTHS[month-1]} {dob['year']}")
    tap(p, 'close')
    expect(sheet).not_to_be_visible()


def check(p, file, shots, width):
    w = loads(decompress(file.read_bytes()))['w']
    season = w['year']
    current = date(2025+season, 7, 5)
    squad = w['teams'][w['club']]['roster']
    p.set_viewport_size(dict(width=width, height=800))
    p.emulate_media(reduced_motion='reduce')
    load(p, file)
    p.set_default_timeout(20000)
    own = trainer(p, w, 'c0')
    tap(p, 'tab:Kalender')
    other = trainer(p, w, 'c1')
    tap(p, 'go15:Kalender:Verjaardagen')
    grid = p.locator('.birthdayList346')
    expect(grid.locator('.birth346')).to_have_count(len(squad))
    expect(grid).not_to_contain_text(other['name'])
    expect(grid).not_to_contain_text(own['name'])
    if shots:
        p.locator('#toast').wait_for(state='hidden')
        p.screenshot(path=shots/f'verjaardagen-s{season}.png')
    days = []
    for i, person in enumerate(squad):
        birth = person['birth']
        month, day = divmod(birth['key'], 100)
        event = date(current.year + int((month, day) < (7, 5)), month, day)
        offset = (event-current).days
        age = event.year-birth['year']
        assert person['age'] == age-int(offset>0)
        row = grid.locator('.birth346').filter(has=p.locator(f'[data-act="player:{i}"]'))
        name = row.locator('.birthPlayer346')
        link = row.locator('.birthDate346')
        expect(name.locator('b')).to_have_text(person['name'])
        expect(name.locator('small')).to_have_text(('Wordt ' if offset else '')+str(age)+' jaar')
        expect(link).to_have_attribute('data-act', 'birthday15:'+str(offset))
        expect(link).to_contain_text(f'{day} {SHORT[month-1]} {event.year}')
        days.append(offset)
        if birth['key'] not in (705, 706, 1224, 101, 704):
            continue
        player(p, person, name)
        expect(row).to_be_visible()
        if offset>172:
            expect(link).to_contain_text('In de seizoenspauze')
            link.tap()
            expect(p.locator('#toast')).to_contain_text('Valt in de seizoenspauze')
            expect(grid).to_be_visible()
        else:
            if not offset:
                expect(link).to_contain_text('Vandaag')
            link.tap()
            expect(p.locator('.month-grid [aria-pressed=true]')).to_have_attribute('data-act','day:'+str(offset))
            entry = p.locator('#agenda346 .entry28').filter(has_text=person['name'])
            expect(entry).to_contain_text(str(age)+' jaar')
            player(p, person, entry.locator(f'[data-act="player:{i}"]'))
            tap(p, 'back15')
            expect(row).to_be_visible()
        print('S',season,person['name'],person['age'],'jaar, verjaardag',event,'→',age,flush=True)
    ordered = grid.locator('.birthDate346').evaluate_all("a=>a.map(e=>Number(e.dataset.act.split(':')[1]))")
    assert ordered == sorted(days)
    tap(p, 'tab:Overzicht')
    after = export(p, file.with_suffix('.export.gz'))
    assert (after['year'],after['day']) == (season,0)
    assert [(a['id'],a['age'],a['birth']) for a in after['teams']['c0']['roster']] == [(a['id'],a['age'],a['birth']) for a in squad]
    return {e['id']:e['age'] for e in [own,other,*squad]}


if __name__ == '__main__':
    args = ArgumentParser(description=__doc__)
    args.add_argument('--archive', type=Path, default=ZIP)
    args.add_argument('--shots', type=Path)
    opt = args.parse_args()
    if opt.shots:
        opt.shots.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory() as tmp, sync_playwright() as pw:
        path = Path(tmp)
        opening(opt.archive, path)
        browser = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        results = []
        try:
            for width,name in [(320,'before'),(412,'after')]:
                with install(browser, opt.archive, touch=True) as page:
                    results.append(check(page, path/(name+'.gz'), opt.shots, width))
        finally:
            browser.close()
        before, after = results
        same = before.keys() & after.keys()
        assert 'me' in same and 'M23901c1' in same and len(same)>=7 and all(after[k]==before[k]+1 for k in same)
        print(len(same), 'terugkerende personen precies een jaar ouder. Trainerprofielen tonen alleen leeftijd.')
