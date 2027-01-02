"""Maak aanvullende mobiele beelden uit één echte, lokaal geïnstalleerde Pages-ZIP.
SSL_BEELDEN=../scratch/controle327/vrijgave8 python3 -B tests/aanvulling334.py
Geef eventueel een of meer groepsnamen op. Alleen de PNG's gaan naar de uitvoermap.
"""
import json
from argparse import ArgumentParser
from contextlib import chdir
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run as invoke
from tempfile import TemporaryDirectory
from unittest.mock import patch
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright
import coach_upgrade
from browser import ROOT, DIST, ZIP
from facilities import load, tap
from mobile import seed_next_draw
from voorstel import role, start
from rodastart49 import act
from videos49 import step


def picture(p, name, anchor=None, *, block='center'):
    """Wacht op de normale interface. Verberg of wijzig geen onderdeel voor het beeld."""
    expect(p.locator('#toast')).to_be_hidden(timeout=12000)
    p.evaluate('document.fonts.ready')
    if anchor is not None:
        anchor.evaluate('(e,b)=>e.scrollIntoView({block:b,behavior:"instant"})',block)
        expect(anchor).to_be_in_viewport()
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    path=folder/('gids'+name+'.png')
    p.screenshot(path=path,animations='disabled')
    assert sum(x.stat().st_size for x in folder.glob('gids*.png'))<10_000_000
    print(path.name,flush=True)


def imported(p,raw):
    w=json.loads(raw)['w']
    load(p,dict(name='schermgids.json',mimeType='application/json',buffer=raw),w['teams'][w['club']]['name'])
    p.set_default_timeout(30000)
    return w


def scenario(work, setup):
    """Maak een korte testsituatie met dezelfde rekenkern als de geïnstalleerde ZIP."""
    with ZipFile(ZIP) as archive:
        archive.extract('world/game-worker.js',work)
    js="""
import {engine} from './tests/bundle.mjs';
import {oudeBeginstand} from './tests/beginstand.mjs';
import assert from 'node:assert/strict';
const {world_career:C,world_market:M,world_deals:D}=await engine();
""" + setup + """
process.stdout.write(JSON.stringify({format:'ssl-backup-1',w}));
"""
    return invoke(['node','--input-type=module','-e',js],env={**environ,'SSL_SITE':str(work)},
                  stdout=-1,check=True).stdout


def trainer(p, work):
    # Dezelfde clubkeuze, jeugdlichting en handtekening als trainersstart49 en jeugdstart49.
    expect(p.locator('[data-act="setup:career"]:visible').first).to_be_visible()
    picture(p,'Start')
    tap(p,'setup:career')
    p.locator('#sheet [data-act^="pickleague:"]').filter(has_text='Nederland').tap()
    p.locator('#sheet [data-act^="pickdivision:"]').nth(2).tap()
    tap(p,'pickteam:c23')
    seed_next_draw(p,23901)
    tap(p,'previewClub')
    intro=p.locator('#sheet .challengeBrief')
    expect(intro).to_contain_text('Reservebank')
    picture(p,'Clubintro',intro)
    tap(p,'newcareer')
    expect(p.locator('.ctStart .challengeBrief')).to_contain_text('Roda JC')
    p.locator('.coachAutograph49').tap()
    expect(p.locator('#showMarks49')).to_be_checked()
    tap(p,'ct34:sign:c23')
    marks=p.locator('.coachSigned49')
    expect(marks).to_contain_text('Hoofdtrainer')
    expect(marks).to_contain_text('Voorzitter')
    picture(p,'Ondertekening',marks)
    tap(p,'close')
    if p.locator('[data-act=guideSkip]:visible').count():
        tap(p,'guideSkip')
    tap(p,'tab:Menu')
    p.locator('#route49').fill('trainen')
    expect(p.locator('[data-act=training49]:visible').first).to_be_visible()
    picture(p,'Menu')
    tap(p,'training49')
    expect(p.locator('#sheet')).to_contain_text('vier weken')
    tap(p,'close')
    tap(p,'tab:Menu')
    p.locator('#route49').fill('')
    tap(p,'go15:Trainer:')
    root=p.locator('.staff32[data-coach32="me"]')
    expect(root.locator('.coachNumbers49 b')).to_have_count(6)
    root.locator('[data-bio32="Kwaliteit"]').tap()
    expect(root).to_contain_text('Persoonlijkheid')
    picture(p,'Trainer',root.locator('.grade32').first,block='start')
    tap(p,'tab:Menu')
    tap(p,'go15:Bestuur:')
    goal=p.locator('.goalBasis49')
    goal.locator('summary').tap()
    expect(goal).to_contain_text('clubprestige')
    picture(p,'Doel',goal)
    for day in (0,1):
        role(p,'Scout','Jeugd')
        own=p.locator('.hub29').first
        if not day:
            expect(own).to_contain_text('Morgen, 6 juli')
            picture(p,'Jeugd',own.locator('h2').first)
            tap(p,'tab:Overzicht')
            act(p,'nextday')
        else:
            expect(own).to_contain_text('1 speler in de eerste lichting.')
            player=own.locator('[data-act^="academy14:inspect:"]').first
            expect(player).to_contain_text('Mees de Bruijn')
            picture(p,'Lichting',player)
            player.tap()
            expect(p.locator('#sheet')).to_contain_text('Eerste profcontract')
            picture(p,'Prof')


def vacatures(p, work):
    tap(p,'setup:career')
    seed_next_draw(p,15)
    tap(p,'newavailable')
    tap(p,'go15:Trainer:Vacatures')
    vacancy=p.locator('.coachVacancy49').filter(has=p.locator('[data-act="ct34:apply:c200"]'))
    expect(vacancy.locator('summary img')).to_be_visible()
    club=vacancy.locator('summary b').inner_text()
    vacancy.locator('summary').tap()
    picture(p,'Vacature',vacancy)
    tap(p,'ct34:apply:c200')
    expect(p.locator('#sheet h2')).to_have_text(club)
    picture(p,'Sollicitatie')
    tap(p,'ct34:send:c200')
    expect(p.locator('.coachDialogue')).to_contain_text('In behandeling')


def spelers(p, work):
    start(p)
    tap(p,'tab:Selectie')
    tap(p,'player:0')
    sheet=p.locator('#sheet[open]')
    expect(sheet).to_contain_text('Hoe ver glijdt')
    picture(p,'Kaart')
    explanation=sheet.locator('.reach12')
    expect(explanation).to_contain_text('Bedenktijd per beurt')
    picture(p,'Glijden',explanation)
    tap(p,'close')
    role(p,'Selectie','Contracten')
    tap(p,'renew:0')
    pay=p.locator('#weekly17')
    sign=p.locator('#sign28')
    p.locator('#roleRoom17 summary').tap()
    expect(p.locator('#roleRoom17 p')).to_be_visible()
    picture(p,'Rol',p.locator('#roleRoom17'))
    p.locator('#roleRoom17 summary').tap()
    pay.fill('10500')
    sign.fill('7000')
    p.locator('.terms28 summary').tap()
    p.locator('[data-clause20="goal28"]').check()
    p.locator('[data-bonus34="goal28"]').fill('12000')
    p.locator('#talkJump').tap()
    p.select_option('#argument34','bonus')
    tap(p,'playerTalk34:offer')
    diff=p.locator('.offerDiff')
    expect(diff).to_contain_text('Je bood')
    picture(p,'Tegenbod',diff)
    tap(p,'playerTalk34:copy')
    tap(p,'playerTalk34:offer')
    accept=p.locator('[data-act^="signrenew:"]')
    expect(accept).to_be_enabled()
    expect(accept).to_contain_text('Bindend')
    picture(p,'Verlenging',accept)
    tap(p,'close')
    role(p,'Selectie','Kleedkamer')
    p.locator('.sqLink[data-act^="talk20:"]').first.tap()
    p.locator('[data-act$=":time"]:visible').first.tap()
    p.locator('[data-act*=":minutes34:"]').tap()
    p.locator('[data-act*=":counter34:"]').tap()
    expect(p.locator('.choice34')).to_contain_text('Ik beloof het')
    picture(p,'Belofte',p.locator('.choice34'))

def bedragen(p, work):
    from betalingscontrole49 import advance_today,open_player
    open_player(p)
    p.set_viewport_size(dict(width=360,height=780))
    p.locator('#amount').fill('261000')
    p.select_option('#resale','20')
    step(p,'contract')
    p.select_option('#pact49','minutes')
    expect(p.locator('#pactInfo49')).to_contain_text('drie beschikbare duels')
    picture(p,'Afspraak',p.locator('#pactInfo49'))
    p.select_option('#pact49','')
    expect(p.locator('#pact49')).to_have_value('')
    p.locator('#sign28').fill('3000')
    p.locator('.terms28 summary').tap()
    p.locator('[data-clause20="split"]').check()
    p.locator('[data-clause20="goal28"]').check()
    p.locator('[data-bonus34="goal28"]').fill('1234')
    p.locator('#ask17').tap()
    p.locator('#weekly17').fill('727')
    step(p,'talk')
    tap(p,'playerTalk34:offer')
    dialogue=p.locator('#dialogue34')
    expect(dialogue).to_contain_text('Persoonlijk akkoord')
    picture(p,'Akkoord',dialogue)
    p.locator('#reviewTerms').tap()
    cost=p.locator('#costpreview')
    expect(cost).to_contain_text('134.000')
    expect(cost).to_contain_text('130.000')
    picture(p,'Termijnen',cost)
    p.locator('#today14').check()
    confirm=p.locator('[data-act^="makebid:"]')
    expect(confirm).to_be_enabled()
    picture(p,'Binden',confirm)
    confirm.tap()
    expect(p.locator('#sheet')).to_be_hidden()
    advance_today(p,'Wout Kuipers')
    tap(p,'tab:Selectie')
    expect(p.locator('.line345[data-person345="pxygpb8-6"]')).to_contain_text('Wout Kuipers')


def ontvangen(p, work):
    from huurvoorstel49 import fixture
    w=imported(p,fixture(False))
    q,=w['rentRequests49']
    name=next(x['name'] for x in w['teams'][q['owner']]['roster'] if x['id']==q['id'])
    button='rentRequest49:'+':'.join(map(str,(q['owner'],q['buyer'],q['id'],q['year'],q['day'])))
    tap(p,'go15:Inbox:')
    tap(p,'topics21')
    tap(p,'mailbox:Actie nodig')
    letter=p.locator('.letters14 .decision21').filter(has_text=name)
    expect(letter).to_have_count(1)
    letter.tap()
    tap(p,button)
    panel=p.locator('#sheet .rentRequest49')
    expect(panel).to_contain_text('PSV')
    expect(panel).to_contain_text(name)
    expect(panel).to_contain_text('Beloofde speeltijd')
    picture(p,'Ontvangen')
    tap(p,'close')
    tap(p,'tab:Kalender')
    tap(p,'go15:Kalender:Maand')
    tap(p,'day:'+str(q['until']))
    view=p.locator('#day28 [data-act="'+button+'"]')
    expect(view).to_have_count(1)
    view.tap()
    expect(panel).to_contain_text(name)


def bedenktijd(p, work):
    from huurbedenktijd49 import fixture
    w=imported(p,fixture())
    role(p,'Transfers','Markt')
    ref='c239:p1hc5jsr-8'
    name=next(x['name'] for x in w['teams']['c239']['roster'] if x['id']=='p1hc5jsr-8')
    p.locator('#markettext').fill(name)
    tap(p,'findmarket')
    tap(p,'bid:'+ref)
    step(p,'loan')
    p.select_option('#buyoption','no')
    p.select_option('#loanshare','0.5')
    expect(p.locator('#refundHint49')).to_be_visible()
    picture(p,'Huurvoorwaarden',p.locator('#refundHint49'))
    tap(p,'borrow:'+ref)
    expect(p.locator('#sheet')).to_be_hidden()
    tap(p,'go15:Transfers:Huur')
    tap(p,'waitRent49:c49:'+ref+':1:0')
    panel=p.locator('#sheet .reviewSale49')
    for term in ('170.000','50%','Geldig tot en met 12 jul','niets betaald of gereserveerd'):
        expect(panel).to_contain_text(term)
    picture(p,'Wachten')


def clubpost(p, work):
    from partnerantwoord49 import fixture
    imported(p,fixture())
    tap(p,'go15:Inbox:')
    tap(p,'topics21')
    tap(p,'mailbox:Actie nodig')
    letter=p.locator('.letters14 .decision21').filter(has_text='De Graafschap')
    expect(letter).to_have_count(1)
    picture(p,'Inbox',letter)
    letter.tap()
    expect(p.locator('#sheet')).to_contain_text('12 jul')
    picture(p,'Brief')
    tap(p,'go15:Transfers:Clubrelaties')
    tap(p,'clubpair49:c24')
    panel=p.locator('#sheet .pairCard49')
    expect(panel).to_contain_text('Voorstel ontvangen')
    tap(p,'pairact49:c24:accept')
    expect(panel).to_contain_text('Samenwerking t/m seizoen 2')
    tap(p,'pairact49:c24:end')
    picture(p,'Stop')
    tap(p,'pairact49:c24:end')
    expect(panel).to_contain_text('Geen samenwerking')
    expect(panel.locator('[data-act^="pairact49:"]')).to_have_count(0)
    picture(p,'Herstel')


def verlengen(p, work):
    # Zoals clubpartners49.test.mjs. De kalender wordt voor deze proef naar S2 gezet.
    imported(p,scenario(work,"""
const w=C.createWorld('c0',23901),B=M.partners49;
assert.ok(B.act(w,'c36','propose').ok);
B.day(w);w.day=1;B.day(w);
assert.ok(B.view(w,'c36').active);
w.year=2;w.day=0;
assert.ok(B.view(w,'c36').actions.includes('renew'));
"""))
    role(p,'Transfers','Clubrelaties')
    tap(p,'clubpair49:c36')
    panel=p.locator('#sheet .pairCard49')
    expect(panel).to_contain_text('Verlenging voorstellen')
    picture(p,'Door')
    tap(p,'pairact49:c36:renew')
    expect(panel).to_contain_text('tot en met seizoen 3')
    expect(panel).to_contain_text('blijft geldig tot en met seizoen 2')
    picture(p,'Vervolg')


def voorbehoud(p, work):
    # De kas en twee biedingen uit eerstverkopen49.py vóór de mogelijke verkoop.
    imported(p,scenario(work,"""
const w=oudeBeginstand(123),{c0:b,c1:s}=w.teams,p=s.roster.at(-1),q=b.roster[5];
b.cash=14000;s.cash=1000;
assert.ok(M.offer(w,s.id,p.id,2700));
const r={checkSale49:true};
assert.equal(D.aiDeal(w,s,q,b,2200,0,{},2200,null,r),null);
M.awaitSale49(w,s,{seller:b,p:q,fee:2200,deal:r.draft49});
"""))
    role(p,'Transfers','Ontvangen')
    card=p.locator('section.panel:has(#incomingShare49)')
    expect(card).to_contain_text('Bod onder voorbehoud')
    expect(card.locator('[data-act=acceptincoming]')).to_be_disabled()
    expect(card.locator('#netBid14')).to_contain_text('De koper kan nu nog niet betalen')
    picture(p,'Voorbehoud',card.locator('#netBid14'))
    tap(p,'declineincoming')
    expect(card).to_have_count(0)


def geld(p, work):
    from kalendergeld49 import fixture
    fixture(ZIP,work)
    load(p,work/'kalendergeld.json','Feyenoord')
    tap(p,'tab:Kalender')
    tap(p,'go15:Kalender:Maand')
    tap(p,'day:1')
    row=p.locator('#day28 .entry28.money').filter(has_text='Transfertermijn')
    expect(row).to_contain_text('800.000')
    picture(p,'Overboeking',row)
    for _ in range(5):
        p.locator('.month-top [aria-label="Volgende maand"]').tap()
    tap(p,'day:172')
    bank=p.locator('#day28 .entry28.money').filter(has_text='Feyenoord → bank')
    expect(bank).to_contain_text('5.500 leenrente')
    picture(p,'Bankdag',bank)
    bank.locator('[data-act="go15:Geld:Overzicht"]').tap()
    p.get_by_role('button',name='Jaarplan, sponsors en publiek',exact=True).tap()
    details=p.locator('#planCash42 details').filter(has_text='Betaalkalender')
    details.locator('summary').first.tap()
    expect(details.locator('.payItem49')).to_have_count(4)
    picture(p,'Betalen',details.locator('.payItem49').nth(1))


def oefenduel(p, work):
    from oefenplanner import fixtures, select_club
    fixtures(ZIP,work)
    load(p,work/'opening.json')
    tap(p,'tab:Kalender')
    tap(p,'go15:Kalender:Maand')
    tap(p,'day:4')
    card=p.locator('#day28 .sparCalendar49')
    expect(card).to_contain_text('9 jul')
    picture(p,'Oefendag',card)
    tap(p,'sparDay:4')
    p.locator('#sparSearch').fill('Feirense')
    expect(p.locator('#sparClubs button')).to_have_count(1)
    select_club(p,'c266')
    expect(p.locator('#friendinfo')).to_contain_text('Feirense beslist')
    picture(p,'Oefenclub',p.locator('#friendinfo'))
    tap(p,'addfriendly')
    expect(p.locator('#day28 .game28')).to_contain_text('Feirense')


def veld(p, work):
    start(p)
    tap(p,'tab:Transfers')
    tap(p,'dealview:buy')
    for card in p.locator('.offer16[data-act^="bid:"]:visible').all():
        card.tap()
        if p.locator('#skip17').count() and p.locator('[data-bid-step=loan]').count():
            break
        tap(p,'close')
    step(p,'compare')
    trial=p.locator('[data-act^="trial:"]')
    trial.tap()
    expect(p.locator('#drillboard')).to_be_visible()
    picture(p,'Proefveld',p.locator('#drillboard'))
    p.locator('.trialBack49').tap()
    expect(p.locator('[data-bid-page=compare]')).to_be_visible()


def wedstrijd(p, work):
    tap(p,'setup:local')
    expect(p.locator('#dueltype')).to_have_value('match')
    tap(p,'newfree')
    expect(p.locator('#board')).to_be_visible()
    picture(p,'Wedstrijd')
    tap(p,'pause')
    tap(p,'opplive')
    expect(p.locator('.reportShape17 > div > b:first-child')).to_have_count(2)
    picture(p,'Tactiek')
    tap(p,'close')
    tap(p,'plan21')
    expect(p.locator('#plan21')).to_contain_text('De klok loopt door')
    picture(p,'Opstelling')


def run(groups):
    global folder
    folder=Path(environ['SSL_BEELDEN']).resolve()
    assert DIST.resolve() not in (folder,*folder.parents)
    folder.mkdir(exist_ok=True,parents=True)
    if environ.get('SSL_SITE'):
        raise ValueError('Gebruik de Pages-ZIP zonder SSL_SITE.')
    with TemporaryDirectory() as temp, sync_playwright() as pw:
        work=Path(temp)
        # Ook het interne meetprogramma tests/bundle.mjs krijgt een eigen
        # tijdelijke werkmap. Alleen tests en de bundellijst worden gelezen.
        (work/'dist').mkdir()
        (work/'tests').symlink_to(ROOT/'tests',target_is_directory=True)
        (work/'src').symlink_to(ROOT/'src',target_is_directory=True)
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            # install() gebruikt normaliter DIST als oudermap voor de tijdelijke
            # installatie. Bewaar ook het uitpakken volledig buiten de spelmap.
            with chdir(work),patch.object(coach_upgrade,'DIST',work):
                for name in groups:
                    print('Groep',name,flush=True)
                    with coach_upgrade.install(browser,ZIP,touch=True) as page:
                        page.set_viewport_size(dict(width=360,height=780))
                        page.emulate_media(reduced_motion='reduce')
                        page.set_default_timeout(30000)
                        GROUPS[name](page,work)
        finally:
            browser.close()


GROUPS={fn.__name__:fn for fn in (trainer,vacatures,spelers,bedragen,voorbehoud,ontvangen,
                                  bedenktijd,clubpost,verlengen,geld,oefenduel,veld,wedstrijd)}


if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('groepen',nargs='*',help=', '.join(GROUPS))
    opt=args.parse_args()
    if any(n not in GROUPS for n in opt.groepen):
        args.error('Onbekende groep')
    run(opt.groepen or GROUPS)

