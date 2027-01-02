"""Vergelijk vóór en na met dezelfde invoer. Toets rangorde, uitleg en smalle weergave."""
from argparse import ArgumentParser
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from time import perf_counter
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP
from json import loads
from facilities import load
from mobile import seed_next_draw
from lezen import LARGE

def make(archive,root):
    with ZipFile(archive) as source:
        source.extract('world/game-worker.js',root)
    run(['node','--input-type=module','-e',"""
import {engine} from "./tests/bundle.mjs";
import {sample,setup,admit,K} from './tests/lotingspad49.mjs';
import {writeFileSync as save} from 'node:fs';
const w=setup();admit(w);
const {world_international:I}=await engine();
const tied=structuredClone(sample);
for(const f of tied.fixtures)if(['intl','league'].includes(f.type))f.sc=[0,0];
for(let day=97;day<=157;day++){
 tied.day=day;
 if(day===146)K.domesticTies21(tied);
 for(const f of tied.fixtures.filter(f=>f.tie21&&f.day===day)){
  f.sc=[0,1];f.winner=f.a;
 }
 K.settle21(tied);
 if(day===97||tied.tournaments.some(t=>t.pending21))I.afterInternational(tied,day);
}
const title=tied.tournaments[0].title;
const first=tied.fixtures.filter(f=>f.type==='intl'&&f.code===title&&f.ko);
const field=new Set(first.flatMap(f=>[f.h,f.a]));
if(field.size!==4)throw Error('Eindronde');
save(process.argv[1]+'/tabel.json',JSON.stringify({
 club:K.standings(tied,'Nederland',0).map(r=>r.id),
 nation:tied.natGroups.slice(0,3).map(g=>g.map(id=>[id,field.has(id)]))
}));
for(const [id,world] of [['eerste',sample],['tweede',w],['gedeeld',tied]]){
 save(process.argv[1]+'/'+id+'.json',JSON.stringify({format:'ssl-backup-1',w:world}));
}
""",root],env={**environ,'SSL_SITE':str(root)},check=True)

def step(p,key):
    t=perf_counter()
    p.locator('[data-act="'+key+'"]:visible').first.tap()
    expect(p.locator('body')).not_to_have_attribute('aria-busy','true',timeout=120000)
    print(key,round(1000*(perf_counter()-t)),'ms',flush=True)

def sight(p,label):
    target=p.locator('.stand22:visible,.cup16 table:visible').first
    if target.count():
        target.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
    p.wait_for_timeout(175)
    (out/(label+'.txt')).write_text(p.locator('body').inner_text())
    p.screenshot(path=out/(label+'.png'))
    bad=p.evaluate("""()=>[...document.querySelectorAll('html,body,.stand22,.stand22 th,.stand22 td,.cup16 table,.cup16 th,.cup16 td,.legend22')]
        .filter(e=>e.getClientRects().length&&e.scrollWidth>e.clientWidth+1)
        .map(e=>[e.className,e.innerText.slice(0,40),e.clientWidth,e.scrollWidth])""")
    print(label,'overloop',bad[:4],flush=True)
    if not baseline:assert not bad,(label,bad[:4])

def begin(p):
    p.set_viewport_size(dict(width=320,height=660))
    p.set_default_timeout(12000)

def shot(p,key):
    if p.locator('#toast').is_visible():expect(p.locator('#toast')).not_to_be_visible(timeout=7000)
    sight(p,key)
    # Ook inline tekst, bijvoorbeeld de punten in <strong>.
    p.evaluate(LARGE.replace('e=>e.clientWidth','e=>e.getClientRects().length'))
    sight(p,key+'-dubbel')

def career(p,root):
    begin(p)
    load(p,root/'eerste.json')
    step(p,'tab:Menu')
    step(p,'go15:Competities:')
    rows=p.locator('.stand22 tbody tr')
    expect(rows).to_have_count(8)
    print('plaatsen',[r.locator('td').first.get_attribute('aria-label') for r in rows.all()],flush=True)
    if not baseline:
        for i in range(8):
            assert rows.nth(i).locator('td').first.get_attribute('aria-label')==f'Rij {i+1}'
            expect(rows.nth(i).locator('.rank22')).to_have_text(str(i+1))
        expect(p.locator('body')).to_contain_text('Nog geen wedstrijden gespeeld')
        expect(rows.locator('.pos22')).to_have_count(0)
        expect(p.locator('.legend22')).to_contain_text('Kampioen')
        expect(p.locator('body')).to_contain_text('onderlinge')
    shot(p,'competitie')
    p.evaluate('window.normal()')
    step(p,'go15:Competities:Wachtkamer')
    if not baseline:expect(p.locator('body')).to_contain_text('De totaalscore telt')
    shot(p,'wachtkamer')
    p.evaluate('window.normal()')
    step(p,'go15:Competities:Beker')
    if not baseline:expect(p.locator('body')).to_contain_text('4 clubs om 2 plaatsen')
    shot(p,'beker')
    p.evaluate('window.normal()')
    step(p,'tab:Menu')
    step(p,'go15:Interlands:')
    step(p,'go15:Interlands:Toernooien')
    if not baseline:expect(p.locator('body')).to_contain_text('per duel')
    if not baseline:
        expect(p.locator('body')).to_contain_text('Ook de beste nummer 2 gaat door')
        expect(p.locator('body')).to_contain_text('De laatste drie dalen')
        p.get_by_text('Bij gelijke stand',exact=True).first.tap()
    shot(p,'kwalificatie')

def decided(p,root):
    begin(p)
    load(p,root/'gedeeld.json')
    expected=loads((root/'tabel.json').read_text())
    step(p,'tab:Menu')
    step(p,'go15:Competities:')
    rows=p.locator('.stand22 tbody tr')
    expect(rows).to_have_count(8)
    for i,club in enumerate(expected['club']):
        team=rows.nth(i)
        assert team.locator('button').first.get_attribute('data-act')=='clubview:'+club
        assert 'na beslissingsduel' in team.locator('td').first.get_attribute('aria-label')
    assert rows.first.locator('.pos22.title').count()==1
    shot(p,'beslist')
    p.evaluate('window.normal()')
    step(p,'tab:Menu')
    step(p,'go15:Interlands:')
    step(p,'go15:Interlands:Toernooien')
    seen=[]
    for group,entries in enumerate(expected['nation']):
        step(p,'group15:'+str(group))
        for nation,placed in entries:
            entry=p.locator('[data-act="focus15:'+nation+'"]').first
            expect(entry).to_contain_text('Naar de eindronde' if placed else 'Uitgeschakeld')
            if placed:seen.append(nation)
        sight(p,'eindronde-'+str(group))
    assert len(set(seen))==4
    history=p.locator('details.decisions49')
    expect(history.locator('summary')).to_contain_text('14')
    assert not history.evaluate('e=>e.open')
    history.locator('summary').tap()
    expect(history.locator('[data-act^="report:"]')).to_have_count(14)
    print('Kwalificatie na beslissingsduels',seen,flush=True)

def europe(p,root):
    begin(p)
    load(p,root/'tweede.json')
    step(p,'tab:Menu')
    step(p,'go15:Europa:')
    if not baseline:expect(p.locator('body')).to_contain_text('groepswinnaars')
    shot(p,'europa')

def solo(p,root):
    begin(p)
    step(p,'setup:cup16')
    step(p,'pickcup:2')
    p.select_option('#land16','nBOL')
    p.select_option('#time16','6')
    if not baseline:expect(p.locator('#sheet')).to_contain_text('doelsaldo')
    seed_next_draw(p,2493011)
    sight(p,'start')
    step(p,'draw16:2')
    if not baseline:
        expect(p.locator('.cup16 th').nth(2)).to_have_attribute('aria-label','Doelpunten voor en tegen')
        expect(p.locator('.cup16')).to_contain_text('gedeeld')
        expect(p.locator('.cup16 .cutoff49')).to_have_count(0)
        expect(p.locator('.cup16 tbody tr').first.locator('td').first).to_have_attribute('aria-label','Gedeelde plaats 1 · Colombia')
    shot(p,'loting')
    p.evaluate('window.normal()')
    rounds=[]
    for i in range(10):
        title=p.locator('.cup16 h2').first.inner_text()
        print('Toernooi',title,flush=True)
        if title=='Eindstand':
            expect(p.locator('.cup16 h2').last).to_contain_text('Winnaar')
            assert len(rounds)>=5
            sight(p,'copafinale')
            return
        rounds.append(title)
        step(p,'sim16')
        expect(p.locator('.cup16 h2').first).not_to_have_text(title,timeout=140000)
    raise AssertionError('Geen kampioen')

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path,default=DIST/'plaatsing49')
    args.add_argument('--baseline',action='store_true')
    args.add_argument('--only',nargs='+',default=['career','europe','solo','decided'])
    opt=args.parse_args()
    baseline=opt.baseline
    out=opt.shots
    out.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        root=Path(temp)
        make(opt.archive,root)
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            errors=[]
            for key in opt.only:
                with install(browser,opt.archive,touch=True) as p:
                    try:{'career':career,'europe':europe,'solo':solo,'decided':decided}[key](p,root)
                    except Exception as e:
                        p.screenshot(path=out/(key+'-fout.png'))
                        print('Fout',key,str(e)[:280],flush=True)
                        errors.append(key)
            assert not errors,errors
        finally:browser.close()
