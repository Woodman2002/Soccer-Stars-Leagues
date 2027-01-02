"""Loop beide inschrijfdata en de beslisruimte langs in de offline Pages-ZIP."""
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
from beslisagenda import view
from cijfers49 import check


def prepare(archive,folder):
    with ZipFile(archive) as source:
        source.extract('world/game-worker.js',folder)
    run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {world_career:C,world_recruitment:R}=await engine();
const w=C.createWorld('c0',23901),t=w.teams.c0;
w.day=w.prepared=2;
for(const p of t.roster)p.contract=3;
const [a,b,c,d,e,f]=t.roster;
C.health21.injury(w,a,{kind:'Spierblessure',days:15},t);
b.contract=c.contract=1;
b.terms20={extend:true};
d.suspended20=30;
e.name=f.name;
e.mood17.request='Transfer';
e.mood17.departure42={club:t.id,status:'open',cause:'Doorbraak',from:w.year,day:w.day,request:'Transfer'};
f.mood17.departure42={club:t.id,status:'closed',cause:'Speeltijd',from:w.year,day:w.day};
assert.equal(R.registration43(w,t,1).available,7);
writeFileSync(process.argv[1]+'/data.json',JSON.stringify({format:'ssl-backup-1',w}));
""",str(folder)],check=True,env={**environ,'SSL_SITE':str(folder)})


def verify(p,folder):
    before=view(p,folder,'data')
    tap(p,'tab:Selectie')
    tap(p,'go15:Selectie:Planning')
    box=p.locator('.plView .entry43').first
    box.locator('summary').first.tap()
    group=box.locator('[data-entry-year="1"]')
    future=box.locator('[data-entry-year="2"]')
    expect(box.locator('summary').filter(has_text='Inschrijving · S2 · 22 jul')).to_be_visible()
    expect(group).to_be_visible(timeout=5000)
    expect(future).not_to_be_visible()
    box.locator('summary').filter(has_text='Inschrijving · S2 · 22 jul').tap()
    expect(future).to_be_visible()
    roster=before['teams']['c0']['roster']
    def row(table,index):
        pick=table.locator('[data-registration="'+roster[index]['id']+'"]')
        expect(pick).to_have_count(1)
        return pick
    for table in (group,future):
        for i in range(len(roster)):expect(row(table,i)).to_contain_text(roster[i]['name'])
        expect(row(table,4)).to_contain_text('vertrekwens')
        expect(row(table,5)).not_to_contain_text('vertrekwens')
        labels=[row(table,i).inner_text() for i in (4,5)]
        assert all('nr.' in s and 'jaar' in s for s in labels) and labels[0]!=labels[1],labels
    expect(row(group,0)).to_contain_text('herstel onzeker')
    expect(row(group,1)).to_contain_text('beschikbaar')
    expect(row(group,3)).to_contain_text('geschorst')
    expect(row(future,0)).to_contain_text('beschikbaar')
    expect(row(future,1)).to_contain_text('Verlengoptie nog open')
    expect(row(future,2)).to_contain_text('Contract loopt af')
    expect(row(future,3)).to_contain_text('beschikbaar')
    expect(box.locator('summary').filter(has_text='Inschrijving · S2')).to_contain_text('7 inzetbaar')
    check(p,'.entry43','inschrijfdata11')
    tap(p,'tab:Overzicht')
    after=export(p,folder/'na.gz')
    assert before['day']==after['day'] and before['teams']['c0']['cash']==after['teams']['c0']['cash']
    assert [(x['id'],x['contract']) for x in roster]==[(x['id'],x['contract']) for x in after['teams']['c0']['roster']]
    print('Twee inschrijfdata met negen spelers. Herstel, schorsing, optie, aflopend contract en naamgenoten gecontroleerd.')


if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    opt=args.parse_args()
    with TemporaryDirectory() as temp,sync_playwright() as pw:
        folder=Path(temp)
        prepare(opt.archive,folder)
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        with install(browser,opt.archive,touch=True) as page:
            verify(page,folder)
        browser.close()
