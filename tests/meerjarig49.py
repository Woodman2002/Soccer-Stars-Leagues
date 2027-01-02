"""33-10, X-26 en S-106. Gebruik de volledige export van een vrije trainer na de jaarwisseling."""
from argparse import ArgumentParser
from hashlib import sha256
import json
from os import environ
from pathlib import Path
from shutil import which
from subprocess import check_output
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from browser import ROOT,ZIP,DIST
from coach_upgrade import install,click
from historie49 import open_file

PROBE="""
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {engine} from './tests/bundle.mjs';
const {world_opposition:O,world_career:C,core_players:P}=await engine();
const bytes=readFileSync(process.argv[1]);
const {w}=JSON.parse(bytes[0]===31?gunzipSync(bytes):bytes),goal=JSON.parse(process.argv[2]);
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const h=w.history.find(h=>h.year===1),g=w.globe20;
assert(w.unemployed20&&h&&w.history.length===w.year-1);
const players=new Map([...Object.values(w.teams).flatMap(t=>t.roster),...w.free,
 ...Object.values(g.nations).flatMap(n=>n.depth21||[])].map(p=>[p.id,p]));
const active=id=>Object.values(w.teams).some(t=>t.roster.some(p=>p.id===id));
const paid=goal?g.transfers.find(d=>d[0]===1&&d[2]===goal.paid):g.transfers.find(d=>d[0]===1&&d[6]>0&&active(d[2]));
const youth=goal?players.get(goal.youth):[...players.values()].find(p=>p.school29?.[1]===1&&p.school29[3]===1&&
 p.school29[4]&&p.school29[0]!==p.school29[4]&&active(p.id));
assert(paid&&youth&&players.has(paid[2]));
const index=goal?.index??h.scores.findIndex(r=>r[0]!==w.club&&r[1]!==w.club&&r[5]==='league'&&r[12]&&
 w.teams[r[0]]&&w.teams[r[1]]&&O.report(w,r[0]).summary?.games>0);
const r=h.scores[index],report=O.report(w,r[0]);
const identifiers=goal||{paid:paid[2],youth:youth.id,index,retired:g.retired.length,deals:g.transfers.length};
const core={year:w.year,season:h.year,home:r[0],teams:r.slice(0,2).map(id=>w.teams[id].name),
 score:r.slice(2,4),date:C.dateLabel(h,r[4]),shots:r[12][1].map(s=>String(s[2])),
 oldPlayer:g.retired[0].slice(0,2),oldPlayers:hash(g.retired.slice(0,identifiers.retired)),
 oldDeals:hash(g.transfers.slice(-identifiers.deals)),paid,academy:[youth.id,youth.name,youth.school29],
 seasons:w.history.map(h=>[h.year,hash([h.scores,h.reports,h.shootouts,h.champions,h.winners])])};
const result={identifiers,core,day:w.day,current:w.fixtures.filter(f=>f.sc).length,
 values:[P.value(players.get(paid[2])),P.value(youth)],report:report.rows};
if(!goal||w.day===0)result.all=hash({...w,id:null});
console.log(JSON.stringify(result));
"""


def probe(root,path,identifiers=None):
    raw=check_output(['node','--input-type=module','-e',PROBE,path,json.dumps(identifiers)],
                     cwd=ROOT,env={**environ,'SSL_SITE':str(root)})
    return json.loads(raw)


def capture(p,path):
    click(p,'rulesworld')
    with p.expect_download(timeout=120000) as download:click(p,'exportworld')
    download.value.save_as(path)
    click(p,'close')


def old_game(p,before):
    h=before['core']
    click(p,'tab:Menu')
    click(p,'go15:Historie:')
    p.select_option('#archiveyear',str(h['season']))
    p.select_option('#archiveclub',h['home'])
    key='archscore:1:'+str(before['identifiers']['index'])
    card=p.locator('[data-act="'+key+'"]').locator('..')
    expect(card.locator('small').first).to_contain_text(h['date'])
    click(p,key)
    expect(p.locator('#sheet .fixture-pair b')).to_have_text(h['teams'])
    expect(p.locator('#sheet .fixture-pair strong')).to_have_text(' – '.join(map(str,h['score'])))
    expect(p.locator('#sheet .a21-film')).to_have_count(0)
    expect(p.locator('#sheet .ssl-x strong')).to_have_count(2)
    assert p.locator('#sheet .muted').first.inner_text().endswith(h['date'])
    p.locator('#sheet [data-stats49]>summary').click()
    expect(p.locator('#sheet [data-stats49]>.match-stats')).to_have_count(1)
    assert p.locator('#sheet .match-stats tr').first.locator('td').all_text_contents()==h['shots']
    click(p,'close')
    click(p,'tab:Overzicht')


def run(browser,root,options):
    source=options.bron
    digest=sha256(source.read_bytes()).hexdigest()
    with ZipFile(ZIP) as z:z.extract('world/game-worker.js',root)
    before=probe(root,source)
    keys=before['identifiers']
    h=before['core']
    assert len(h['seasons'])>=options.minimum and before['day']==0 and before['report']
    print(source.name,digest,'Afgesloten jaren',len(h['seasons']),'sleutels',keys,flush=True)
    with install(browser,ZIP,touch=True) as p:
        p.set_default_timeout(120000)
        open_file(p,source)
        old_game(p,before)
        capture(p,root/'import.gz')
        check=probe(root,root/'import.gz',keys)
        assert before==check
        print('Volledige stand gelijk',h['date'],h['teams'],h['score'],h['oldPlayer'],h['paid'],h['academy'],flush=True)
        for _ in range(3):
            p.locator('[data-act=freeDay20]').first.click()
            expect(p.locator('body')).not_to_have_attribute('aria-busy','true',timeout=300000)
            print(p.locator('.bar15').inner_text(),flush=True)
        assert p.reload().from_service_worker
        p.locator('.hero31 [data-act^="load:"]').first.click()
        old_game(p,before)
        capture(p,root/'vervolg.gz')
        later=probe(root,root/'vervolg.gz',keys)
        assert later['day']>18 and later['current']>0
        assert later['core']==h
        assert later['report'] and all(row in before['report'] for row in later['report'] if row['year']<h['year'])
        assert sha256(source.read_bytes()).hexdigest()==digest
        print('Alle speelgegevens gelijk na opnieuw openen. Nieuwe duels',later['current'],
              'marktwaarden',before['values'],later['values'],'voorbereiding',
              [(r['year'],r['day']) for r in later['report']],flush=True)


if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('bron',type=Path)
    args.add_argument('--minimum',type=int,default=4,help='Minimaal aantal afgesloten jaren. Gebruik 2 alleen bij een tussencontrole.')
    options=args.parse_args()
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:run(browser,Path(temp),options)
        finally:browser.close()
