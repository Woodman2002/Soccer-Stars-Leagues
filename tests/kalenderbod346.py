"""Controleer wat de kalender bij een werkelijk antwoord op een buitenlands bod laat zien."""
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


def pending(archive, folder):
    with ZipFile(archive) as source:
        source.extract('world/game-worker.js', folder)
    run(['node', '--input-type=module', '-e', """
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const {world_career:C,world_abroad:B}=await engine();
const w=C.createWorld('c0',23901),t=w.teams.c0,s=B.employer42(w,'extBRA'),p=s.roster[0];
t.cash=500000;
const q=B.contract42(w,t,s,p,3);
const bid=B.submit42(w,t,s,p,{fee:B.quote42(w,s,p,t).ask,role:q.role,years:q.years,weekly:q.weekly,sign:q.fee});
assert.equal(bid.reason,'');
assert.equal(bid.due,2);
assert.equal(p.name,'Rafael Nascimento');
w.day=w.prepared=bid.due-1;
writeFileSync(process.argv[1],gzipSync(JSON.stringify({format:'ssl-backup-1',w})));
""", str(folder/'start.gz')], check=True, env={**environ, 'SSL_SITE': str(folder)})


def trace(p, folder, pause):
    p.emulate_media(reduced_motion='reduce')
    p.set_viewport_size(dict(width=384, height=832))
    load(p, folder/'start.gz', 'PSV')
    p.set_default_timeout(120000)
    now(p, 6, '09')
    choose(p, 3, 'transfers' if pause else None)
    tap(p, 'arrive:3')
    if pause:
        now(p, 7, '09')
        expect(p.locator('#toast')).to_contain_text('Rafael Nascimento')
        expect(p.locator('#toast')).to_contain_text('→ PSV')
        print('Pauze', p.locator('#toast').inner_text(), flush=True)
        choose(p, 3)
        tap(p, 'arrive:3')
    now(p, 8, '09')
    tap(p, 'tab:Overzicht')
    w = export(p, folder/('aan.gz' if pause else 'uit.gz'))
    buyer = w['teams']['c0']
    signed, = [a for a in buyer['roster'] if a['name']=='Rafael Nascimento']
    payment, = [a for a in w['foreignFlows42'] if a['id']==signed['id']]
    news, = [n for n in w['news'] if 'Rafael Nascimento' in n['msg'] and '→ PSV' in n['msg']]
    assert (w['day'], news['day'], news['minute346'])==(3, 2, 540)
    return buyer['cash'], payment, news


if __name__ == '__main__':
    parser = ArgumentParser()
    parser.add_argument('--archive', type=Path, default=ZIP)
    archive = parser.parse_args().archive.resolve()
    with TemporaryDirectory() as temp, sync_playwright() as pw:
        directory = Path(temp)
        pending(archive, directory)
        browser = pw.chromium.launch(executable_path=which('chromium'))
        try:
            with install(browser, archive, touch=True) as page:
                stopped = trace(page, directory, True)
            with install(browser, archive, touch=True) as page:
                through = trace(page, directory, False)
            assert stopped==through
            print('8 juli bereikt met gelijke kas, één aankoop en één bericht met en zonder pauze.')
        finally:
            browser.close()
