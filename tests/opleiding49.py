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
from cijfers49 import check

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

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            d=Path(temp);prepare(d)
            for test in (training,free,ui):
                with install(browser,ZIP,touch=True) as p:test(p,d)
        finally:browser.close()
