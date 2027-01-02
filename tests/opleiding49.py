"""Loopbaan, studievoorstel en kalender in de offline Pages-distributie."""
from pathlib import Path
from os import environ
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,ZIP,DIST
from facilities import tap,load
from doorklikken346 import tap as advance
from cijfers49 import check
from interface346 import euros

def prepare(folder):
    with ZipFile(ZIP) as z:z.extract('world/game-worker.js',folder)
    run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_deals:D,world_education:E}=await engine();
const w=C.createWorld('c0',23901);
D.payPrivate21(w,10,'Spaargeld voor de proef');
function save(key,w){
 if(!E.valid(w))throw Error(key);
 writeFileSync(process.argv[1]+'/'+key+'.json',JSON.stringify({format:'ssl-backup-1',w}));
}
save('stand',w);
const free=C.createWorld(null,23901);
D.payPrivate21(free,1,'Spaargeld voor de proef');save('vrij',free);
const t=w.teams.c0;
if(!E.enrol(w,E.offer(w,'me','tactics',50,true)).ok)throw Error('opleiding');
const p=E.current(w)[0];
while(p.done<8){
 w.day=p.due;E.day(w);E.closeDay(w);
}
save('lessen',w);
""",str(folder)],env={**environ,'SSL_SITE':str(folder)},check=True)

def study(p):
    if p.locator('[data-act="tab:Trainer"]:visible').count():tap(p,'tab:Trainer')
    else:
        tap(p,'tab:Menu')
        tap(p,'go15:Trainer:')
    tap(p,'go15:Trainer:Opleidingen')

def ui(p,d):
    p.emulate_media(reduced_motion='reduce')
    p.set_viewport_size(dict(width=390,height=844))
    p.set_default_timeout(30000)
    load(p,d/'stand.json')
    study(p)
    expect(p.locator('.studyGrid49 h3')).to_have_count(4)
    check(p,'.studyGrid49','aanbod-opleiding')
    tap(p,'study49:choose:tactics:')
    check(p,'.studySheet49','inhoud-opleiding')
    p.locator('#educationShare49').select_option('50')
    tap(p,'study49:check:tactics:')
    expect(p.locator('#studyOffer49')).to_contain_text('Tactiek')
    check(p,'.studySheet49','kosten-opleiding')
    if not p.locator('[data-act="study49:confirm:tactics:"]').count():
        tap(p,'study49:self:tactics:')
    tap(p,'study49:choose:tactics:')
    expect(p.locator('#educationShare49')).to_have_value('50')
    expect(p.locator('#educationTime49')).to_have_value('day')
    tap(p,'study49:check:tactics:')
    tap(p,'study49:confirm:tactics:')
    expect(p.locator('.studyCard49').first).to_contain_text('0 van 8 lessen')
    p.set_viewport_size(dict(width=320,height=660))
    check(p,'.studyCard49','gevolgd-opleiding')
    tap(p,'tab:Overzicht')
    before=export(p,d/'inschrijving.gz')
    assert before['private21']['cash']==10
    q=before['education49']['people']['me']['plans'][0]
    assert q['key']=='tactics' and q['done']==0
    tap(p,'tab:Kalender')
    expect(p.locator('body')).to_contain_text('Tactiek · Les 1')
    study(p)
    tap(p,'study49:pause:tactics')
    expect(p.locator('body')).to_contain_text('Gepauzeerd')
    p.reload()
    p.locator('.hero31 [data-act^="load:"]').first.tap()
    expect(p.locator('.bar15')).to_contain_text('PSV')
    study(p)
    tap(p,'study49:resume:tactics')
    tap(p,'study49:reviewStop:tactics')
    tap(p,'study49:stop:tactics')
    expect(p.locator('body')).to_contain_text('Gestopt')
    tap(p,'tab:Overzicht')
    after=export(p,d/'na.gz')
    assert after['private21']['cash']==10
    assert after['education49']['people']['me']['plans'][0]['state']=='stopped'
    print('Inschrijven, kalender, pauze, laden, hervatten, stoppen en saldo gecontroleerd.',flush=True)

def training(p,d):
    p.emulate_media(reduced_motion='reduce')
    p.set_viewport_size(dict(width=320,height=660))
    load(p,d/'lessen.json')
    study(p)
    card=p.locator('.studyCard49').filter(has_text='8 van 8 lessen')
    expect(card).to_have_count(1)
    card.locator('summary').first.tap()
    expect(card).to_contain_text('Praktijkproef')
    assert card.inner_text().count('Training door ')==8
    assert card.inner_text().replace('\xa0',' ').count('€ 700')>=2
    check(p,'.studyCard49:has(details[open])','betalingen-opleiding')
    tap(p,'tab:Overzicht')
    result=export(p,d/'betaald.gz')
    q=result['education49']['people']['me']['plans'][0]
    assert q['selfPaid']==q['clubPaid']==.7 and len(q['lessons'])==8
    assert len({x[4] for x in q['lessons']})==1
    assert result['private21']['cash']==9.3
    print('Acht lesdagen, dezelfde assistent, praktijkproef en twee keer € 700 zichtbaar in overzicht en export.',flush=True)

def free(p,d):
    p.emulate_media(reduced_motion='reduce')
    p.set_viewport_size(dict(width=320,height=660))
    load(p,d/'vrij.json','Zonder club')
    study(p)
    tap(p,'study49:choose:social:')
    expect(p.locator('.studySheet49')).to_contain_text('Zonder club')
    expect(p.locator('#educationShare49')).to_have_count(0)
    tap(p,'study49:check:social:')
    expect(p.locator('#studyOffer49')).to_contain_text('eigen tijd')
    tap(p,'study49:confirm:social:')
    expect(p.locator('.studyCard49').first).to_contain_text('0 van 5 lessen')
    tap(p,'go15:Kalender:Agenda')
    expect(p.locator('body')).to_contain_text('Leiderschap · Les 1')
    print('Zonder club op eigen kosten inschrijven, geen clubkeuze, afspraak in kalender.',flush=True)

def combined(p,d):
    """Twee gelijktijdige opleidingen, één les per dag en alleen gevolgde lessen betalen."""
    p.emulate_media(reduced_motion='reduce')
    p.set_viewport_size(dict(width=320,height=660))
    load(p,d/'stand.json')
    p.set_default_timeout(45000)
    study(p)
    for key,name,count,price,share,mode,day in (
        ('youth','Talentontwikkeling',6,145,50,'day',6),
        ('market','Scouting',7,150,0,'own',7),
    ):
        tap(p,f'study49:choose:{key}:')
        expect(p.locator('#sheetTitle49')).to_have_text(name)
        expect(p.locator('.studySheet49')).to_contain_text(f'{count} lessen van € {price}')
        p.locator('#educationShare49').select_option(str(share))
        p.locator('#educationTime49').select_option(mode)
        tap(p,f'study49:check:{key}:')
        offer=p.locator('#studyOffer49')
        total=count*price
        club=total*share//100
        split=f'privé {euros((total-club)/1000)} · club {euros(club/1000)}'
        expect(offer).to_contain_text(split)
        dates=offer.locator('.lessonDates346 li')
        expect(dates).to_have_count(count)
        expect(dates.first).to_have_text(f'{day} jul')
        tap(p,f'study49:confirm:{key}:')
        card=p.locator('section.studyCard49').filter(has_text=name)
        expect(card).to_contain_text(f'0 van {count} lessen')
        expect(card).to_contain_text(f'Volgende les op {day} jul')
        expect(p.locator(f'.studyGrid49 [data-act="study49:choose:{key}:"]')).to_have_count(0)
        print(f'{name} · {count} lessen · {split} · eerste les {day} jul',flush=True)
    tap(p,'tab:Kalender')
    for day,course in enumerate(('Talentontwikkeling','Scouting'),start=1):
        lesson=p.locator('.schedule28 .entry28').filter(has_text=course+' · Les 1')
        expect(lesson).to_have_count(1)
        lesson.locator('summary').tap()
        expect(lesson.locator(f'[data-act="day:{day}"]')).to_be_visible()
        expect(lesson).to_contain_text('Je assistent verzorgt de training.' if day==1 else 'Studie in eigen tijd.')
        lesson.locator('[data-act="go15:Trainer:Opleidingen"]').tap()
        expect(p.locator('.pages15')).to_have_attribute('data-page','Opleidingen')
        expect(p.locator('section.studyCard49').filter(has_text=course)).to_contain_text(f'Volgende les op {day+5} jul')
        tap(p,'back15')
        expect(lesson).to_have_js_property('open',True)
        expect(lesson).to_be_in_viewport()
    tap(p,'tab:Overzicht')
    start=export(p,d/'dubbel.gz')
    team=start['teams']['c0']
    youth,market=start['education49']['people']['me']['plans']
    assert (youth['terms'],market['terms'])==([50,True],[0,False])
    assert all(not q['lessons'] and q['selfPaid']==q['clubPaid']==0 for q in (youth,market))
    assert start['private21']['cash']==10 and not team['flows'].get('projects')
    del start
    expected=[]
    for day,amount in ((1,72),(2,222)):
        advance(p,'nextday')
        expect(p.locator('.bar15')).to_contain_text(f'{5+day} jul')
        assert p.reload().from_service_worker
        p.locator('.hero31 [data-act^="load:"]').first.tap()
        expect(p.locator('.bar15')).to_contain_text(f'{5+day} jul')
        paid=export(p,d/f'lesdag{day}.gz')
        youth,market=paid['education49']['people']['me']['plans']
        assert (youth['done'],market['done'])==(1,day-1)
        # € 145 op 50% is de eerste les € 73 voor de club, de rest privé.
        assert youth['lessons'][0][:4]==[paid['year'],1,.072,.073]
        assert youth['lessons'][0][4] and youth['clubPaid']==.073 and youth['selfPaid']==.072
        assert market['lessons']==([[paid['year'],2,.15,0,'']] if day==2 else [])
        assert market['clubPaid']==0 and market['selfPaid']==(day-1)*.15
        entries=[e[2:4] for e in paid['private21']['entries'] if e[2].startswith('Opleiding · ')]
        expected.insert(0,['Opleiding · Talentontwikkeling',-.072] if day==1 else ['Opleiding · Scouting',-.15])
        assert entries==expected
        assert paid['private21']['cash']==(10000-amount)/1000
        club=paid['teams']['c0']
        assert club['flows']['projects']==.073 and club['flows']['licence9']==-2
        assert round((team['cash']-club['cash'])*1000)==2073
        print(f'{day+5} jul · offline herladen · privé € {amount} betaald · PSV € 73 plus licentie € 2.000',flush=True)
    study(p)
    for key,name,own,share in (('market','Scouting',150,0),('youth','Talentontwikkeling',72,73)):
        card=p.locator('section.studyCard49').filter(has_text=name)
        card.locator('summary').tap()
        expect(card).to_contain_text(f'Privé € {own} · club € {share}')
        tap(p,f'study49:reviewStop:{key}')
        tap(p,'close')
        expect(card).to_contain_text('Bezig')
        tap(p,f'study49:reviewStop:{key}')
        tap(p,f'study49:stop:{key}')
        expect(card).to_contain_text('Gestopt')
        expect(p.locator(f'.studyGrid49 [data-act="study49:choose:{key}:"]')).to_have_count(1)
    assert p.reload().from_service_worker
    p.locator('.hero31 [data-act^="load:"]').first.tap()
    expect(p.locator('.bar15')).to_contain_text('7 jul')
    after=export(p,d/'gestopt.gz')
    plans=after['education49']['people']['me']['plans']
    assert len(plans)==2 and all(q['state']=='stopped' and q['done']==1 for q in plans)
    assert after['private21']==paid['private21']
    assert after['teams']['c0']['cash']==club['cash'] and after['teams']['c0']['flows']==club['flows']
    tap(p,'tab:Kalender')
    for course in ('Talentontwikkeling','Scouting'):
        expect(p.locator('.schedule28')).not_to_contain_text(course+' · Les 2')
    print('Beide stops geannuleerd en daarna bevestigd. Na herladen geen nieuwe les, afschrijving of terugboeking.',flush=True)

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            d=Path(temp);prepare(d)
            for test in (combined,training,free,ui):
                with install(browser,ZIP,touch=True) as p:test(p,d)
        finally:browser.close()
