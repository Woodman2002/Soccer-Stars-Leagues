"""X-13 en S-073 op een offline Pages-ZIP met de werkelijke kalender en huurafspraken."""
from argparse import ArgumentParser
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,ZIP,DIST
from facilities import tap
from beslisagenda import view
from kalender import month


def fixtures(archive,folder):
    with ZipFile(archive) as source:
        source.extract("world/game-worker.js",folder)
    run(["node","--input-type=module","-e",r"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_international_duty:N}=await engine();
const save=(k,w)=>writeFileSync(process.argv[1]+'/'+k+'.json',JSON.stringify({format:'ssl-backup-1',w}));
const w=C.createWorld('c134',23901),t=w.teams.c134,s=w.teams.c17;
const p=s.roster.find(a=>a.name==='Tariq Nwosu');
t.pending22=true;t.roster.length=4;t.search28={[p.id]:[s.id,26]};
w.fixtures=w.fixtures.filter(f=>![f.h,f.a].includes(t.id));
delete w.invitation;
w.day=w.prepared=16;save('voor',w);
w.day=w.prepared=17;save('laatste',w);
C.advance(w,{until:17});
if(w.registered42!==w.year||w.day!==17||!t.pending22)throw Error('Controle niet uitgevoerd');
save('gesloten',w);
// The two actual squads produce four and five call-ups respectively.
for(const [seed,n] of [[23901,4],[23919,5]]){
const b=C.createWorld('c43',seed);
delete b.invitation;
b.day=39;N.prepareDuty(b);
if(b.calls15[0].players.length!==n)throw Error('Onverwachte oproepen');
for(const f of b.fixtures)if(f.day<44)f.sc=[0,0];
b.day=b.prepared=44;N.prepareDuty(b);
save('kamp'+n,b);
}
""",str(folder)],env={**environ,"SSL_SITE":str(folder)},check=True)


def signature(p,folder,case):
    w=view(p,folder,case)
    expect(p.locator('.turnDesk')).to_contain_text('Inschrijving S1')
    if case=='laatste':
        tap(p,'nextday')
        expect(p.locator('#sheet')).to_contain_text('Deelname in gevaar')
        tap(p,'close')
    tap(p,'tab:Kalender')
    detail=month(p,17)
    expect(detail).to_contain_text('Deelname in gevaar')
    expect(detail).to_contain_text('Nog minstens 1 speler nodig')
    detail.locator('[data-act="go15:Transfers:Markt"]').first.tap()
    p.locator('#markettext').fill('Tariq Nwosu')
    tap(p,'findmarket')
    tap(p,'bid:c17:pxrkhmj-8')
    sheet=p.locator('#sheet')
    sheet.locator('[data-bid-step=loan]').tap()
    plan=sheet.locator('#rentPlan42')
    expect(plan).to_contain_text('Bij toelating met deze speler verwacht de staf 1 duel')
    expect(plan).to_contain_text('4 inzetbare spelers')
    expect(plan).to_contain_text('minstens vijf')
    expect(sheet.locator('#loanpreview')).to_contain_text('9.000')
    for width,height in [(320,568),(844,390),(390,844)]:
        p.set_viewport_size(dict(width=width,height=height))
        clipped=p.locator('html,#sheet,#rentPlan42,#quote27').evaluate_all(
            'els=>els.filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.id,e.scrollWidth,e.clientWidth])')
        assert not clipped,clipped
    tap(p,'borrow:c17:pxrkhmj-8')
    expect(sheet).not_to_be_visible()
    tap(p,'tab:Kalender')
    expect(month(p,17)).to_contain_text('Geen actie nodig')
    expect(month(p,18).locator('.game28')).to_have_count(1)
    tap(p,'tab:Overzicht')
    assert p.reload().from_service_worker
    p.locator('.hero31 [data-act^="load:"]').tap()
    saved=export(p,folder/'na-huur.gz')
    t=saved['teams']['c134']
    assert saved['day']==w['day'] and not t.get('pending22')
    assert len(t['roster'])==5
    assert t['roster'][-1]['loan']['end42']==86
    assert [(x['day'],x['type']) for x in saved['fixtures'] if 'c134' in [x['h'],x['a']]]==[(18,'cup'),(153,'wait'),(157,'wait')]
    for club,delta in [('c134',-9000),('c17',9000)]:
        assert round((saved['teams'][club]['cash']-w['teams'][club]['cash'])*1000)==delta
    assert len([x for x in saved['deals'] if x['id']=='pxrkhmj-8'])==1
    print(case,'vijfde speler, één betaling, programma en dekking na teruggave',flush=True)


def closed(p,folder):
    before=view(p,folder,'gesloten')
    expect(p.locator('.turnDesk')).to_contain_text('Inschrijving S2')
    tap(p,'tab:Kalender')
    detail=month(p,17)
    expect(detail).to_contain_text('Geen inschrijving')
    expect(detail).to_contain_text('pas volgend seizoen')
    expect(month(p,18).locator('.game28')).to_have_count(0)
    tap(p,'tab:Menu')
    tap(p,'go15:Transfers:')
    p.locator('#markettext').fill('Tariq Nwosu')
    tap(p,'findmarket')
    button=p.locator('[data-act="bid:c17:pxrkhmj-8"]')
    if button.count():
        button.first.tap()
        expect(p.locator('#sheet [data-act^="borrow:"]:enabled')).to_have_count(0)
        tap(p,'close')
    tap(p,'tab:Overzicht')
    saved=export(p,folder/'te-laat.gz')
    for club in ['c134','c17']:
        assert saved['teams'][club]['cash']==before['teams'][club]['cash']
    assert saved['teams']['c134']['pending22']
    assert len(saved['teams']['c134']['roster'])==4
    print('Na sluiting geen huur bij Huesca en geen kasmutatie',flush=True)


def camp(p,folder,case):
    w=view(p,folder,case)
    players=w['calls15'][0]['players']
    assert len(players)==int(case[-1])
    tap(p,'tab:Menu')
    tap(p,'go15:Interlands:')
    tap(p,'go15:Interlands:Oproepen')
    body=p.locator('body')
    active=body.locator('.item15').filter(has_text='kan eerder terugkeren')
    expect(active).to_have_count(len(players))
    assert w['nationalCamp']['end']==44
    expect(body).to_contain_text('verplaatst wegens interlands')
    for player in players:
        expect(active.filter(has_text=player['name']).locator('strong')).to_have_text('t/m 18 aug')
    tap(p,'tab:Kalender')
    expect(month(p,41).locator('.game28')).to_have_count(0)
    expect(month(p,44)).to_contain_text('Laatste dag bij de nationale ploeg')
    expect(month(p,46).locator('.game28')).to_contain_text('verplaatst van')
    tap(p,'tab:Overzicht')
    p.locator('[data-act="nextday"]:visible').first.tap()
    expect(p.locator('.turnDesk')).to_be_visible(timeout=90000)
    saved=export(p,folder/'terug.gz')
    assert saved['day']==45 and not saved.get('nationalCamp')
    note=next(n for n in saved['news'] if 'Terug van interland' in n['msg'])
    assert all(x['name'] in note['msg'] for x in players)
    moved=[f for f in saved['fixtures'] if f.get('originalDay')==41 and 'c43' in [f['h'],f['a']]]
    assert len(moved)==1 and moved[0]['day']==46 and moved[0]['postponedFor']=='c43'
    tap(p,'tab:Menu')
    tap(p,'go15:Interlands:')
    tap(p,'go15:Interlands:Oproepen')
    expect(body).to_contain_text('Nu geen spelers op interlandreis')
    expect(body).to_contain_text('verplaatst wegens interlands')
    print('Bournemouth,',len(players),'internationals op dag 39–44, terug op 45 en duel van 41 naar 46',flush=True)


if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    opt=args.parse_args()
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            fixtures(opt.archive,Path(temp))
            for case in ('laatste','voor','gesloten','kamp4','kamp5'):
                with install(browser,opt.archive,touch=True) as p:
                    if case.startswith('kamp'):camp(p,Path(temp),case)
                    elif case=='gesloten':closed(p,Path(temp))
                    else:signature(p,Path(temp),case)
        finally:
            browser.close()
