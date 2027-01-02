"""S-106 en X-26 in geïnstalleerde ZIP. Geef een echte back-up van begin seizoen 2."""
from argparse import ArgumentParser
import gzip
import json
from os import environ
from zipfile import ZipFile
from pathlib import Path
from shutil import which
import subprocess
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from browser import ROOT, DIST, ZIP
from coach_upgrade import install,click,export

PROBE="""
import {readFileSync} from 'node:fs';
import {engine} from './tests/bundle.mjs';
import {gunzipSync} from 'node:zlib';
const {world_opposition:O,core_players:P}=await engine();
const bytes=readFileSync(process.argv[1]);
const {w}=JSON.parse(bytes[0]===31?gunzipSync(bytes):bytes);
const p=Object.values(w.teams).flatMap(t=>t.roster).find(p=>p.id===process.argv[2]);
const report=O.report(w,process.argv[3]);
console.log(JSON.stringify({value:P.value(p),report}));
"""

def probe(path,player,club,site):
    return json.loads(subprocess.check_output(['node','--input-type=module','-e',PROBE,path,player,club],
                      cwd=ROOT,env={**environ,'SSL_SITE':str(site)}))

def expected_peers(w):
    # Independent reference for old dressing rooms. Derive the permitted
    # differences from the original roster only, never from the export.
    # This fixture has no stale mediation requests or self references.
    teams={}
    changes={'mate':0,'rival':0,'mentor':0,'feel':0}
    for key,t in w['teams'].items():
        ids={p['id'] for p in t['roster']}
        roster=[]
        for p in t['roster']:
            rel=p.get('rel21',{})
            gone=[k for k in ('mate','mentor','rival') if rel.get(k) and rel[k] not in ids]
            if not gone:
                roster.append(p)
                continue
            assert rel['club']==key==t['id']
            revised=dict(rel)
            for k in gone:
                changes[k]+=1
                del revised[k]
            if 'mate' in gone:
                # The game's stable personality draw for ASCII IDs, then
                # club ties, years of experience and JS rounding to 0..100.
                draw=2166136261
                for unit in (p['id']+'/17/binding').encode('ascii'):
                    draw=((draw^unit)*16777619)&0xffffffff
                years=len(p['life20']['years'])
                loyal=max(0,min(1,draw/2**32+rel['link']*.006+min(.2,years*.01)))
                revised['feel']=int(.5+max(0,min(100,rel['feel']-4*loyal)))
                changes['feel']+=int(revised['feel']!=rel['feel'])
            roster.append({**p,'rel21':revised})
        teams[key]={**t,'roster':roster}
    print('Oude kleedkamers',changes,flush=True)
    return {**w,'teams':teams}

def check_export(w,opened):
    assert opened['id']!=w['id'] and opened['id'].startswith('ssl-') and opened['id'].endswith('-import')
    assert {**opened,'id':w['id']}==w

def open_file(page,path):
    with page.expect_file_chooser() as picker:
        click(page,'import')
    picker.value.set_files(path)
    page.locator('.hero31 [data-act^="load:"]').first.click(timeout=90000)
    expect(page.locator('.bar15')).to_be_visible(timeout=90000)

def check_game(page,w,score_only=False):
    h=w['history'][0]
    row=h['scores'][0]
    assert row[0]!=w['club'] and row[1]!=w['club']
    click(page,'tab:Menu')
    click(page,'go15:Historie:')
    page.select_option('#archiveclub',row[0])
    key=f'archscore:{h["year"]}:0'
    card=page.locator(f'[data-act="{key}"]').locator('..')
    date=card.locator('small').inner_text().split(' · ')[0]
    click(page,key)
    expect(page.locator('#sheet .fixture-pair strong')).to_have_text(f'{row[2]} – {row[3]}')
    expect(page.locator('#sheet .fixture-pair b')).to_have_text([w['teams'][i]['name'] for i in row[:2]])
    expect(page.locator('#sheet .a21-film')).to_have_count(0)
    actual=page.locator('#sheet .muted').first.inner_text()
    assert actual.endswith(date),(actual,date)
    if score_only:
        expect(page.locator('#sheet .match-stats,#sheet .ssl-x')).to_have_count(0)
        expect(page.locator('#sheet')).to_contain_text('Alleen de uitslag is beschikbaar')
    else:
        page.locator('#sheet [data-stats49]>summary').click()
        expect(page.locator('#sheet [data-stats49]>.match-stats')).to_have_count(1)
        turns=page.locator('#sheet .match-stats tr').first.locator('td').all_text_contents()
        assert turns==[str(side[2]) for side in row[12][1]],turns
        expect(page.locator('#sheet .ssl-x strong')).to_have_count(2)
    click(page,'close')
    if score_only:
        f=h['reports'][0]
        page.select_option('#archiveclub',f['h'])
        key=f'oldreport:{h["year"]}:0'
        card=page.locator(f'[data-act="{key}"]').locator('..')
        day=card.locator('small').inner_text().split(' · ')[0]
        click(page,key)
        actual=page.locator('#sheet .muted').first.inner_text()
        assert actual.endswith(day),(actual,day)
        click(page,'close')
    click(page,'tab:Overzicht')
    print(date,row[:4],'alleen uitslag' if score_only else 'teamtotalen en xG',flush=True)

def check(browser,options,root):
    source=options.bron.read_bytes()
    data=json.loads(gzip.decompress(source) if source[:2]==b'\x1f\x8b' else source)
    w=data['w']
    assert w['year']==2 and w['day']==0 and w['unemployed20']
    # Controlekopie voor een oud augustusjaar met slechts een kale uitslag.
    test=json.loads(json.dumps(data))
    legacy=test['w']['history'][0]
    legacy['aug16']=True
    legacy['scores'][0]=legacy['scores'][0][:8]
    with TemporaryDirectory(dir=root) as folder:
        plain=Path(folder)/'augustus.json'
        plain.write_text(json.dumps(test,ensure_ascii=False))
        with install(browser,options.zip,touch=True) as page:
            open_file(page,plain)
            check_game(page,test['w'],True)
    del test,legacy
    if options.alleen_datum:return
    g=w['globe20']
    ids={p['id'] for t in w['teams'].values() for p in t['roster']}
    deal=next(d for d in g['transfers'] if d[2] in ids and d[6]>0)
    club=w['history'][0]['scores'][0][0]
    with ZipFile(options.zip) as archive:
        archive.extract('world/game-worker.js',root)
    before=probe(options.bron,deal[2],club,root)
    assert before['report']['summary']['games']>0
    with install(browser,options.zip,touch=True) as page:
        open_file(page,options.bron)
        check_game(page,w)
        copy=root/'kopie.json'
        read=export(page,copy)
        check_export(expected_peers(w),read)
        assert probe(copy,deal[2],club,root)==before
        for _ in range(3):
            page.locator('[data-act=freeDay20]').first.click()
            expect(page.locator('body')).not_to_have_attribute('aria-busy','true',timeout=300000)
            print(page.locator('.bar15').inner_text(),flush=True)
        assert page.reload().from_service_worker
        page.locator('.hero31 [data-act^="load:"]').first.click(timeout=90000)
        after=root/'later.json'
        current=export(page,after)
        matches=sum(bool(f.get('sc')) for f in current['fixtures'])
        assert current['day']>18 and matches
        check_game(page,current)
        # Registration may change last year's admission decisions.
        for key in ['reports','scores','shootouts','champions','winners']:
            assert current['history'][0][key]==w['history'][0][key],key
        assert g['retired']==current['globe20']['retired'][:len(g['retired'])]
        assert g['transfers']==current['globe20']['transfers'][-len(g['transfers']):]
        later=probe(after,deal[2],club,root)
        assert all(r in before['report']['rows'] for r in later['report']['rows'] if r['year']==1)
        assert later['report']['summary']['games']>0
        print('Gespeeld',matches,'oud-speler',g['retired'][0][:2],'transfer',deal[:8],
              'marktwaarde',before['value'],later['value'],'voorbereiding S1/S2',
              [[r['year'],r['day']] for r in later['report']['rows']],flush=True)

    # Start with empty browser storage. The exported, migrated save must
    # now pass a second full comparison without any further change.
    with install(browser,options.zip,touch=True) as page:
        open_file(page,copy)
        check_export(read,export(page,root/'heropend.json'))
        print('Tweede import volledig gelijk, met eigen loopbaannummer',flush=True)

if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('bron',type=Path)
    args.add_argument('--zip',type=Path,default=ZIP)
    args.add_argument('--alleen-datum',action='store_true')
    options=args.parse_args()
    with TemporaryDirectory(dir=DIST) as tmp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:check(browser,options,Path(tmp))
        finally:browser.close()
