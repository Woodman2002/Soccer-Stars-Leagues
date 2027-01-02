"""Spelbeheer, post en voorkeuren in zes rollen, met een afzonderlijk geïmporteerde kopie."""
from argparse import ArgumentParser
from gzip import decompress
from json import loads
from os import environ
from pathlib import Path
import re
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright
from coach_upgrade import ZIP, install
from facilities import tap
from interface346 import euros
from terugroute49 import android

def imported(p,file):
    # Wacht op de nieuwe sleutel, ook wanneer dezelfde ploeg is gekozen.
    hero=p.locator('.hero31 [data-act^="load:"]')
    last=hero.get_attribute('data-act') if hero.count() else None
    with p.expect_file_chooser() as picker:
        tap(p,'import')
    picker.value.set_files(file)
    expect(hero).to_have_count(1,timeout=35000)
    if last:
        expect(hero).not_to_have_attribute('data-act',last,timeout=35000)
    key=hero.get_attribute('data-act')[5:]
    hero.tap()
    expect(p.locator('.bar15')).to_be_visible(timeout=35000)
    return key

def home(p):
    p.locator('.mast [data-act="home"]').tap()
    expect(p.locator('#saves')).to_be_visible(timeout=20000)

def manage(p):
    p.locator('.mast [data-act="manage49"]').tap()
    sheet=p.locator('#sheet[open]')
    expect(sheet.locator('#saveSize')).to_contain_text('Ongeveer',timeout=20000)
    expect(sheet.locator('#saveProtection')).not_to_have_text('Controleren…')
    return sheet


def examples(archive, folder):
    # De eigenaarsproeven gebruiken testkapitaal en de normale overname- en aanstellingsroutes.
    # Uitnodiging, bod en tellers komen uit de engine. Er wordt geen brief ingevoegd.
    with ZipFile(archive) as source:
        source.extract('world/game-worker.js',folder)
    run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {gzipSync} from 'node:zlib';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {world_career:C,world_deals:D,world_incoming:I}=await engine();
const sample=C.createWorld('c0',23901);
for(const role of ['trainer','free','owner','both','office','custom']){
 const w=role==='free'?C.createWorld(null,23901):
   role==='custom'?C.createWorld('c0',23901,['c0','c1','c2','c3']):structuredClone(sample);
 if(['owner','both','office'].includes(role)){
  const team=w.teams[role==='office'?'c95':'c0'];
  team.owner20='Consortium';
  const ask=D.shareQuote22(w,team,51).ask;
  D.payPrivate21(w,ask+6500,'Loopbaan','c1');
  D.tradeOwner21(w,team,51,ask);
  assert.equal(w.owner21.active,team.id);
  if(role==='owner'){
   const coach=D.ownerCandidates21(w,team).find(x=>!x.reason);
   D.offerOwner21(w,team,coach.id,coach.pay,coach.freedom);
   assert(w.unemployed20);
  }
  if(role==='office'){
   const buyer=w.teams.c83,p=team.roster.at(-1);
   I.submit28(w,buyer,{p,seller:team,deal:D.proposal(w,buyer,p,team,2),fee:114});
   assert.equal(I.all28(D.office42(w,team)).length,1);
  }
 }
 writeFileSync(process.argv[1]+'/'+role+'.gz',gzipSync(JSON.stringify({format:'ssl-backup-1',w})));

}
""",str(folder)],env={**environ,'SSL_SITE':str(folder)},check=True)


def world(file):
    raw=file.read_bytes()
    return loads(decompress(raw) if raw[:2]==b'\x1f\x8b' else raw)['w']


def save(p, path):
    with p.expect_download(timeout=30000) as item:
        tap(p,'exportworld')
    item.value.save_as(path)
    expect(p.locator('#saveResult')).to_contain_text('Download aangevraagd')
    expect(p.locator('#saveDate')).not_to_contain_text('Nog niet')
    return world(path)


def picture(p, shots, caption, element=None):
    if not shots:
        return
    if element:
        element.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
    expect(p.locator('#toast')).to_be_hidden(timeout=12000)
    p.screenshot(path=shots/(caption+'.png'),animations='disabled')


def badges(p,count,action=False):
    items=p.locator('#app [data-mail-count]')
    assert items.count(), 'Geen teller bij de inbox'
    label='Actie nodig' if action else 'Ongelezen dit seizoen'
    for b in items.all():
        expect(b).to_have_attribute('aria-label',label+' · '+str(count))
        expect(b).to_have_attribute('title',label)
        expect(b).to_have_text(str(count) if count else '')


def account(p, team, verify_title=True):
    sheet=p.locator('#sheet[open]')
    if not team:
        expect(p.locator('.bar15')).to_contain_text('Zonder club')
        expect(p.locator('.bar15 [data-act^="clubpage:"]')).to_have_count(0)
        expect(sheet.locator('.metrics')).to_have_count(0)
        return
    expect(p.locator('.bar15 .clubTitle49 b')).to_have_text(team['name'])
    expect(sheet.locator('.metrics .metric b')).to_have_text([euros(team['cash']),str(round(team['prestige']))])
    if verify_title:
        expect(sheet.get_by_role('heading',name=team['name'],exact=True)).to_be_visible()


def owner(p, w, folder, shots):
    # De eigenaarspagina verschijnt voordat het tweede kantoor geopend wordt.
    team=w['teams'][w['owner21']['active']]
    tap(p,'tab:Menu')
    tap(p,'go15:Eigendom:')
    expect(p.locator('.bar15')).to_contain_text('Eigenaar')
    sheet=manage(p)
    picture(p,shots,'eigenaar-'+team['id'],sheet.locator('.metrics'))
    account(p,team)
    expect(sheet.locator('#inboxCount49')).to_have_value('actions')
    tap(p,'close')
    tap(p,'office42:Transfers:Ontvangen')
    nav=p.locator('.nav15 button')
    expect(nav).to_have_text(['Eigendom','Selectie','Scout','Transfers','Geld'])
    if team['id']=='c95':
        expect(p.locator('.pages15')).to_contain_text('Leon Kaiser')
    sheet=manage(p)
    account(p,team)
    expect(sheet.locator('#inboxCount49')).to_have_value('actions')
    # De export hoort bij de hele carrière, ook vanaf het tweede kantoor.
    saved=save(p,folder/'kantoor.gz')
    assert saved['club']==w['club'] and saved['owner21']['active']==team['id']
    assert bool(saved.get('unemployed20'))==bool(w.get('unemployed20'))
    for club in {team['id'],w['club']}:
        for key in ('boss20','cash'):
            assert saved['teams'][club][key]==w['teams'][club][key],(club,key)
    tap(p,'close')
    tap(p,'tab:Selectie')
    expect(p.locator('.pages15')).to_have_attribute('data-page','Contracten')
    tap(p,'player:0:Beheer')
    expect(p.locator('#sheet')).to_contain_text(team['roster'][0]['name'])
    expect(p.locator('#sheet [data-act^="train:"],#sheet [data-act^="reorder:"],#sheet [data-act="tactics"]')).to_have_count(0)
    tap(p,'close')
    p.locator('.bar15 .post15').tap()
    expect(p.locator('#app')).to_have_attribute('data-hub','Eigendom')
    expect(p.locator('.bar15')).to_contain_text(team['name'])


def roles(p,folder,shots,cases):
    # Eén installatie. Elke carrière krijgt een nieuwe opslagplek en een eigen tellerkeuze.
    for role, title in [('free','Vrije trainer'),('owner','Eigenaar'),('office','Trainer'),
                         ('both','Eigenaar en trainer'),('custom','Eigen competitie')]:
        if role not in cases:
            continue
        p.set_viewport_size(dict(width=320 if role in ('free','both','custom') else 412,height=844))
        source=folder/(role+'.gz')
        w=world(source)
        imported(p,source)
        expect(p.locator('.bar15 .homeClub345 small')).to_have_text('S1 · 5 jul · '+('' if role=='custom' else '09:00 · ')+title)
        team=None if role=='free' else w['teams'][w['club']]
        free=bool(w.get('unemployed20'))
        if role=='custom':
            expect(p.locator('.nav15 button')).to_have_text(['Overzicht','Kalender','Competities'])
            expect(p.locator('#app [data-mail-count]')).to_have_count(0)
            sheet=manage(p)
            expect(sheet.locator('#inboxCount49,#backupNotice')).to_have_count(0)
            account(p,team)
            tap(p,'close')
        else:
            tap(p,'tab:Menu')
            expect(p.locator('.hub15 .tile15')).to_have_count(9 if free else 16)
            expect(p.locator('.hub15 [data-act="go15:Tactiek:"]')).to_have_count(0 if free else 1)
            unread=sum(1 for n in w['news'] if n['year']==w['year'] and not n.get('read'))
            badges(p,unread)
            sheet=manage(p)
            channel=sheet.locator('#inboxCount49')
            expect(channel).to_have_value('all')
            expect(sheet.locator('#backupNotice')).to_be_checked()
            account(p,team,verify_title=role!='office')
            channel.select_option('actions')
            count=int(bool(w.get('invitation')))+int(role=='office')
            badges(p,count,True)
            if role in ('free','both'):
                picture(p,shots,'keuze-'+role,channel)
            tap(p,'close')
            p.locator('.hub15 [data-act="go15:Inbox:"]').tap()
            root=p.locator('.postvak21')
            expect(root.locator('.letter14')).to_have_count(unread)
            expect(root.locator('.decision21')).to_have_count(count)
            if role=='office':
                expect(root.locator('.decision21 .office32')).to_have_text(['Eigenaar · Magdeburg','PSV'])
                expect(root.locator('.decision21 em')).to_have_text(['Reageer t/m 9 jul','Reageer t/m 16 jul'])
            tap(p,'readall')
            expect(root.locator('.read14')).to_have_count(unread)
            tap(p,'topics21')
            p.locator('#topics21 [data-act="mailbox:Actie nodig"]').tap()
            expect(root.locator('.letter14')).to_have_count(count)
            if role in ('owner','office'):
                owner(p,w,folder,shots)
            tap(p,'tab:Menu')
            badges(p,count,True)
            sheet=manage(p)
            channel.select_option('all')
            badges(p,0)
            tap(p,'close')
        print(role,title,'· rol, post, bereikbare gegevens en kantoor gecontroleerd',flush=True)
        home(p)


def handbook(p):
    topics=p.locator('#helpTopic')
    rows=[]
    for i,caption in enumerate(topics.locator('option').all_text_contents()):
        topics.select_option(index=i)
        content=p.locator('#helpBody')
        rows.append((caption,content.inner_html()))
        assert content.inner_text().strip() and content.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    assert len({body for _,body in rows})==len(rows)>=8
    return rows


def device(p):
    return p.locator('#deviceSettings .deviceButtons button').evaluate_all(
        'xs=>Object.fromEntries(xs.map(e=>[e.dataset.act,e.innerText]))')


def preferences(p,folder,shots):
    p.set_viewport_size(dict(width=390,height=844))
    p.locator('.homeTools [data-act="help"]').tap()
    guide=handbook(p)
    tap(p,'close')
    tap(p,'device')
    defaults=device(p)
    for key in ('effects','terrace','terrace','motion','sensitivity','sound'):
        tap(p,key)
    changed=device(p)
    assert changed['effects']=='Effecten uit' and changed['terrace']=='Publiek zacht'
    assert changed['sensitivity'].endswith('hoog') and changed['motion'].endswith('altijd')
    assert changed['sound']=='Geluid uit'
    tap(p,'help')
    assert guide==handbook(p) and changed==device(p)
    tap(p,'close')
    first=imported(p,folder/'trainer.gz')
    p.locator('.mast [data-act="help"]').tap()
    assert guide==handbook(p) and changed==device(p)
    tap(p,'close')
    print(len(guide),'hoofdstukken via de speelkamer, apparaatknoppen en het vraagteken komen overeen.',flush=True)

    badges(p,2)
    sheet=manage(p)
    original=save(p,folder/'origineel.gz')
    sheet.locator('#manual49>summary').tap()
    assert guide==handbook(p)
    s=sheet.locator('#careerlength')
    mode=sheet.locator('#exact')
    inbox=sheet.locator('#inboxCount49')
    remind=sheet.locator('#backupNotice')
    s.select_option('6')
    mode.select_option('exact')
    inbox.select_option('actions')
    badges(p,1,True)
    remind.uncheck()
    android(p)
    expect(sheet).not_to_be_visible()
    sheet=manage(p)
    expect(s).to_have_value('20')
    expect(mode).to_have_value('league')
    expect(inbox).to_have_value('actions')
    expect(remind).not_to_be_checked()
    assert save(p,folder/'annuleren.gz')==original
    print('Terug verwerpt de keuze voor speelduur en verslagen. Post en herinnering werken direct. De hele spelstand is gelijk.',flush=True)

    # De getallen zijn opgeslagen tijdcodes. In het menu staan alleen de werkelijke minuten.
    lengths=['6','10','16','20','25']
    reports=['fast','league','exact']
    assert s.locator('option').evaluate_all('xs=>xs.map(e=>e.value)')==lengths
    assert mode.locator('option').evaluate_all('xs=>xs.map(e=>e.value)')==reports
    for length in lengths:
        for report in reports:
            s.select_option(length)
            mode.select_option(report)
            tap(p,'setworld')
            sheet=manage(p)
            expect(s).to_have_value(length)
            expect(mode).to_have_value(report)
            expect(inbox).to_have_value('actions')
            expect(remind).not_to_be_checked()
            result=save(p,folder/'kopie.gz')
            assert result==dict(original,perHalf=int(length),followLeague=report=='league',exact=report=='exact')
        print('Duurcode',length,'· alle drie verslagkeuzes bewaard, spelgegevens verder gelijk.',flush=True)
    tap(p,'close')
    assert p.reload().from_service_worker
    expect(p.locator('.hero31 [data-act^="load:"]')).to_have_attribute('data-act','load:'+first)
    tap(p,'load:'+first)
    badges(p,1,True)
    sheet=manage(p)
    expect(s).to_have_value('25')
    expect(mode).to_have_value('exact')
    expect(remind).not_to_be_checked()
    sheet.locator('#controls49>summary').tap()
    assert device(p)==changed
    tap(p,'close')
    home(p)
    second=imported(p,folder/'kopie.gz')
    assert second!=first
    badges(p,2)
    sheet=manage(p)
    expect(inbox).to_have_value('all')
    expect(remind).to_be_checked()
    expect(sheet.locator('#saveDate')).to_contain_text('Nog niet')
    expect(s).to_have_value('25')
    expect(mode).to_have_value('exact')
    restored=save(p,folder/'hersteld.gz')
    assert restored==dict(result,id=second)
    sheet.locator('#controls49>summary').tap()
    assert device(p)==changed
    sheet.locator('#deviceDefault>summary').tap()
    tap(p,'resetDevice')
    assert device(p)==defaults
    expect(remind).to_be_checked()
    expect(inbox).to_have_value('all')
    assert save(p,folder/'standaard.gz')==restored
    tap(p,'close')
    home(p)
    p.locator('#saves summary').tap()
    tap(p,'load:'+first)
    badges(p,1,True)
    sheet=manage(p)
    expect(remind).not_to_be_checked()
    expect(inbox).to_have_value('actions')
    sheet.locator('#controls49>summary').tap()
    assert device(p)==defaults
    assert save(p,folder/'eerste.gz')==result
    tap(p,'close')
    print('Kopie heeft een eigen teller en herinnering. De apparaatkeuze volgt beide carrières. Beide volledige exports gecontroleerd.',flush=True)

    p.locator('.bar15 .post15').tap()
    tap(p,'mailbox:Actie nodig')
    invite=p.locator('.postvak21 .decision21')
    expect(invite).to_have_count(1)
    expect(invite).to_contain_text('Gil Vicente')
    expect(invite).to_contain_text('Reageer t/m 16 jul')
    invite.tap()
    tap(p,'close')
    badges(p,1,True)
    expect(invite).to_have_class(re.compile('read14'))
    picture(p,shots,'gelezen-en-open',invite)
    invite.tap()
    tap(p,'invite:no')
    badges(p,0,True)
    expect(invite).to_have_count(0)
    tap(p,'mailbox:Alles')
    tap(p,'topics21')
    tap(p,'mailbox:Wedstrijden')
    past=p.locator('.postvak21 .letter14').filter(has_text='nodigt je uit')
    expect(past).to_have_count(1)
    past.tap()
    expect(sheet.locator('[data-act^="invite:"],[data-act^="sparCounter:"]')).to_have_count(0)
    tap(p,'close')
    badges(p,0,True)
    print('Dezelfde uitnodiging telt na lezen eenmaal. Na afwijzing blijft de brief zonder herhaalbare actie.',flush=True)


if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    cases=['free','owner','office','both','custom','trainer']
    args.add_argument('--cases',nargs='+',choices=cases,default=cases)
    opt=args.parse_args()
    if opt.shots:
        opt.shots.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory() as td,sync_playwright() as pw:
        folder=Path(td)
        examples(opt.archive,folder)
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            with install(browser,opt.archive,touch=True) as p:
                p.emulate_media(reduced_motion='reduce')
                p.set_default_timeout(30000)
                roles(p,folder,opt.shots,opt.cases)
                if 'trainer' in opt.cases:
                    preferences(p,folder,opt.shots)
        finally:
            browser.close()
