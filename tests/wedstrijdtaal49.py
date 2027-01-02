"""De offline agenda, een werkelijk gespeeld duel, te weinig spelers en de competitiepagina's."""
from json import loads
from os import environ
from pathlib import Path
from shutil import which
from subprocess import check_output
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,DIST,ZIP
from facilities import tap,load
from landen49 import go

def fixtures(path):
    with ZipFile(ZIP) as archive:
        archive.extract('world/game-worker.js',path)
    return loads(check_output(['node','--input-type=module','-e',"""
import {oudeBeginstand} from './tests/beginstand.mjs';
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {world_career:C,world_emergency:E,core_ai:A}=await engine();
const w=oudeBeginstand(23901);
const save=file=>writeFileSync(process.argv[1]+'/'+file+'.json',JSON.stringify({format:'ssl-backup-1',w}));
save('start');
const [f,g]=w.fixtures.filter(f=>f.type==='league'&&[f.h,f.a].includes(w.club));
w.day=f.day;
const m=A.simulate(C.matchFor(w,f));
assert.ok(C.commitMatch(w,f,m.score,m.winner,m));
assert.ok(f.expected);
w.day=g.day;
const teams=[w.teams[g.h],w.teams[g.a]];
assert.equal(g.a,w.club);
for(const p of teams[1].roster.slice(1))p.suspended20=g.day+1;
const detail=E.shortage14(w,g);
assert.equal(detail.available[1],1);
assert.ok(detail.available[0]>=5);
assert.ok(E.settle14(w,g,detail,teams));
w.day=w.prepared=g.day+1;save('twee');
console.log(JSON.stringify({first:f.id,moves:m.shots20.length,defaultId:g.id,day:g.day,teams:teams.map(t=>t.name),available:detail.available,
 score:m.score,goals:m.goals,half:f.periods.find(p=>p.half===1).score,changes:m.changes,
 shots:m.shots20.map(t=>[t.number,t.time21,m.actions20.find(a=>a.n===t.number)?.detail23?.[12],t.stop23])}));
""",path],env={**environ,'SSL_SITE':str(path)}))

def layout(p,scope):
    for w,h in [(320,568),(390,844),(844,390),(820,1180),(1440,900)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.evaluate('document.fonts.ready')
        bad=p.evaluate("""scope=>[...document.querySelectorAll('html,#sheet[open],#sheet[open] .sheetbody,'+scope)]
          .filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1)
          .map(e=>[e.className,e.textContent.slice(0,40),e.clientWidth,e.scrollWidth])""",scope)
        assert not bad,(w,bad[:5])
        if w==320 and environ.get('SSL_TAAL_SHOTS'):
            p.screenshot(path=Path(environ['SSL_TAAL_SHOTS'])/(scope+'.png'),animations='disabled')
    print('Vijf breedten gecontroleerd voor',scope,flush=True)

def clock(p,folder):
    load(p,folder/'start.json')
    expect(p.locator('#toast')).to_be_hidden()
    tap(p,'tab:Kalender')
    expect(p.locator('.clock28 [data-act=nextday]')).to_have_text('Verder')
    expect(p.locator('.nearCal')).to_contain_text('Morgen bekijken')
    expect(p.locator('.nearCal [data-act=advance]')).to_have_text('Doorspoelen')
    layout(p,'.clock28,.nearCal,.calBtn28')
    today=p.locator('.clock28 .today28').text_content()
    p.locator('.nearCal [data-act="day:1"]').tap()
    expect(p.locator('.clock28 .today28')).to_have_text(today)
    expect(p.locator('#day28 [data-act="arrive:1"]')).to_contain_text('Doorspoelen tot')
    tap(p,'tab:Overzicht')
    assert export(p,folder/'kijken.json')['day']==0
    tap(p,'tab:Kalender')
    p.locator('.clock28 [data-act=nextday]').tap()
    expect(p.locator('.clock28 .today28')).not_to_have_text(today,timeout=90000)
    tap(p,'tab:Overzicht')
    assert export(p,folder/'verder.json')['day']==1
    print('Een datum kiezen liet de klok op dag nul. Verder zette de klok op dag één.',flush=True)

def matches(p,folder,info):
    load(p,folder/'twee.json')
    expect(p.locator('#toast')).to_be_hidden()
    tap(p,'tab:Kalender')
    tap(p,'go15:Kalender:Maand')
    cell=p.locator('.month-grid [data-act="day:'+str(info['day'])+'"]')
    assert 'Uit tegen '+info['teams'][0]+' · 3–0 · thuisploeg eerst' in cell.get_attribute('aria-label')
    expect(p.locator('.key28')).to_contain_text('de thuisploeg vooraan')
    layout(p,'.month28,.calBtn28,.key28,.day-detail')
    tap(p,'go15:Kalender:Agenda')
    tap(p,'agenda:past')
    tap(p,'report:'+info['defaultId'])
    sheet=p.locator('#sheet[open]')
    expect(sheet).to_contain_text('De wedstrijd is niet gespeeld.')
    expect(sheet.locator('.fixture-pair')).to_contain_text('3 – 0')
    expect(sheet).to_contain_text(info['teams'][0]+' · '+str(info['available'][0])+' spelers')
    expect(sheet).to_contain_text(info['teams'][1]+' · 1 speler')
    expect(sheet).not_to_contain_text('Inzetbaar ·')
    layout(p,'.fixture-pair,.fixture-pair b')
    tap(p,'close')
    tap(p,'report:'+info['first'])
    expect(sheet.locator('.a21-film')).to_have_text('Wedstrijd terugkijken · '+str(info['moves'])+' zetten')
    expect(sheet).to_contain_text('xG is het verwachte aantal doelpunten')
    expect(sheet).to_contain_text('xGA is het verwachte aantal tegendoelpunten')
    layout(p,'.lab23,.bar23,.bar23 span')
    sheet.locator('[data-set23="tab"][data-v="Spelers"]').tap()
    sheet.locator('.lab23 details summary').first.tap()
    for text in ['Rode kaart','Gele kaart']:
        expect(sheet.locator('.lab23')).not_to_contain_text(text)
    for text in ['xG is het verwachte aantal doelpunten','xA telt de scoringskansen','Assists','Kansen voorbereid','Grote kansen gemist','Schietlijn vrijgemaakt','Schietlijn afgesloten','Geslaagd via de band','Inspanning']:
        expect(sheet.locator('.lab23')).to_contain_text(text)
    expect(sheet).not_to_contain_text('testbouw')
    layout(p,'.lab23,.tiles23,.tiles23 span')
    tap(p,'close')
    go(p,'Competities','Competitie')
    expect(p.locator('.legend22').first).to_contain_text('G = gespeeld')
    expect(p.locator('.legend22').first).to_contain_text('V–T = goals voor en tegen')
    layout(p,'.stand22,.stand22 th,.legend22')
    tap(p,'go15:Competities:Cijfers')
    expect(p.locator('body')).to_contain_text('gewonnen')
    expect(p.locator('body')).to_contain_text('verloren')
    layout(p,'.item15')
    tap(p,'tab:Menu')
    for word in ['poule','knock-out','groepsfase','finales']:
        p.locator('#route49').fill(word)
        route=p.locator('#routes49 [data-act="go15:Europa:Poule & KO"]')
        expect(route).to_contain_text('Europa · Groepsfase en finales')
    route.tap()
    expect(p.locator('.rail15 .on')).to_contain_text('Groepsfase en finales')
    tap(p,'go15:Europa:Coëfficiënten')
    expect(p.locator('.coef44')).to_contain_text('De landenlijst bepaalt')
    expect(p.locator('.coef44')).to_contain_text('Conference League (CC)')
    layout(p,'.coef44,.ranks44 li')
    tap(p,'tab:Overzicht')
    after=export(p,folder/'bekeken.json')
    assert after['day']==info['day']+1
    assert next(f for f in after['fixtures'] if f['id']==info['defaultId'])['forfeit14']['available']==info['available']

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        path=Path(temp)
        info=fixtures(path)
        browser=pw.chromium.launch(executable_path=which('google-chrome') or which('chromium'))
        try:
            with install(browser,ZIP,touch=True) as p:matches(p,path,info)
            with install(browser,ZIP,touch=True) as p:clock(p,path)
        finally:
            browser.close()
