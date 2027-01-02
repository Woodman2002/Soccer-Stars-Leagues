"""Vergelijk twee sprongen op dezelfde verse carrière met alleen de verjaardagsstop aan of uit."""
from argparse import ArgumentParser
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright

from coach_upgrade import ZIP, export, install
from doorklikken346 import choose, now, tap
from facilities import load


def fresh(archive, folder):
    with ZipFile(archive) as source:
        source.extract('world/game-worker.js', folder)
    # De geboortedatum, speelkalender, berichten en startdag komen rechtstreeks uit createWorld.
    run(['node', '--input-type=module', '-e', """
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const {world_career:C}=await engine();
const w=C.createWorld('c1',249037);
const player=w.teams[w.club].roster.find(p=>p.name==='Oumar Fofana');
assert.equal(player.birth.key,707);
assert.equal(player.age,34);
assert(!w.fixtures.some(f=>f.day<4&&[f.h,f.a].includes(w.club)));
writeFileSync(process.argv[1],gzipSync(JSON.stringify({format:'ssl-backup-1',w})));
""", str(folder/'start.gz')], check=True, env={**environ, 'SSL_SITE': str(folder)})


def check_birthday(world):
    player = next(p for p in world['teams'][world['club']]['roster'] if p['name']=='Oumar Fofana')
    assert player['age'] == 35
    news = [n for n in world['news'] if 'Oumar Fofana is vandaag 35 geworden.' in n['msg']]
    assert len(news)==1 and news[0]['day']==2 and news[0]['minute346']==540, news


def trace(p, folder, shots, pause):
    p.emulate_media(reduced_motion='reduce')
    p.set_viewport_size(dict(width=390, height=844))
    load(p, folder/'start.gz', 'Feyenoord')
    p.set_default_timeout(120000)
    now(p, 5, '09')
    box = choose(p, 3, 'birthdays' if pause else None)
    expect(box.locator('input:checked')).to_have_count(int(pause))
    tap(p, 'arrive:3')
    print('Verjaardagen', 'aan' if pause else 'uit', p.locator('#toast').inner_text(), flush=True)
    if pause:
        now(p, 7, '09')
        expect(p.locator('#toast')).to_contain_text('Oumar Fofana is vandaag 35 geworden.')
        if shots:
            p.screenshot(path=shots/'verjaardagsstop.png', animations='disabled')
        stopped = export(p, folder/'stop.gz')
        check_birthday(stopped)
        assert len([n for n in stopped['news'] if n['day']==2]) == 1
        tap(p, 'tab:Kalender')
        tap(p, 'go15:Kalender:Verjaardagen')
        birthday = p.locator('.birthdayToday346').filter(has_text='Oumar Fofana')
        for text in ('35 jaar', '7 jul 2026', 'Vandaag'):
            expect(birthday).to_contain_text(text)
        if shots:
            p.locator('#toast').wait_for(state='hidden')
            p.screenshot(path=shots/'verjaardag.png', animations='disabled')
        tap(p, 'tab:Overzicht')
        choose(p, 3)
        tap(p, 'arrive:3')
    now(p, 8, '09')
    tap(p, 'tab:Overzicht')
    world = export(p, folder/('aan.gz' if pause else 'uit.gz'))
    check_birthday(world)
    pid = next(p['id'] for p in world['teams']['c1']['roster'] if p['name']=='Oumar Fofana')
    tap(p, 'go15:Inbox:')
    letter = p.locator('.letters14 .letter14').filter(has_text='Oumar Fofana is vandaag')
    expect(letter).to_have_count(1)
    letter.tap()
    expect(p.locator('#sheet')).to_contain_text('Verjaardag')
    tap(p, 'story20:'+pid)
    expect(p.locator('#sheet')).to_contain_text('Oumar Fofana')
    expect(p.locator('#sheet')).to_contain_text('35 jaar')
    return world


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--archive', type=Path, default=ZIP)
    parser.add_argument('--shots', type=Path)
    opt = parser.parse_args()
    if opt.shots:
        opt.shots.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory() as tmp, sync_playwright() as pw:
        path = Path(tmp)
        fresh(opt.archive, path)
        browser = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        results = []
        try:
            for stop in (True, False):
                with install(browser, opt.archive, touch=True) as page:
                    results.append(trace(page, path, opt.shots, stop))
        finally:
            browser.close()
        a, b = results
        for key in ('day', 'prepared', 'minute346', 'seed', 'news', 'fixtures', 'offers', 'incoming', 'inbox28'):
            assert a.get(key) == b.get(key), key
        for club in a['teams']:
            assert a['teams'][club]['cash'] == b['teams'][club]['cash'], club
        print('Beide routes eindigen op 8 juli met dezelfde berichten, duels, biedingen en clubkassen.')
