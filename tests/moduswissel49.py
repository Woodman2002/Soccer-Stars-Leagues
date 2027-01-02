"""Eén werkelijk begonnen competitieduel opbergen, los duel openen en na herladen doorsimuleren."""
from pathlib import Path
from subprocess import run as invoke
import json
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP
from mobile import act,seed_next_draw,match_record
from oud_duel import original,export,played,archive
from lab_en_beker import records

def run(p,path):
    p.set_default_timeout(45000)
    p.set_viewport_size(dict(width=390,height=844))
    data,trace=original(p,path)
    fid=data['match']['fid']
    prior=played(data)
    p.locator('header.mast [data-act="home"]').tap()
    act(p,'setup:quick')
    p.select_option('#level','52')
    p.select_option('#length','10')
    p.locator('#relaxed').check()
    seed_next_draw(p,2490205)
    act(p,'newfree')
    act(p,'pause')
    act(p,'exitlive')
    expect(p.locator('.landing31')).to_be_visible()
    saved=records(p,True)['match/free']
    assert saved['level']==52 and saved['m']['perHalf']==10 and saved['m']['relaxedAim']
    assert p.reload().from_service_worker
    p.locator('.hero31 [data-act^="load:"]').first.tap(timeout=30000)
    expect(p.locator('.bar15')).to_be_visible()
    copy=export(p,path/'herladen.json')
    assert data['match']==copy['match']
    assert data['w']==copy['w'],[k for k in set(data['w'])|set(copy['w']) if data['w'].get(k)!=copy['w'].get(k)]
    expect(p.locator('[data-act=cplay]').first).to_have_text('Duel hervatten')
    expect(p.locator('[data-act=prep]')).to_have_count(0)
    expect(p.locator('.simNote49').first).to_contain_text('bewaarde stand')
    for action in ['tab:Kalender','go15:Kalender:Maand','tab:Overzicht']:
        act(p,action)
        expect(p.locator('[data-act=cplay]:visible').first).to_have_text('Duel hervatten')
        expect(p.locator('.simNote49:visible').first).to_contain_text('bewaarde stand')
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    act(p,'csim')
    expect(p.locator('#sheet')).to_contain_text('Wedstrijduitslag',timeout=90000)
    act(p,'close')
    done=export(p,path/'uitgespeeld.json')
    assert not done.get('match')
    matches=played(done)
    assert all(f==matches[k] for k,f in prior.items())
    fixture=matches[fid]
    # Zelfde bewaarde invoer rechtstreeks door de wedstrijdmotor. De klok
    # vóór de pauze hangt af van de livebediening en verschilt per proef.
    direct=invoke(['node','--input-type=module','-e',"""
        import {engine} from './tests/bundle.mjs';
        import {readFileSync} from 'node:fs';
        const {core_ai:A,world_career:C}=await engine();
        const {w,match:{fid,m,controls}}=JSON.parse(readFileSync(process.argv[1]));
        const f=C.ownPending(w);
        if(f.id!==fid)throw Error('Ander duel');
        f.human22=m.teams[controls[0]].id;
        A.simulate(m);
        C.commitMatch(w,f,m.score,m.winner,m);
        process.stdout.write(JSON.stringify(f));
    """,str(path/'herladen.json')],capture_output=True,check=True)
    check=json.loads(direct.stdout)
    assert fixture==check, [k for k in set(fixture)|set(check) if fixture.get(k)!=check.get(k)]
    shots=data['match']['m']['shots20']
    for i,shot in enumerate(shots):
        head,board=fixture['film21'][i]
        assert head['digest23']==shot['digest23'] and head['player']==shot['player']
        assert head['turn']==shot['turn'] and head['number']==shot['number']
    assert records(p,True)['match/free']==saved
    same=archive(p,{k:matches[k] for k in trace},from_month=True)
    assert same==trace
    print('Competitie',fid,len(shots),'eigen en eerdere zetten behouden, uitslag',fixture['sc'],'oude film en los duel identiek.',flush=True)
    p.locator('header.mast [data-act="home"]').tap()
    act(p,'resumefree')
    expect(p.locator('#board')).to_be_visible()
    act(p,'pause')
    assert match_record(p)['seed']==2490205

if __name__=='__main__':
    with TemporaryDirectory() as d,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        with install(browser,ZIP,touch=True) as page:run(page,Path(d))
        browser.close()
