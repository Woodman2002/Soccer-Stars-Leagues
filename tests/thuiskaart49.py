"""Beslissingen en het eerstvolgende duel vanuit de offline Pages-export."""
from argparse import ArgumentParser
import json
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP,DIST,export
from facilities import tap,load
from mobile import seed_next_draw
from beslisagenda import layout,back


def prepare(archive,folder):
    with ZipFile(archive) as source:
        source.extract("world/game-worker.js",folder)
    run(["node","--input-type=module","-e",r"""
import {engine} from './tests/bundle.mjs';
import {oudeBeginstand} from './tests/beginstand.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_deals:D}=await engine();
const office=oudeBeginstand(23901),t=office.teams.c95;
t.owner20='Consortium';
const price=D.shareQuote22(office,t,51).ask;
D.payPrivate21(office,price+6500,'Loopbaan','c1');
D.tradeOwner21(office,t,51,price);
if(office.owner21.active!==t.id||office.unemployed20)throw Error('Geen dubbelrol');
// Place one existing owner fixture on the controlled test day, leaving the
// manager's unplayed match and outstanding invitation at the other club.
office.invitation.away=true;
const game=office.fixtures.find(x=>x.type==='league'&&[x.h,x.a].includes(t.id));
game.day=office.prepared=office.day;
if(C.ownPending(office)!==game)throw Error('Geen eigenaarswedstrijd');
writeFileSync(process.argv[1]+'/twee.json',JSON.stringify({format:'ssl-backup-1',w:office}));
const w=oudeBeginstand(23901);
if(!C.answerFriendly(w,true))throw Error('Geen oefenduel ingepland');
const f=w.fixtures.find(x=>x.type==='friendly'&&[x.h,x.a].includes(w.club));
w.day=w.prepared=f.day;
if(C.ownPending(w)!==f)throw Error('Verkeerd duel');
writeFileSync(process.argv[1]+'/duel.json',JSON.stringify({format:'ssl-backup-1',w}));
""",str(folder)],env={**environ,"SSL_SITE":str(folder)},check=True)
    return folder/'duel.json'


def settle(p):
    p.set_viewport_size(dict(width=390,height=844))
    p.emulate_media(reduced_motion='reduce')
    p.set_default_timeout(30000)


def capture(p,shots,name):
    expect(p.locator('#toast')).to_be_hidden()
    p.evaluate('window.scrollTo(0,0)')
    scope='.turnDesk,.upcoming21,.pulse31,.bar15'
    layout(p,shots,name,scope)


def first(p,shots,folder):
    settle(p)
    get=p.locator
    tap(p,'setup:career')
    get('#sheet [data-act^="pickleague:"]').filter(has_text='Nederland').tap()
    get('#sheet [data-act^="pickdivision:"]').first.tap()
    tap(p,'pickteam:c0')
    seed_next_draw(p,23901)
    tap(p,'newcareer')
    expect(get('[data-act="ct34:sign:c0"]')).to_be_visible(timeout=90000)
    tap(p,'ct34:sign:c0')
    invite=get('.turnDesk .invitation49')
    expect(invite).to_have_count(1)
    expect(get('.bar15')).to_contain_text('Trainer')
    offered=get('.inviteClub49').inner_text()
    expect(get('.upcoming21 .ticket-date')).to_contain_text('Competitie')
    original=get('.upcoming21 .fixture-pair').inner_text()
    for part in ('Thuis op','geen kaartverkoop','Reageer t/m'):
        assert part in offered,offered
    expect(get('[data-act=advance],[data-act^="arrive:"]')).to_have_count(0)
    expect(get('[data-act=nextday]')).to_have_count(1)
    expect(get('.todayActions [data-act=nextday]')).to_be_visible()
    expect(get('.todayActions [data-act=nextday]')).to_have_text('Verder')
    clock=get('.todayActions [data-act=clock346]')
    expect(clock).to_be_visible()
    status=get('.bar15 .homeClub345 small').text_content()
    time=clock.text_content()
    assert time in status
    clock.tap()
    expect(get('#sheet .wait346')).to_be_visible()
    expect(get('#sheet .wait346 header span')).to_contain_text('Vandaag · ')
    expect(get('#sheet .wait346 header b')).to_have_text(time)
    get('#sheet .wait346 [data-act=close]').tap()
    expect(get('.bar15 .homeClub345 small')).to_have_text(status)
    expect(clock).to_have_text(time)
    capture(p,shots,'voorstel')
    tap(p,'guideSkip')
    expect(get('.careerGuide')).to_have_count(0)
    expect(invite).to_be_in_viewport()
    assert get('.inviteClub49').inner_text()==offered
    read=export(p,folder/'voor.gz')
    reply=read['invitation']
    target=read['teams'][reply['club']]['name']
    assert target in offered
    tap(p,'sparCounter:'+reply['club'])
    expect(get('#sheet')).to_contain_text('Tegenvoorstel')
    tap(p,'close')
    expect(get('.inviteClub49')).to_be_visible()
    tap(p,'invite:no')
    expect(invite).to_have_count(0)
    assert get('.upcoming21 .fixture-pair').inner_text()==original
    capture(p,shots,'zonder-voorstel')
    tap(p,'opposition')
    expect(get('#sheet')).to_be_visible()
    tap(p,'close')
    get('.pulse31 [data-act="go15:Geld:Overzicht"]').tap()
    expect(get('.head15')).to_contain_text('Financiën')
    back(p)
    expect(get('.upcoming21')).to_be_visible()
    get('.bar15 .post15').tap()
    expect(get('.head15')).to_contain_text('Inbox')
    back(p)
    expect(get('.upcoming21')).to_be_visible()
    after=export(p,folder/'na.gz')
    assert not after.get('invitation') and after['day']==read['day']
    assert after['club']==read['club'] and read['teams']['c0']['cash']==after['teams']['c0']['cash']
    assert read['fixtures']==after['fixtures']
    print('Voorstel, tegenvoorstel, sluiten, afwijzen, zelfde wedstrijd, analyse, clubkas en inbox',flush=True)


def ownership(p,shots,save):
    settle(p)
    load(p,save)
    world=json.loads(save.read_text())['w']
    owner=world['teams'][world['owner21']['active']]['name']
    target=p.locator('.turnDesk [data-act="seeMatch"]')
    expect(target).to_contain_text('Eigenaar')
    expect(target).to_contain_text(owner)
    expect(p.locator('.turnDesk .invitation49')).to_contain_text('Trainer · PSV')
    expect(p.locator('.turnDesk .invitation49')).to_contain_text('Uit op')
    expect(p.locator('.turnDesk .deadline49')).to_be_visible()
    expect(p.locator('.pulse31 h2')).to_contain_text('PSV · Trainer')
    expect(p.locator('.matchDay49')).to_contain_text(owner)
    expect(p.locator('.matchDay49 [data-act=prep]')).to_have_count(0)
    expect(p.locator('.matchDay49 [data-act=cplay]')).to_have_text('Live kijken')
    capture(p,shots,'twee-rollen')
    target.tap()
    expect(p.locator('.matchDay49 [data-act=cplay]')).to_be_focused()
    print('Wedstrijd als eigenaar, voorstel als trainer bij de andere club',flush=True)


def today(p,shots,save):
    settle(p)
    load(p,save)
    expect(p.locator('.matchDay49')).to_contain_text('Vandaag')
    expect(p.locator('.matchDay49')).to_contain_text('FC Twente')
    expect(p.locator('.dayChoices [data-act=csim]')).to_be_visible()
    expect(p.locator('.dayChoices [data-act=cplay]')).to_be_visible()
    expect(p.locator('.todayActions')).to_have_count(0)
    expect(p.locator('[data-act=nextday],[data-act=clock346],[data-act=advance],[data-act^="arrive:"]')).to_have_count(0)
    expect(p.locator('.invitation49')).to_have_count(0)
    capture(p,shots,'vandaag')
    tap(p,'prep')
    expect(p.locator('#sheet')).to_be_visible()
    print('Bestaande carrière, eerder aangenomen oefenduel en voorbereiding',flush=True)


if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('--zip',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(parents=True,exist_ok=True)
    expect.set_options(timeout=60000)
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        folder=Path(temp)
        save=prepare(opt.zip,folder)
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            for name in ['twee-rollen','voorstel','vandaag']:
                with install(browser,opt.zip,touch=True) as page:
                    try:
                        if name=='twee-rollen':ownership(page,opt.shots,folder/'twee.json')
                        elif name=='voorstel':first(page,opt.shots,folder)
                        else:today(page,opt.shots,save)
                    except Exception:
                        if opt.shots:page.screenshot(path=opt.shots/(name+'-fout.png'))
                        raise
        finally:browser.close()

