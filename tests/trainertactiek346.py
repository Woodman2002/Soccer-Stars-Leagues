"""Loopbaan → oude werkgever → concept → eenmalige opstelling → echte aftrap.

Twee kopieën van de overstap uit trainer346, op de echte dagen van het uit- en
thuisduel. De editor, de spelregels en de opgeslagen wedstrijd blijven intact.
"""
from argparse import ArgumentParser
import gzip
from hashlib import sha256
import json
from os import environ
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from unittest.mock import patch
from zipfile import ZipFile

from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,ZIP
from facilities import load,tap
from trainer346 import fixture
from mobile import Touch,center,match_record
from tactiek346 import PITCH
from terugroute49 import finish,android,snap,position,restored

FORM='Tegen Roda'


def trainer(p,w,photo):
    tap(p,'tab:Menu')
    tap(p,'go15:Trainer:')
    mine=p.locator('.coach346[data-coach32="me"]')
    expect(mine.locator('.hero32')).to_contain_text(w['teams']['c19']['boss20']['name'])
    mine.locator('[data-coach-tab346="Loopbaan"]').tap()
    expect(mine).to_have_attribute('data-tab32','Loopbaan')
    old=mine.locator('.deal32 [data-act="clubview:c23"]')
    y=position(p,old)
    photo('loopbaan')
    old.locator('img').tap()
    sheet=p.locator('#sheet[open]')
    club=sheet.locator('.dossier345[data-club="c23"]')
    expect(club.locator('.clubName345 strong')).to_have_text(w['teams']['c23']['name'])
    expect(club.locator('.coach345')).to_contain_text(w['teams']['c23']['boss20']['name'])
    photo('roda')
    club.locator('.coach345').tap()
    expect(sheet.locator('.hero32')).to_contain_text(w['teams']['c23']['boss20']['name'])
    android(p)
    expect(club).to_have_attribute('data-tab','identity')
    club.locator('[data-key="squad"]').tap()
    club.locator('.line345').first.tap()
    expect(sheet.locator('.identity344')).to_be_visible()
    android(p)
    expect(club).to_have_attribute('data-tab','squad')
    android(p)
    expect(sheet).not_to_be_visible()
    expect(mine).to_have_attribute('data-tab32','Loopbaan')
    restored(p,y)
    # Also enter via the career menu. Its employer filter must survive the dossier.
    tap(p,'go15:Trainer:Loopbaan')
    mine.locator('[data-q32="c"]').select_option('c23')
    expect(mine.locator('.deal32')).to_have_count(1)
    y=position(p,old)
    old.tap()
    expect(club).to_be_visible()
    sheet.locator('header .close').tap()
    expect(mine).to_have_attribute('data-tab32','Loopbaan')
    expect(mine.locator('[data-q32="c"]')).to_have_value('c23')
    restored(p,y)
    expect(p.locator('.bar15')).to_contain_text('FC Volendam')
    print('Loopbaan → Roda JC → opvolger en speler → terug op',y,'px',flush=True)


def team(root):
    return root.locator('.person345').evaluate_all("""xs=>xs.map(e=>[
      Number(e.dataset.act.split(':')[1]),e.querySelector('span').title])""")


def points(root):
    return root.locator('#formation [data-slot]').evaluate_all("""xs=>xs.map(e=>[
      parseFloat(e.style.left)/200,parseFloat(e.style.top)/100])""")


def profile(p,root,idx,route):
    target=root.locator(f'[data-assignment="{idx}"] .person345')

    def state():
        return (team(root),points(root),root.locator('#display345').input_value(),
                root.locator('#current31').inner_text(),
                root.evaluate("""e=>[scrollY,e.querySelector('.roll345').scrollTop,
                    e.closest('#sheet')?.scrollTop||0,e.closest('.sheetbody')?.scrollTop||0]"""))

    position(p,target)
    before=state()
    target.tap()
    name=before[0][idx][1]
    expect(p.locator('#sheetTitle49')).to_have_text(name)
    expect(p.locator('#sheet .identity344')).to_be_visible()
    if route=='club':
        p.locator('#sheet .passport344 .inlineClub345').tap()
        expect(p.locator('#sheet .dossier345')).to_have_attribute('data-club','c19')
        p.locator('#sheet .backClub345').tap()
        expect(p.locator('#sheetTitle49')).to_have_text(name)
        p.locator('#sheet .return345').tap()
    elif route=='close':
        p.locator('#sheet > header .close').tap()
    elif route=='escape':
        p.keyboard.press('Escape')
    else:
        android(p)
    finish(p)
    expect(root.locator('#display345')).to_be_visible()
    assert state()==before,(route,before,state())
    expect(root.locator('#cancel22')).to_be_enabled()
    print('Concept behouden via',route,'·',name,'· scroll',before[-1],flush=True)


def draft(p,photo):
    tap(p,'tab:Menu')
    tap(p,'go15:Tactiek:')
    root=p.locator('#app #coach22')
    root.locator('#display345').select_option('time')
    position(p,root.locator('.work345'))
    before=team(root)
    touch=Touch(p)
    row=root.locator('[data-assignment="5"] .person345 span')
    target=root.locator('#formation [data-slot="1"]')
    touch.drag(center(row),center(target))
    expect(root.locator('#hint22')).to_contain_text('op plek')
    before[1],before[5]=before[5],before[1]
    assert team(root)==before

    pos=points(root)
    disc=root.locator('#formation [data-slot="0"]')
    position(p,disc)
    x,y=center(disc)
    touch.drag((x,y),(x+18,y))
    finish(p)
    design=points(root)
    assert design[0]!=pos[0] and design[1:]==pos[1:],(pos,design)
    photo('concept')
    profile(p,root,1,'club')
    profile(p,root,len(before)-1,'android')
    root.locator('#new17').tap()
    root.locator('#formname').fill(FORM)
    expect(root.locator('#remember345')).to_be_checked()
    expect(root.locator('#start345')).not_to_be_checked()
    root.locator('#submit345').tap()
    expect(root.locator('#current31')).to_have_text(FORM)
    expect(root.locator('#cancel22')).to_be_disabled()
    return before[:5],design


def matchday(p,folder,w,f,photo):
    get=p.locator
    players,design=draft(p,photo)
    tap(p,'tab:Kalender')
    tap(p,'go15:Kalender:Maand')
    game=get('#agenda346 .game28')
    expect(game).to_have_count(1)
    assert game.get_attribute('data-act').split(':',1)[1]==f['id']
    game.tap()
    expect(get('#sheet .op37')).to_contain_text('Roda JC')
    tap(p,'prep')
    photo('voorbereiding')
    tap(p,'tactics:prep')
    root=get('#sheet #coach22')
    root.locator(f'#choices22 [data-layout="{FORM}"]').tap()
    assert team(root)[:5]==players and points(root)==design
    failures=root.evaluate(PITCH)
    assert not failures,('eenmalige opstelling', failures)
    root.locator('#display345').select_option('power')
    root.locator('#editTools17 [data-edit17=mirror]').tap()
    assert points(root)!=design
    profile(p,root,1,'close')
    profile(p,root,2,'escape')
    root.locator('#editTools17 [data-edit17=undo]').tap()
    assert points(root)==design and team(root)[:5]==players
    position(p,root.locator('.work345'))
    photo('eenmalig')
    root.locator('#once17').tap()
    expect(get('#sheet .fixture17')).to_contain_text(FORM)
    tap(p,'cplay')
    expect(get('#board')).to_be_visible()
    tap(p,'pause')
    photo('aftrap')
    tap(p,'exitlive')
    expect(get('.bar15')).to_be_visible()

    after=export(p,folder/'na.gz')
    assert after['club']==w['club'] and after['day']==f['day']
    teamdata=w['teams'][w['club']]
    roster=teamdata['roster']
    ids=[roster[i]['id'] for i,name in players]
    assert [roster[i]['name'] for i,name in players]==[name for i,name in players]
    current=after['teams'][w['club']]
    assert [x['id'] for x in current['roster']]==[x['id'] for x in roster]
    assert current.get('formation')==teamdata.get('formation')
    used=next(x for x in after['fixtures'] if x['id']==f['id'])['start17']
    assert after['formationPlayers22'][FORM]==used['ids']==ids
    saved=after['formationBook'][FORM]
    assert used['name']==FORM and used['points']==saved
    # CSS rounds its displayed percentages. The backup and the game must agree exactly.
    assert all(abs(a-b)<1e-6 for u,v in zip(saved,design) for a,b in zip(u,v))

    m=match_record(p,key='match/'+after['id'])
    assert [t['id'] for t in m['teams']]==[f['h'],f['a']]
    side=int(f['a']==w['club'])
    assert [m['teams'][side]['roster'][i]['id'] for i in m['on'][side]]==ids
    assert m['active21'][side]['points']==saved
    assert m['subs']==[0,0] and m['score']==[0,0] and m['count']==0
    for i,(x,y) in enumerate(saved):
        b=m['board'][5*side+i]
        assert b['x']==(1-x if side else x)*840 and b['y']==(1-y if side else y)*480
    print('Aftrap met vijf spelers en tien coördinaten exact volgens plan.',ids,saved,flush=True)
    assert p.reload().from_service_worker
    get('.hero31 [data-act^="load:"]').first.tap()
    tap(p,'cplay')
    expect(get('#board')).to_be_visible()
    photo('hervat')
    tap(p,'pause')
    resumed=match_record(p,key='match/'+after['id'])
    assert all(resumed[k][side]==m[k][side] for k in ('active21','on','subs'))
    print('Offline hervat met dezelfde vijf, formatie en resterende wissels.',flush=True)


def main():
    parser=ArgumentParser()
    parser.add_argument('--archive',type=Path,default=ZIP)
    parser.add_argument('--shots',type=Path)
    args=parser.parse_args()
    if args.shots:args.shots.mkdir(parents=True,exist_ok=True)
    print(sha256(args.archive.read_bytes()).hexdigest())
    with TemporaryDirectory() as work,sync_playwright() as pw:
        folder=Path(work)
        with ZipFile(args.archive) as z:
            z.extract('world/game-worker.js',folder)
        with patch.dict(environ,SSL_SITE=str(folder)):
            w=fixture(folder/'trainer.json')
        b=pw.chromium.launch(executable_path=which('chromium'))
        try:
            for width,height,home in [(390,844,'c23'),(320,568,'c19')]:
                f=next(x for x in w['fixtures'] if x['type']=='league' and x['h']==home and x['a'] in ('c19','c23'))
                w['day']=w['prepared']=f['day']
                path=folder/'wedstrijd.json.gz'
                with gzip.open(path,'wt') as out:
                    json.dump({'format':'ssl-backup-1','w':w},out)
                print(width,height,f['id'],f['h'],f['a'],flush=True)
                with install(b,args.archive,touch=True) as p:
                    p.emulate_media(reduced_motion='reduce')
                    p.set_viewport_size(dict(width=width,height=height))
                    load(p,path,'FC Volendam')
                    def photo(name):snap(p,args.shots,f'{width}-{name}')
                    trainer(p,w,photo)
                    matchday(p,folder,w,f,photo)
        finally:
            b.close()


if __name__=='__main__':main()
