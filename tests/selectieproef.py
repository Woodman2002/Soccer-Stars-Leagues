"""Onderwerp 11 in een offline Pages-archief. De knoppen voeren het echte plan uit."""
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
from beslisagenda import view,layout


def fixtures(archive,folder):
    with ZipFile(archive) as source:
        source.extract("world/game-worker.js",folder)
    run(["node","--input-type=module","-e",r"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_loans:L,core_players:Q}=await engine();
const save=(k,w)=>writeFileSync(process.argv[1]+'/'+k+'.json',JSON.stringify({format:'ssl-backup-1',w}));
const w=C.createWorld('c34',123),t=w.teams.c34;
const extraPlayers=t.roster.splice(6).slice(0,2);
for(const [i,p] of t.roster.entries()){
 const x=i<5?88:64;
 Object.assign(p,{power:x,mass:x,aim:x,stamina:x,fit:100,contract:3,week17:Q.scale11(x)});
}
save('basis',w);
const busy=structuredClone(w),group=busy.teams.c34;
for(const extra of extraPlayers){
 Object.assign(extra,{power:64,mass:64,aim:64,stamina:64,fit:100,contract:3,week17:Q.scale11(64)});
 group.roster.push(extra);
}
Object.assign(group.roster[4],{power:80,mass:80,aim:80,stamina:80,week17:Q.scale11(80)});
for(const x of group.roster)x.mood17.role=7;
save('druk',busy);
const [a,b,c,d,e,f]=t.roster;
a.injuredUntil=35;b.suspended20=30;t.captain21=a.id;t.vice14=c.id;
save('tekort',w);
delete b.suspended20;
save('rollen',w);
const u=C.createWorld('c134',23901),h=u.teams.c134,s=u.teams.c17;
const p=s.roster.find(a=>a.name==='Tariq Nwosu');
h.pending22=true;h.roster.length=4;h.search28={[p.id]:[s.id,26]};
u.fixtures=u.fixtures.filter(f=>![f.h,f.a].includes(h.id));
delete u.invitation;
u.day=u.prepared=17;
if(!L.borrow(u,s.id,p.id,1,false))throw Error('Huur niet tot stand gekomen');
save('huur',u);
""",str(folder)],env={**environ,"SSL_SITE":str(folder)},check=True)


def step(p,name):
    p.locator('.bidSteps49 [data-bid-step="'+name+'"]').tap()
    expect(p.locator('[data-bid-page="'+name+'"]')).to_be_visible()


def submit_free(p):
    step(p,'talk')
    tap(p,'playerTalk34:offer')
    if p.locator('[data-act="playerTalk34:copy"]:visible').count():
        tap(p,'playerTalk34:copy')
        tap(p,'playerTalk34:offer')
    expect(p.locator('#dialogue34')).to_contain_text('Persoonlijk akkoord')
    p.locator('#reviewTerms').tap()
    if p.locator('#today14').is_visible():p.locator('#today14').check()
    tap(p,'makebid:free:p1eg4ofv-0')


def planning(p,folder,shots):
    before=view(p,folder,'basis')
    tap(p,'tab:Selectie')
    tap(p,'go15:Selectie:Planning')
    p.locator('.cover42 > summary').tap()
    expect(p.locator('.stages42 article')).to_have_count(3)
    expect(p.locator('.plan42').first).to_contain_text('Wisselopties')
    p.locator('.plView > .panel .slotPlan > summary').first.tap()
    expect(p.locator('.plView .slotPlan').first).to_contain_text('Contractdoelen')
    panes=p.locator('[data-topics=planning] .topicChoices button')
    panes.nth(1).tap()
    p.locator('#plType').select_option('sell')
    p.locator('#plAdd').select_option('p1eg4ofv-0')
    detail=p.locator('#plResult .slotPlan')
    expect(detail.locator('summary')).to_contain_text('Rúben Nunes · Eerste wissel')
    detail.locator('summary').tap()
    expect(detail).to_contain_text('64 → 84')
    expect(detail).to_contain_text('Eerste wissel → Tweede wissel')
    p.locator('#plTest summary').first.tap()
    p.locator('[data-pl-id]').first.check()
    expect(p.locator('#plCount')).to_have_text('1')
    expect(detail.locator('summary')).to_contain_text('Rúben Nunes · Basis')
    detail.locator('summary').tap()
    expect(detail).to_contain_text('Basis → Buiten groep')
    layout(p,shots,'selectie-plan','.plView')
    tap(p,'tab:Kalender')
    tap(p,'tab:Selectie')
    expect(p.locator('#plCount')).to_have_text('1')
    expect(detail.locator('summary')).to_contain_text('Rúben Nunes · Basis')
    p.locator('#plType').select_option('end')
    expect(p.locator('#plCount')).to_have_text('0')
    expect(p.locator('#plResult')).to_contain_text('Al vastgelegd voor S2')
    expect(detail.locator('summary')).to_contain_text('Rúben Nunes · Eerste wissel')
    tap(p,'go15:Selectie:Vergelijken')
    roster=before['teams']['c34']['roster']
    def age(x):return 'young' if x['age']<23 else 'mid' if x['age']<30 else 'senior'
    cohort=max(['young','mid','senior'],key=lambda key:sum(age(x)==key for x in roster))
    players=[x for x in roster if age(x)==cohort]
    p.locator('#plCohort').select_option(cohort)
    p.locator('#plLeft').select_option(players[-1]['id'])
    p.locator('#plRight').select_option(players[0]['id'])
    p.locator('#plRival').select_option('c0')
    expect(p.locator('#plLeft option')).to_have_count(len(players))
    expect(p.locator('#plDuel')).to_contain_text(players[-1]['name'])
    expect(p.locator('#plDuel')).to_contain_text(players[0]['name'])
    row=p.locator('#plClubs tbody tr').first
    expect(row.locator('td')).to_have_text([str(len(players)),str(sum(age(x)==cohort for x in before['teams']['c0']['roster']))])
    tap(p,'tab:Kalender')
    tap(p,'tab:Selectie')
    for el,v in [('plCohort',cohort),('plLeft',players[-1]['id']),('plRight',players[0]['id']),('plRival','c0')]:
        expect(p.locator('#'+el)).to_have_value(v)
    layout(p,shots,'selectie-vergelijk','.plView')
    tap(p,'tab:Overzicht')
    after=export(p,folder/'na-plan.gz')
    assert after['teams']['c34']['cash']==before['teams']['c34']['cash']
    assert [x['id'] for x in after['teams']['c34']['roster']]==[x['id'] for x in roster]
    assert not after['offers']
    tap(p,'tab:Transfers')
    p.locator('#marketfilter').select_option('free')
    p.locator('#markettext').fill('Rúben Nunes')
    tap(p,'findmarket')
    tap(p,'bid:free:p1eg4ofv-0')
    p.locator('#skip17').tap()
    step(p,'review')
    offer=p.locator('#contractPlan42 .slotPlan')
    expect(offer.locator('summary')).to_contain_text('Rúben Nunes · Eerste wissel')
    offer.locator('summary').tap()
    expect(offer).to_contain_text('64 → 84')
    layout(p,shots,'selectie-bod','#contractPlan42 .slotPlan')
    submit_free(p)
    expect(p.locator('#sheet')).not_to_be_visible()
    tap(p,'tab:Overzicht')
    signed=export(p,folder/'na-bod.gz')
    assert 'p1eg4ofv-0' in [x['id'] for x in signed['teams']['c34']['roster']+signed['offers']]
    print('S-029/030 en X-07 · alternatieven, begroting, bewaren, filter en echt bod',flush=True)


def check(p,folder,case,shots):
    if case=='basis':return planning(p,folder,shots)
    before=view(p,folder,case)
    if case=='druk':
        tap(p,'tab:Transfers')
        p.locator('#marketfilter').select_option('free')
        p.locator('#markettext').fill('Rúben Nunes')
        tap(p,'findmarket')
        tap(p,'bid:free:p1eg4ofv-0')
        p.locator('#skip17').tap()
        step(p,'contract')
        expect(p.locator('#role17')).to_have_value('4')
        expect(p.locator('#roleRoom17 summary')).to_have_text('Te veel speeltijd beloofd')
        expect(p.locator('#roleRoom17 p')).not_to_be_visible()
        p.locator('#roleRoom17 summary').tap()
        expect(p.locator('#roleRoom17 p')).to_be_visible()
        expect(p.locator('#roleRoom17')).to_contain_text('609 toegezegd')
        p.locator('#role17').select_option('7')
        expect(p.locator('#chosen8')).to_have_text('Sterspeler')
        expect(p.locator('#roleRoom17')).to_contain_text('Stafadvies · Belangrijke rotatiespeler')
        expect(p.locator('#roleRoom17 p')).to_be_visible()
        expect(p.locator('#roleRoom17')).to_contain_text('640 toegezegd')
        p.locator('#roleRoom17 summary').tap()
        p.locator('#ask17').tap()
        layout(p,shots,'selectie-roldruk','.terms17')
        submit_free(p)
        expect(p.locator('#sheet')).not_to_be_visible()
        tap(p,'tab:Overzicht')
        signed=export(p,folder/'na-ster.gz')
        roster=signed['teams']['c34']['roster']
        chosen=next((x for x in roster+signed['offers'] if x['id']=='p1eg4ofv-0'),{})
        assert chosen.get('role17',chosen.get('mood17',{}).get('role'))==7
        assert all(x['mood17']['role']==7 for x in roster)
        print('11-09 · negende ster aangeboden, advies en risico zichtbaar',flush=True)
        return
    tap(p,'tab:Selectie')
    if case=='tekort':
        expect(p.locator('.sqLead')).to_contain_text('Er ontbreekt één speler')
        p.locator('.sqLead [data-act="go15:Selectie:Fitheid"]').tap()
        expect(p.locator('.sqRoom')).to_contain_text('Geschorst')
        expect(p.locator('.sqRoom')).to_contain_text('Blessure')
        tap(p,'go15:Selectie:Spelers')
        p.locator('.sqLead [data-act="go15:Selectie:Planning"]').tap()
        expect(p.locator('.plRisk').first).to_contain_text('Geen geldig vijftal')
        print('S-028 · vier inzetbaar, oorzaak en twee herstelroutes',flush=True)
    elif case=='rollen':
        team=before['teams']['c34']
        tap(p,'go15:Selectie:Rollen')
        expect(p.locator('.sqLead')).to_contain_text('Band bij de huidige vijf · '+team['roster'][2]['name'])
        expect(p.locator('.sqLead')).to_contain_text(team['roster'][0]['name'])
        print('S-032 · viceaanvoerder neemt over, contractdoel blijft zichtbaar',flush=True)
    else:
        tap(p,'go15:Selectie:Planning')
        p.locator('[data-topics=planning] .topicChoices button').nth(3).tap()
        expect(p.locator('#planning-3 .plDate div:last-child b')).to_have_text(['5 inzetbaar','4 inzetbaar','4 inzetbaar'])
        layout(p,shots,'selectie-huur','#planning-3')
        print('X-13 · beker vóór en twee wedstrijden na de terugkeerdatum',flush=True)


if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    args.add_argument('--only',nargs='*')
    opts=args.parse_args()
    if opts.shots:opts.shots.mkdir(exist_ok=True,parents=True)
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            fixtures(opts.archive,Path(temp))
            for case in opts.only or ['basis','tekort','rollen','huur','druk']:
                with install(browser,opts.archive,touch=True) as p:
                    p.on('pageerror',lambda e: print(e,flush=True))
                    p.on('dialog',lambda d:d.accept())
                    try:check(p,Path(temp),case,opts.shots)
                    except Exception:
                        print(case,p.locator('body').inner_text()[:940],flush=True)
                        if opts.shots:p.screenshot(path=opts.shots/(case+'-fout.png'))
                        raise
        finally:
            browser.close()
