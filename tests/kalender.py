"""Persoonlijke agenda, verplaatsing, meerdere rollen en herstel in een offline Pages-ZIP."""
from argparse import ArgumentParser
import json
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,ZIP,DIST
from facilities import tap,load
from beslisagenda import layout,view,SIZES

def fixtures(archive,folder):
    with ZipFile(archive) as source:
        source.extract("world/game-worker.js",folder)
    run(["node","--input-type=module","-e",r"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_competitions:T,world_deals:D,world_player_dialogue:A,world_birthdays:B}=await engine();
const write=(k,data)=>writeFileSync(process.argv[1]+'/'+k+'.json',JSON.stringify(data));
const save=(k,w)=>write(k,{format:'ssl-backup-1',w});
const w=C.createWorld('c0',123);
delete w.invitation;
const t=w.teams.c0,p=t.roster[0];
w.day=51;t.cash=8766.396;p.contract=1;
const flags={goal28:12,appearance:4,europe28:31,title28:89,adjust:true,sign28:7,buyout:true,releasePrice28:9000};
const q=D.negotiate20(w,t,p,D.proposal(w,t,p,t,3,D.fitRole(t,p)),flags);
const a=A.respond(w,t,p,t.id,'offer',A.snapshot(q,D.euros17(q.minimum*.93)),'bonus');
if(a.phase!=='counter')throw Error('Geen gesprek');
const f=w.fixtures.find(x=>x.type==='league'&&x.day===55&&[x.h,x.a].includes(t.id));
T.moveLeague(w,f,a.until);f.postponedFor=t.id;
if(f.day!==a.until)throw Error('De gewenste datum is niet vrij.');
for(const x of w.fixtures)if(x.day<a.until)x.sc=[0,0];
w.day=w.prepared=f.day;w.perHalf=6;
const x=t.roster[1];C.health21.injury(w,x,{kind:'Spierblessure',days:7},t);
const first=w.day+C.health21.interval14(t,x,w.day).low;
write('dates',{old:f.originalDay,day:f.day,first,oldText:C.dateLabel(w,f.originalDay),newText:C.dateLabel(w,f.day),player:p.name});
save('busy',w);
const free=C.createWorld(null,123);
free.coach='nNED';
save('coach',free);
const o=free.teams.c95;
o.owner20='Consortium';const price=D.shareQuote22(free,o,51).ask;
D.payPrivate21(free,price+6500,'Loopbaan','c1');
D.tradeOwner21(free,o,51,price);
if(!free.owner21?.active)throw Error('Geen eigenaar');
save('owner',free);
const birthday=C.createWorld('c0',23901),b=birthday.teams.c0.roster[0];
b.birth={key:101,year:2026-b.age};B.birthdays(birthday,true);
save('birthday',birthday);
const short=structuredClone(w);short.teams.c0.roster.length=4;save('short',short);
""",str(folder)],env={**environ,"SSL_SITE":str(folder)},check=True)

def month(p,n):
    tap(p,'go15:Kalender:Maand')
    cell=p.locator('.month-grid [data-act="day:'+str(n)+'"]')
    if not cell.count():
        # Dates in this fixture differ by at most one month.
        first=int(p.locator('.month-grid [data-act^="day:"]').first.get_attribute('data-act').split(':')[1])
        arrows=p.locator('.month-top button')
        (arrows.first if n<first else arrows.last).tap()
    cell.tap()
    return p.locator('#day28')

def busy(p,folder,shots):
    view(p,folder,'busy')
    dates=json.loads((folder/'dates.json').read_text())
    tap(p,'tab:Kalender')
    expect(p.locator('.clock28')).to_contain_text('Vandaag')
    expect(p.locator('.nearCal')).to_contain_text('Morgen')
    expect(p.locator('.quick28')).to_contain_text('Vandaag')
    tap(p,'agenda:actions')
    expect(p.locator('.entry28').filter(has_text=dates['player'])).to_have_count(1)
    tap(p,'renew:0')
    expect(p.locator('#sheet')).to_contain_text(dates['player'])
    tap(p,'close')
    detail=month(p,dates['old'])
    expect(detail.locator('.game28')).to_have_count(0)
    jump=detail.locator('[data-act="day:'+str(dates['day'])+'"]').filter(has_text='verplaatst')
    expect(jump).to_contain_text(dates['newText'])
    jump.tap()
    expect(detail.locator('.game28')).to_have_count(1)
    expect(detail.locator('.game28')).to_contain_text('verplaatst van '+dates['oldText'])
    expect(detail).to_contain_text('Beoordeling na 4 competitieduels')
    expect(detail).to_contain_text('Onderhandeling')
    expect(detail).to_contain_text('Blessure')
    expect(detail.locator('[data-act="cplay"]')).to_be_visible()
    expect(detail.locator('[data-act="csim"]')).to_be_visible()
    for width,height in SIZES:
        p.set_viewport_size(dict(width=width,height=height))
        clipped=p.evaluate("""()=>[...document.querySelectorAll('html,#day28,#day28 button,#day28 summary,.clock28,.nearCal')]
          .filter(e=>e.clientWidth>0&&e.scrollWidth>e.clientWidth+1).map(e=>[e.className,e.textContent.slice(0,35),e.scrollWidth,e.clientWidth])""")
        if shots:p.screenshot(path=shots/('drukke-dag-'+str(width)+'.png'),animations='disabled')
        assert not clipped,(width,clipped)
    p.set_viewport_size(dict(width=390,height=844))
    detail=month(p,dates['first'])
    expect(detail).to_contain_text('Herstel verwacht')
    detail=month(p,dates['day'])
    tap(p,'csim')
    expect(p.locator('#sheet[open]')).to_be_visible(timeout=50000)
    tap(p,'close')
    tap(p,'tab:Overzicht')
    data=export(p,folder/'na-wedstrijd.gz')
    assert data['day']==dates['day']
    assert data['teams']['c0']['review']['day']==data['day']
    assert data['teams']['c0']['playerTalk34'][0]['until']==data['day']
    tap(p,'nextday')
    expect(p.locator('#sheet')).to_contain_text('Contract bespreken')
    tap(p,'renew:0')
    expect(p.locator('#sheet h2')).to_contain_text(dates['player'])
    print('Verplaatst duel, hersteldatum, gelijktijdige onderhandeling en beoordeling door bestuur',flush=True)

def coach(p,folder,shots):
    load(p,folder/'coach.json','Zonder club')
    tap(p,'tab:Menu')
    tap(p,'go15:Kalender:')
    expect(p.locator('.cal28 [data-act=jobs]')).to_be_visible()
    expect(p.locator('.cal28 [data-act=friendly]')).to_have_count(0)
    expect(p.locator('.rail15')).not_to_contain_text('Verjaardagen')
    expect(p.locator('.schedule28')).not_to_contain_text('Competitie-inschrijving')
    expect(p.locator('.schedule28')).to_contain_text('Bondscoach')
    tap(p,'jobs')
    expect(p.locator('.rail15')).to_contain_text('Vacatures')
    print('Vrije trainer en bondsteam zonder clubdossiers van de navigatieclub',flush=True)

def owner(p,folder,shots):
    data=json.loads((folder/'owner.json').read_text())['w']
    club=data['teams'][data['owner21']['active']]['name']
    load(p,folder/'owner.json',club)
    tap(p,'tab:Menu')
    tap(p,'go15:Kalender:')
    expect(p.locator('.cal28 [data-act=friendly]')).to_have_count(0)
    expect(p.locator('.schedule28')).to_contain_text('Eigenaar · '+club)
    expect(p.locator('.nearCal [data-act="advance"]')).to_be_visible()
    expect(p.locator('.clock28 [data-act="nextday"]')).to_be_visible()
    expect(p.locator('.clock28 [data-act="nextday"]')).to_have_text('Verder')
    print('Eigenaar zonder duel met eigen kalender en een volgende stap',flush=True)

def birthday(p,folder,shots):
    data=view(p,folder,'birthday')
    first=data['teams']['c0']['roster'][0]
    tap(p,'tab:Kalender')
    tap(p,'go15:Kalender:Verjaardagen')
    row=p.locator('[data-act^="birthday15:"]').filter(has_text=first['name'])
    expect(row).to_contain_text('1 jan')
    expect(row).to_contain_text(str(first['age']+1)+' jaar')
    expect(row).to_contain_text('seizoenspauze')
    row.tap()
    expect(p.locator('#toast')).to_contain_text('automatisch bijgewerkt')
    print('Verjaardag op 1 januari in de spelpauze',flush=True)

def short(p,folder,shots):
    view(p,folder,'short')
    tap(p,'tab:Kalender')
    tap(p,'cplay')
    expect(p.locator('#sheet')).to_contain_text('Onvoldoende spelers')
    expect(p.locator('#sheet [data-act="csim"]')).to_contain_text('Reglement toepassen')
    print('Ongeldige selectie opent de bondsuitleg met beschikbare vervolgstap',flush=True)

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('google-chrome') or which('chromium'))
        try:
            fixtures(opt.archive,Path(temp))
            for case in (busy,coach,owner,birthday,short):
                with install(browser,opt.archive,touch=True) as p:case(p,Path(temp),opt.shots)
        finally:
            browser.close()
