"""Oefenduels en kalender via een geïnstalleerde, offline Pages-ZIP."""
from argparse import ArgumentParser
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,ZIP,DIST
from facilities import tap,load
from beslisagenda import layout,view

def fixtures(archive,folder):
    with ZipFile(archive) as source:
        source.extract("world/game-worker.js",folder)
    run(["node","--input-type=module","-e",r"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_competitions:T}=await engine();
const save=(k,w)=>writeFileSync(process.argv[1]+'/'+k+'.json',JSON.stringify({format:'ssl-backup-1',w}));
const w=C.createWorld('c0',249037);
w.invitation={club:'c1',day:12,until:7};
save('opening',w);delete w.invitation;
C.planFriendly(w,'c2',5);C.requestFriendly(w,'c1',8);w.prepared=0;
C.advance(w,{until:1,arrive:1,stop:false});
if(w.friendlyRequests[0].day!==9)throw Error('Geen alternatief');
save('reply',w);
""",str(folder)],env={**environ,"SSL_SITE":str(folder)},check=True)

def tactics(p):
    tap(p,'tab:Menu')
    tap(p,'go15:Tactiek:')
    tap(p,'go15:Tactiek:Oefenduels')

def select_club(p,club):
    p.locator('#sparClubs [data-opp="'+club+'"]').tap()
    expect(p.locator('#opp')).to_have_value(club)
    expect(p.locator('#sparChosen img')).to_be_visible()

def planner(p,folder,shots):
    view(p,folder,'opening')
    tactics(p)
    tap(p,'friendly')
    expect(p.locator('#sheet .sparRow time')).to_have_count(21)
    expect(p.locator('#sheet .sparRow').filter(has_text='Jouw reactie nodig')).to_have_count(1)
    layout(p,shots,'planner','#sheet')
    tap(p,'sparOffer:c1')
    tap(p,'sparCounter:c1')
    send=p.locator('#sheet [data-act="sparSend:c1"]')
    expect(send).to_be_disabled()
    p.locator('#sparVenue').select_option('away')
    expect(p.locator('.sparCompare strong')).to_have_count(1)
    p.locator('#friendlyday').select_option('10')
    expect(p.locator('.sparCompare strong')).to_have_count(2)
    layout(p,shots,'tegenvoorstel','#sheet')
    tap(p,'sparSend:c1')
    expect(p.locator('.sparOpen')).to_contain_text('In behandeling')
    tap(p,'tab:Kalender')
    tap(p,'friendly')
    expect(p.locator('#sheet .sparRow').filter(has_text='Aanvraag in behandeling')).to_have_count(1)
    tap(p,'sparDay:10')
    select_club(p,'c1')
    expect(p.locator('#sheet [data-act="addfriendly"]')).to_be_disabled()
    expect(p.locator('#sheet [data-act="sparSend"]')).to_be_disabled()
    tap(p,'sparOffer:c1')
    tap(p,'sparDrop:c1')
    tap(p,'go15:Kalender:Maand')
    tap(p,'day:10')
    tap(p,'sparDay:10')
    select_club(p,'c1')
    p.locator('#sparVenue').select_option('away')
    tap(p,'addfriendly')
    expect(p.locator('#day28 .game28')).to_contain_text('Uit')
    expect(p.locator('#day28 .game28')).to_contain_text('Oefenwedstrijd')
    assert p.reload().from_service_worker
    p.locator('.hero31 [data-act^="load:"]').click()
    data=export(p,folder/'away.gz')
    games=[f for f in data['fixtures'] if f['type']=='friendly']
    assert [(f['h'],f['a'],f['day']) for f in games]==[('c1','c0',10)]
    assert not data.get('friendlyRequests') and not data.get('invitation')
    tactics(p)
    tap(p,'sparCancel:'+games[0]['id'])
    tap(p,'sparConfirm:'+games[0]['id'])
    tap(p,'tab:Kalender')
    tap(p,'go15:Kalender:Maand')
    tap(p,'day:10')
    expect(p.locator('#day28 .game28')).to_have_count(0)
    expect(p.locator('#day28 [data-act="sparDay:10"]')).to_be_visible()
    print('Planner, locatie, aanvraag, intrekking, afzegging en offline hervatten',flush=True)

def immediate(p,folder,shots):
    view(p,folder,'opening')
    tap(p,'tab:Kalender')
    tap(p,'go15:Kalender:Maand')
    tap(p,'day:1')
    expect(p.locator('#day28 .sparCalendar49')).to_contain_text('vrije datums')
    tap(p,'day:4')
    expect(p.locator('#day28 .sparCalendar49')).to_contain_text('9 jul')
    tap(p,'sparDay:4')
    search=p.locator('#sparSearch')
    expect(p.locator('#sparClubs [data-opp="c0"]')).to_have_count(0)
    select_club(p,'c2')
    p.locator('#sparChosen button').tap()
    expect(search).to_be_focused()
    search.fill('nietbestaandeclub')
    expect(p.locator('#sparFound')).to_contain_text('Geen vrije club')
    search.fill('Portugal')
    expect(p.locator('#sparClubs')).to_contain_text('Feirense')
    search.fill('fÉiRenSe')
    expect(p.locator('#sparClubs button')).to_have_count(1)
    layout(p,shots,'clubkeuze','#sheet')
    select_club(p,'c266')
    expect(p.locator('#sheet')).to_contain_text('€ 0 vergoeding')
    expect(p.locator('#friendinfo')).to_contain_text('Feirense beslist')
    layout(p,shots,'clubbesluit','#sheet')
    tap(p,'addfriendly')
    expect(p.locator('#day28 .game28')).to_contain_text('Feirense')
    tap(p,'day:5')
    expect(p.locator('#day28 .sparCalendar49')).to_contain_text('Twee rustdagen nodig')
    tap(p,'day:7')
    tap(p,'sparDay:7')
    select_club(p,'c1')
    expect(p.locator('#sheet [data-act="addfriendly"]')).to_be_disabled()
    tap(p,'sparOffer:c1')
    tap(p,'invite:no')
    tap(p,'sparDay:7')
    select_club(p,'c1')
    tap(p,'addfriendly')
    expect(p.locator('#sheet h2')).to_have_text('Tegenvoorstel')
    expect(p.locator('.sparCompare strong')).to_have_count(1)
    expect(p.locator('#day28 .game28')).to_have_count(0)
    tap(p,'sparYes:c1')
    expect(p.locator('#day28 .game28')).to_contain_text('Feyenoord')
    tap(p,'tab:Overzicht')
    data=export(p,folder/'direct.gz')
    assert data['day']==0 and not data.get('friendlyRequests')
    assert [(f['a'],f['day']) for f in data['fixtures'] if f['type']=='friendly']==[('c266',4),('c1',8)]
    print('Zoekbare clubkeuze, directe reactie, lopend voorstel en tegenvoorstel zonder dubbele boeking',flush=True)

def reply(p,folder,shots):
    view(p,folder,'reply')
    tap(p,'tab:Kalender')
    tap(p,'agenda:actions')
    tap(p,'sparOffer:c1')
    expect(p.locator('.sparCompare strong')).to_have_count(1)
    layout(p,shots,'antwoord','#sheet')
    tap(p,'sparYes:c1')
    expect(p.locator('.entry28 [data-act="sparOffer:c1"]')).to_have_count(0)
    tap(p,'go15:Kalender:Maand')
    for day,count in [(8,0),(9,1)]:
        tap(p,'day:'+str(day))
        expect(p.locator('#day28 .game28')).to_have_count(count)
    print('Reactie vanaf de kalender en alleen de nieuwe datum ingepland',flush=True)

def invite(p,folder,shots):
    view(p,folder,'opening')
    tactics(p)
    tap(p,'sparOffer:c1')
    tap(p,'invite:yes')
    tap(p,'tab:Kalender')
    tap(p,'go15:Kalender:Maand')
    tap(p,'day:12')
    expect(p.locator('#day28 .game28')).to_contain_text('Thuis')
    expect(p.locator('#day28 .game28')).to_contain_text('Oefenwedstrijd')
    print('Uitnodiging via Tactiek aangenomen en gecontroleerd in de maand',flush=True)

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('google-chrome') or which('chromium'))
        try:
            fixtures(opt.archive,Path(temp))
            for case in (planner,reply,invite,immediate):
                with install(browser,opt.archive,touch=True) as p:
                    case(p,Path(temp),opt.shots)
        finally:
            browser.close()
