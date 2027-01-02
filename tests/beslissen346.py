"""Beslissingen op het startscherm, uitsluitend via de offline Pages-ZIP.

Voor alle gevallen, draai python3 tests/beslissen346.py --archive spel.zip.
Voeg eventueel --images map en de gewenste scenario's toe, bijvoorbeeld
spoed partner bestuur. De spelcode verwerkt de aanvragen op ingestelde dagen.
Het samenlopen en de kasnood zijn scenario's, geen frequentiemeting.
"""
from argparse import ArgumentParser
import gzip
from io import BytesIO
from hashlib import sha256
import json
from os import environ
from pathlib import Path
from shutil import which
from subprocess import check_output
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from playwright.sync_api import sync_playwright, expect
from coach_upgrade import install, export, ZIP
from facilities import tap, load
from mandaat346 import prepare as coach_fixture
from media44 import choose as decide_media
from beslisagenda import metric


def fixture(archive, folder, key):
    if key=='werkloos':
        coach_fixture(archive,folder,['voorcontract'])
        return (folder/'voorcontract.json.gz').read_bytes()
    with ZipFile(archive) as source:
        source.extract('world/game-worker.js',folder)
    return check_output(['node','--input-type=module','-e',r"""
import {engine} from './tests/bundle.mjs';
import {oudeBeginstand} from './tests/beginstand.mjs';
import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';
const {world_career:C,world_deals:D,world_incoming:I,world_market:M,
       world_player_dialogue:A,world_coach_finance:Fin,world_finance:F}=await engine();
function buy(w,t,pct=51){
 t.owner20='Consortium';
 const price=D.shareQuote22(w,t,pct).ask;
 D.payPrivate21(w,price+6500,'Loopbaan',w.club);
 D.tradeOwner21(w,t,pct,price);
 assert.equal(w.owner21.portfolio[t.id].pct,pct);
}
const key=process.argv[1];
function save(w){
 process.stdout.write(gzipSync(JSON.stringify({format:'ssl-backup-1',w}),{level:1}));
}
if(key==='bestuur'){
 save(C.createWorld('c0',23901));
}else if(key==='uitstel'){
 const w=C.createWorld('c4',7),r=D.askChair21(w,'mandate');
 assert.equal(r.answer,'Uitgesteld');
 assert.equal(w.invitation.until,r.due);
 w.day=w.prepared=r.due-1;
 save(w);
}else if(['overleg','wissel','gekocht'].includes(key)){
 const w=C.createWorld('c0',23901),t=w.teams.c0,o=w.teams.c13;
 if(key==='overleg'){
  buy(w,o);
  w.day=w.prepared=8;
  D.day20(w);
  assert.equal(o.policy21.ask,'youth');
  assert.ok(o.policy21.request);
  assert.equal(D.askChair21(w,'wages').answer,'Tegenvoorstel');
  D.checkChair21(w,{trust:25,played:3});
  assert.equal(w.private21.invite.topic,'review');
 }
 assert.equal(D.askChair21(w,'mandate').answer,'Tegenvoorstel');
 if(key==='gekocht')buy(w,t);
 if(key==='wissel'){
  w.day=w.prepared=2;
  D.board20(w,t,'Bestuurswissel');
  assert.notEqual(w.private21.talks[0].chair,t.board20.name);
 }
 save(w);
}else if(key==='spoed'||key==='partner'){
 // Concurrent trainer and shareholder work. The two genuine bids expire
 // together, without having to rewrite their deadlines. The friendly is
 // made urgent as well. Payment arrears trigger a chair invitation.
 const w=C.createWorld('c4',23901),o=w.teams.c13,t=w.teams.c4;
 const b=w.teams.c8,p=t.roster.find(a=>a.id==='pj2o5op-8');
 buy(w,o);
 const news=M.partners49.day(w);
 assert(news.some(x=>x.office32===o.id&&x.msg.includes('De Graafschap')));
 function bid(seller,p,buyer,day,fee=205){
  w.day=day;
  const deal=D.aiDeal(w,buyer,p,seller,fee,0,{split:false},fee);assert.ok(deal);
  I.submit28(w,buyer,{seller,p,fee,deal});
 }
 bid(o,o.roster.find(x=>x.id==='p1e9dgaf-8'),w.teams.c0,0);
 bid(t,p,b,4);
 assert.deepEqual(I.both42(w).map(x=>[x.name,x.buyer,x.owner,x.until]),
  [['Teun Bos','c8','c4',7],['Ruben Brouwer','c0','c13',7]]);
 assert.equal(w.invitation.club,o.id);
 w.invitation.until=w.day=w.prepared=7;
 t.cash=-1;t.playerDue11=100;
 D.checkChair21(w,{trust:32,played:1});
 assert.equal(w.private21.invite.topic,'deficit');
 assert.ok(C.calendarReplies(w).some(x=>x.kind==='partner'&&x.sender==='c24'&&x.club===o.id));
 save(w);
}else if(key==='dubbel'||key==='eigenaar'){
 const w=C.createWorld(key==='dubbel'?'c13':null,23901);
 buy(w,w.teams.c13);
 M.partners49.day(w);
 w.day=w.prepared=7;
 assert.equal(C.calendarReplies(w).filter(x=>x.sender==='c24').length,1);
 save(w);
}else if(key.startsWith('contract')){
 // As in marktgesprekken49, using the live agent's own response and deadline.
 const site=key==='contract'?'c0':'c23';
 const w=C.createWorld(site,123),t=w.teams.c0,p=t.roster.find(a=>a.id==='plyrtrc-6');
 if(site!==t.id)buy(w,t);
 p.contract=1;
 const desk=site!==t.id?D.office42(w,t):w;
 const q=D.negotiate20(desk,t,p,D.proposal(desk,t,p,t,4,D.fitRole(t,p)),{});
 const a=A.respond(desk,t,p,t.id,'offer',A.snapshot(q,D.euros17(.93*q.minimum)));
 if(a.phase==='wait'){w.day=w.prepared=a.next;A.day(w,t)}
 assert.equal(a.phase,'counter');
 w.day=w.prepared=a.until;
 assert.ok(C.calendarReplies(w).find(x=>x.id===p.id));
 save(w);
}else if(key.startsWith('media')){
 // The fixed opening from media44, no decisions imported from that season.
 const w=oudeBeginstand(23901,'c220'),t=w.teams[w.club],source=w.teams.c4;
 function shares(team,pct){
  const bid=D.shareQuote22(w,team,pct).ask;
  D.payPrivate21(w,bid,'Eerder salaris','c1');
  D.tradeOwner21(w,team,pct,bid);
  return bid;
 }
 shares(t,100);
 assert.ok(Fin.allot42(w,source,shares(source,10)));
 assert.ok(F.human9(w,t));
 w.day=1;F.saleDay9(w);w.day=2;F.mediaDay44(w);
 assert.equal(t.media44.status,'held');
 w.day=w.prepared=t.media44.until;
 save(w);
}else if(key.startsWith('tegenbod')){
 // One player with two offers, due on the same day. One side awaits
 // a decision and the other actually needs a reply.
 const {dated,cadiz,psg}=await import('./tests/volgtijd49.mjs');
 save(key==='tegenbod'?dated(cadiz,psg):dated(psg,cadiz));
}else throw Error(key);
""",key],env={**environ,'SSL_SITE':str(folder)})


def desk(p):
    return p.locator('.turnDesk')


def action(p,key):
    return desk(p).locator('[data-act="'+key+'"]')


def expand(p):
    for item in desk(p).locator(':scope > details').all():
        if item.get_attribute('open') is None:
            item.locator(':scope > summary').tap()


def layout(p,images,key):
    expect(desk(p).locator('h2')).to_have_text('Jij bent aan zet')
    for width,height in [(412,891),(320,568)]:
        p.set_viewport_size(dict(width=width,height=height))
        values=metric(p,'.turnDesk')
        assert values==dict(page=0,clipped=[],small=[]),(key,width,values)
    if images:
        expect(p.locator('#toast')).to_be_hidden()
        desk(p).screenshot(path=images/(key+'.png'),animations='disabled')


def again(p,badge):
    assert p.reload().from_service_worker
    p.locator('.hero31 [data-act^="load:"]').first.tap()
    expect(p.locator('.bar15')).to_contain_text(badge,timeout=40000)


def unchanged(w,after,clubs):
    for k in ['club','year','day','moves']:
        assert after[k]==w[k],k
    assert after['private21']['cash']==w['private21']['cash']
    for id in clubs:
        a,b=w['teams'][id],after['teams'][id]
        assert a['cash']==b['cash'],(id,a['cash'],b['cash'])
        assert a['boss20']['id']==b['boss20']['id']
        assert [(x['id'],x['contract']) for x in a['roster']]==[(x['id'],x['contract']) for x in b['roster']]


def urgent(p,w,folder,images,key):
    own='ownerOffer49:p1e9dgaf-8:c0'
    coach='focus28:pj2o5op-8:c8'
    def check_roles():
        expect(p.locator('.bar15')).to_contain_text('FC Twente')
        for k,team,name in [(own,'Eigenaar · Heracles Almelo','Ruben Brouwer'),(coach,'Trainer · FC Twente','Teun Bos')]:
            btn=action(p,k)
            expect(btn).to_have_count(1)
            expect(btn).to_be_visible()
            for word in [team,name,'Vandaag','205.000']:
                expect(btn).to_contain_text(word)
        expect(desk(p).locator('.invitation49')).to_contain_text('Vandaag reageren')
        expect(desk(p).locator('.turnMoney')).to_contain_text('Loonachterstand · € 100.000')
        assert desk(p).evaluate("""e=>{
          const later=e.querySelector('.turnMoney').closest('li');
          return [...e.querySelectorAll(':scope>.tasks31 .now31,:scope>.tasks31 .invitation49')]
            .every(b=>b.compareDocumentPosition(later)&Node.DOCUMENT_POSITION_FOLLOWING)
        }""")
    check_roles()
    expand(p)
    layout(p,images,key)
    action(p,'go15:Geld:Toezicht').tap()
    expect(p.locator('.bar15')).to_contain_text('FC Twente')
    expect(p.locator('.head15')).to_contain_text('Financiën')
    tap(p,'back15')
    check_roles()
    expand(p)
    action(p,'go15:Bestuur:Overleg').tap()
    expect(p.locator('.chairAnswer').filter(has_text='De voorzitter vraagt')).to_contain_text(w['private21']['invite']['text'])
    tap(p,'career21:answer:hold')
    expect(p.locator('#sheet')).to_contain_text('Geen extra verplichting aangegaan')
    tap(p,'career21:close:')
    tap(p,'tab:Overzicht')
    check_roles()
    expect(action(p,'go15:Bestuur:Overleg')).to_have_count(0)
    # Opening and cancelling a counterproposal should leave all other items.
    action(p,'sparCounter:c13').tap()
    expect(p.locator('#sheet')).to_contain_text('Tegenvoorstel')
    tap(p,'close')
    check_roles()
    action(p,'invite:no').tap()
    expect(desk(p).locator('.invitation49')).to_have_count(0)
    action(p,own).tap()
    expect(p.locator('.bar15')).to_contain_text('Eigenaar')
    expect(p.locator('.bar15')).to_contain_text('Heracles Almelo')
    card=p.locator('.offerReceived49')
    expect(card).to_contain_text('Ruben Brouwer')
    expect(card).to_contain_text('PSV')
    tap(p,'declineincoming')
    expect(card).to_have_count(0)
    tap(p,'back15')
    expect(action(p,own)).to_have_count(0)
    action(p,coach).tap()
    expect(card).to_contain_text('Teun Bos')
    expect(card).to_contain_text('Go Ahead Eagles')
    tap(p,'counterincoming')
    p.locator('#askprice').fill('206000')
    tap(p,'askincoming')
    expect(card.locator('.buyer49 strong')).to_have_text('€ 206.000')
    expect(card.locator('[data-act="counterincoming"]')).to_have_count(0)
    tap(p,'back15')
    expect(action(p,coach)).to_contain_text('206.000')
    again(p,'FC Twente')
    expect(action(p,coach)).to_contain_text('206.000')
    action(p,coach).tap()
    tap(p,'declineincoming')
    expect(card).to_have_count(0)
    tap(p,'back15')
    for k in [coach,own,'invite:no','go15:Bestuur:Overleg']:
        expect(action(p,k)).to_have_count(0)
    expect(desk(p).locator('.turnMoney')).to_contain_text('Loonachterstand')
    after=export(p,folder/'antwoorden.gz')
    unchanged(w,after,['c4','c13','c8','c0'])
    assert not after.get('invitation') and not after['private21'].get('invite')
    assert after['private21']['promises']==w['private21']['promises']
    assert after['owner21']['active']=='c13'
    trainer,=after['bidLog']
    owner,=after['teams']['c13']['bidLog22']
    assert [(r['name'],r['amount'],r['state']) for r in (trainer,owner)]==[
        ('Teun Bos',206,'Afgewezen'),('Ruben Brouwer',205,'Afgewezen')]
    print('Twee clubs, loonachterstand, voorzitter, oefenduel en twee losse biedingen met tegenprijs en afwijzingen.',flush=True)


def partner(p,w,folder,images,key):
    double=key=='dubbel'
    if key!='eigenaar':
        tap(p,'tab:Kalender')
        tap(p,'agenda:actions')
        label='Samenwerking met De Graafschap'
        entry=p.locator('.entry28').filter(has_text=label)
        expect(entry).to_have_count(1)
        expect(entry).to_contain_text('Laatste dag')
        tap(p,'tab:Overzicht')
    else:
        expect(p.locator('.nav15 [data-act="tab:Tactiek"]')).to_have_count(0)
    task=desk(p).locator('button').filter(has_text='De Graafschap')
    expect(task).to_have_count(1)
    expect(task).to_be_visible()
    expect(task).to_contain_text('Vandaag')
    expect(task).to_contain_text('Heracles Almelo')
    expect(task).to_contain_text('Eigenaar en trainer' if double else 'Eigenaar')
    if key=='partner':
        tap(p,'tab:Menu')
        tap(p,'go15:Eigendom:')
        expect(task).to_have_count(1)
        expect(task).to_be_visible()
        expect(task).to_contain_text('Vandaag')
        expect(action(p,'invite:no')).to_have_count(0)
        expect(action(p,'focus28:pj2o5op-8:c8')).to_have_count(0)
    layout(p,images,key)
    task.tap()
    if not p.locator('#sheet[open] .pairCard49').count():
        expect(p.locator('.bar15')).to_contain_text('Heracles Almelo')
        tap(p,'clubpair49:c24')
    card=p.locator('#sheet[open] .pairCard49')
    expect(card).to_contain_text('Voorstel ontvangen')
    expect(card).to_contain_text('Heracles Almelo en De Graafschap')
    tap(p,'pairact49:c24:decline')
    tap(p,'pairact49:c24:decline')
    expect(card.locator('[data-act^="pairact49:"]')).to_have_count(0)
    tap(p,'close')
    again(p,'Heracles Almelo' if key=='eigenaar' else w['teams'][w['club']]['name'])
    expect(task).to_have_count(0)
    if key=='partner':
        expect(action(p,'invite:no')).to_be_visible()
        expect(action(p,'focus28:pj2o5op-8:c8')).to_be_visible()
        action(p,'sparCounter:c13').tap()
        expect(p.locator('#sparVenue')).to_have_value('home')
        expect(p.locator('[data-act="sparSend:c13"]')).to_be_disabled()
        p.select_option('#sparVenue','away')
        tap(p,'sparSend:c13')
        expect(action(p,'invite:no')).to_have_count(0)
        expand(p)
        expect(action(p,'sparOffer:c13')).to_contain_text('Verwacht · Morgen')
        expect(action(p,'ownerOffer49:p1e9dgaf-8:c0')).to_be_visible()
    after=export(p,folder/'partner.gz')
    if key=='partner':
        proposal,=after['friendlyRequests']
        assert proposal['club']=='c13' and proposal['away'] and proposal['due']==after['day']+1
        assert proposal['day']==w['invitation']['day'] and not after.get('invitation')
        assert w['fixtures']==after['fixtures']
    unchanged(w,after,['c13','c24',w['club']])
    assert list(after['partners49']['pairs']['c13/c24'])==['closed']
    print(key,'Eén uitnodiging per bevoegd scherm, afgewezen, geen duplicaat na herstart.',flush=True)


def contracts(p,w,folder,images,key):
    owner=key=='contractclub'
    id='plyrtrc-6'
    person=next(x for x in w['teams']['c0']['roster'] if x['id']==id)
    assert person['name']=='Pedro'
    route='termsDesk49:c0:c0:'+id if owner else 'renew:'+str(w['teams']['c0']['roster'].index(person))
    task=action(p,route)
    expect(task).to_have_count(1)
    expect(task).to_be_visible()
    expect(task).to_contain_text('Pedro')
    expect(task).to_contain_text('Vandaag')
    if owner:
        expect(task).to_contain_text('Eigenaar · PSV')
    layout(p,images,key)
    task.tap()
    box=p.locator('#dialogue34')
    expect(p.locator('#sheet')).to_contain_text('Pedro')
    expect(p.locator('.bar15')).to_contain_text('PSV')
    expect(box).to_contain_text('Tegenvoorstel')
    tap(p,'playerTalk34:pause')
    expect(box).to_contain_text('Onderbroken')
    tap(p,'playerTalk34:resume')
    expect(box).to_contain_text('Ik luister opnieuw')
    tap(p,'close')
    again(p,w['teams'][w['club']]['name'])
    expect(task).to_have_count(1)
    expect(task).to_be_visible()
    expect(task).to_contain_text('Vandaag')
    after=export(p,folder/'gesprek.gz')
    unchanged(w,after,['c0',w['club']])
    talk,=[x for x in after['teams']['c0']['playerTalk34'] if x['id']==id]
    assert talk['phase']=='counter' and talk['until']==w['day']
    print(key,'Pedro, tegenvoorstel geopend, onderbroken en hervat. Geen verlenging, deadline gehandhaafd.',flush=True)


def media(p,w,folder,images,key):
    role='Eigenaar en trainer'
    team=w['club']
    offer=w['teams'][team]['media44']
    link=action(p,'go15:Geld:Overzicht:media44')
    expect(desk(p).locator('button').filter(has_text='Bod op mediarechten')).to_have_count(1)
    for word in [role,'Vandaag','Bod op mediarechten']:
        expect(link).to_contain_text(word)
    expect(link).to_be_visible()
    expect(action(p,'invite:no')).to_have_count(0)  # The old invitation expired four days ago.
    layout(p,images,key)
    link.tap()
    expect(p.locator('#media44')).to_be_visible()
    yes=key=='mediatekenen'
    answer='yes' if yes else 'no'
    decide_media(p,answer,False,offer)
    expect(p.locator('[data-act^="media44:yes:"]')).to_be_enabled()
    decide_media(p,answer,True,offer)
    expect(p.locator('[data-act^="media44:"]')).to_have_count(0)
    again(p,w['teams'][team]['name'])
    expect(link).to_have_count(0)
    after=export(p,folder/'rechten.gz')
    a,b=w['teams'][team],after['teams'][team]
    assert b['media44']['status']==('signed' if yes else 'refused')
    assert after['private21']['cash']==w['private21']['cash']
    assert after['day']==w['day']
    advance=round(1000*offer['advance'])
    assert round(1000*(b['cash']-a['cash']))==(advance if yes else 0)
    assert round(1000*(after['owner21']['market42']-w['owner21']['market42']))==(0 if yes else advance)
    print(key,'Bevestiging eerst geannuleerd. Eenmalige boeking',advance,'euro naar','clubkas' if yes else 'fonds',flush=True)


def counter(p,w,folder,images,key):
    owner=key=='tegenbodclub'
    player='Adrián Álvarez'
    act='office42:Transfers:Tegenbod' if owner else 'openbids:counter'
    other='openbids:sent' if owner else 'office42:Transfers:Verstuurd'
    link=action(p,act)
    for word in ['Cádiz',player,'Vandaag','Eigenaar' if owner else 'Trainer']:
        expect(link).to_contain_text(word)
    expect(link).to_be_visible()
    waiting=desk(p).locator('details').filter(has_text='Wachten op antwoord')
    awaitrow=waiting.locator('[data-act="'+other+'"]')
    expect(awaitrow).to_have_count(1)
    expect(awaitrow).not_to_be_visible()
    expand(p)
    expect(awaitrow).to_contain_text(player)
    expect(awaitrow).to_contain_text(w['teams']['c170']['name'])
    layout(p,images,key)
    link.tap()
    card=p.locator('article.bid17:visible').filter(has_text=player)
    expect(card).to_contain_text('61.500')
    expect(card).not_to_contain_text('55.000')
    expect(p.locator('.bar15')).to_contain_text('Cádiz')
    card.locator('[data-act^="cancel:"]').tap()
    expect(card).to_have_count(0)
    again(p,w['teams'][w['club']]['name'])
    expect(link).to_have_count(0)
    expect(awaitrow).to_have_count(1)
    expand(p)
    awaitrow.tap()
    expect(p.locator('.bar15')).to_contain_text(w['teams']['c170']['name'])
    expect(card).to_contain_text('55.000')
    expect(card).not_to_contain_text('61.500')
    tap(p,'back15')
    expect(awaitrow).to_have_count(1)
    after=export(p,folder/'tegenbod.gz')
    unchanged(w,after,['c131','c170'])
    cadiz,psg=(after['teams'][k].get('offers22',[]) if after['club']!=k else after['offers'] for k in ['c131','c170'])
    assert not cadiz and len(psg)==1 and psg[0]['name']==player and psg[0]['state']=='open'
    print(key,'Cádiz trekt het bod in. De wachtende aanvraag van de andere club behoudt haar eigen gegevens.',flush=True)


def unemployed(p,w,folder,images,key):
    cards=desk(p).locator('.ctCompact')
    expect(cards).to_have_count(3)
    expand(p)
    layout(p,images,key)
    for id in ['c93','c122','c160']:
        r=next(r for r in w['applications'] if r['id']==id)
        ref=action(p,'ct34:open:'+id)
        expect(ref).to_have_count(1)
        expect(ref).to_contain_text(r['state'])
        expect(ref).to_contain_text(w['teams'][id]['name'])
    action(p,'ct34:open:c93').tap()
    expect(p.locator('.ctStatus')).to_contain_text('Uitnodiging')
    tap(p,'ct34:bargain:c93')
    expect(p.locator('.ctStatus')).to_contain_text('Concept')
    tap(p,'ct34:decline:c93')
    expect(cards).to_have_count(2)
    expand(p)
    action(p,'ct34:open:c122').tap()
    expect(p.locator('.coachOffer')).to_contain_text('Vanaf volgend seizoen')
    tap(p,'ct34:accept:c122')
    expect(p.locator('.ctStatus')).to_contain_text('Akkoord')
    tap(p,'ct34:sign:c122')
    again(p,'Zonder club')
    expect(cards).to_have_count(0)
    for k in ['c93','c122','c160']:
        expect(action(p,'ct34:open:'+k)).to_have_count(0)
    after=export(p,folder/'loopbaan.gz')
    assert after['unemployed20'] and after['private21']['next']['club']=='c122'
    assert after['private21']['next']['start']==after['year']+1
    assert {r['id']:r['state'] for r in after['applications'] if r['id'] in ['c93','c122','c160']}=={
        'c93':'Geweigerd','c122':'Getekend','c160':'Teruggetrokken'}
    print('Werkloos, drie procedures. Uitnodiging afgewezen, voorcontract getekend, derde gesprek gesloten.',flush=True)


def board(p,w,folder,images,key):
    # No preloaded invitation from the chairman. Asking for an independent
    # transfer mandate can create a voluntary counterproposal.
    row=action(p,'go15:Bestuur:Overleg')
    expect(row).to_have_count(0)
    tap(p,'tab:Menu')
    tap(p,'go15:Bestuur:')
    p.locator('.boardLine21 [data-act="go15:Bestuur:Overleg"]').tap()
    tap(p,'career21:ask:mandate')
    tap(p,'career21:discuss:mandate')
    thread=p.locator('#sheet .thread31')
    expect(thread).to_contain_text('Tegenvoorstel')
    expect(thread).to_contain_text('de kas bewaakt')
    tap(p,'career21:close:')
    approve=p.locator('.chairAnswer [data-act="career21:approve:mandate"]')
    expect(approve).to_be_visible()
    if images:
        expect(p.locator('#toast')).to_be_hidden()
        approve.locator('..').screenshot(path=images/'kasvoorwaarde.png')
    tap(p,'tab:Overzicht')
    expand(p)
    layout(p,images,key)
    expect(row).to_have_count(1)
    expect(row).to_contain_text('Tegenvoorstel')
    row.tap()
    expect(approve).to_be_visible()
    tap(p,'career21:approve:mandate')
    expect(thread).to_contain_text('Akkoord')
    tap(p,'career21:close:')
    expect(approve).to_have_count(0)
    again(p,'PSV')
    expect(row).to_have_count(0)
    after=export(p,folder/'bestuur.gz')
    unchanged(w,after,['c0'])
    assert [r['answer'] for r in after['private21']['talks'] if r['key']=='mandate']==['Akkoord','Tegenvoorstel']
    assert [r['key'] for r in after['private21']['promises']].count('solvency')==1
    print(key,'Eén voorwaarde bij mandaat. Na akkoord één kasbelofte en geen openstaande actie.',flush=True)


def both_boards(p,w,folder,images,key):
    # The trainer at the other club, the chair at PSV and two voluntary
    # counterproposals can all be active. One action must not close another.
    trainer=action(p,'go15:Bestuur:Overleg')
    owner=action(p,'go15:Eigendom:Overleg')
    expand(p)
    layout(p,images,key)
    expect(owner).to_have_count(1)
    expect(owner).to_contain_text('Eigenaar · Heracles Almelo')
    expect(owner).to_contain_text(w['teams']['c13']['policy21']['request'])
    expect(trainer).to_have_count(1)
    expect(trainer).to_contain_text('Trainer · PSV')
    expect(trainer).to_contain_text('Gesprek met de voorzitter en 2 tegenvoorstellen')
    owner.tap()
    expect(p.locator('.bar15')).to_contain_text('Heracles Almelo')
    expect(p.locator('#ownTopic21')).to_have_value('youth')
    tap(p,'own21:talk')
    expect(p.locator('#sheet .thread31')).to_contain_text('Jongeren meer minuten')
    tap(p,'close')
    tap(p,'tab:Overzicht')
    expand(p)
    expect(owner).to_have_count(0)
    expect(trainer).to_have_count(1)
    trainer.tap()
    expect(p.locator('.chairAnswer').filter(has_text='De voorzitter vraagt')).to_have_count(1)
    expect(p.locator('.chairAnswer [data-act^="career21:approve:"]')).to_have_count(2)
    tap(p,'career21:answer:hold')
    tap(p,'career21:close:')
    for index,topic in enumerate(['wages','mandate']):
        tap(p,'tab:Overzicht')
        expand(p)
        expect(trainer).to_have_count(1)
        expect(trainer).to_contain_text('2 tegenvoorstellen' if index==0 else 'Tegenvoorstel')
        trainer.tap()
        expect(p.locator('.chairAnswer [data-act^="career21:approve:"]')).to_have_count(2-index)
        tap(p,'career21:approve:'+topic)
        expect(p.locator('#sheet .thread31')).to_contain_text('Akkoord')
        tap(p,'career21:close:')
    again(p,'PSV')
    expect(trainer).to_have_count(0)
    expect(owner).to_have_count(0)
    after=export(p,folder/'overleg.gz')
    unchanged(w,after,['c0','c13'])
    assert not after['teams']['c13']['policy21']['request']
    assert after['owner21']['talks'][0]['key']=='youth'
    assert after['owner21']['talks'][0]['club']=='c13'
    assert not after['private21'].get('invite')
    assert [r['key'] for r in after['private21']['promises']].count('solvency')==1
    print('Twee kantoren, gesprek met de trainer, voorzitter en twee afzonderlijke voorwaarden met één kasbelofte.',flush=True)


def invalid_board(p,w,folder,images,key):
    expand(p)
    layout(p,images,key)
    expect(action(p,'go15:Bestuur:Overleg')).to_have_count(0)
    tap(p,'tab:Menu')
    tap(p,'go15:Bestuur:')
    p.locator('.boardLine21 [data-act="go15:Bestuur:Overleg"]').tap()
    expect(p.locator('.chairAnswer [data-act^="career21:approve:"]')).to_have_count(0)
    if key=='wissel':
        expect(p.locator('.chairAnswer')).to_contain_text('De voorzitter is gewisseld')
    else:
        expect(p.locator('body')).to_contain_text('Je bezit de meerderheid')
    tap(p,'tab:Overzicht')
    after=export(p,folder/'historisch.gz')
    unchanged(w,after,['c0'])
    assert after['private21']['talks']==w['private21']['talks']
    print(key,'Oude kasvoorwaarde niet meer aangeboden na wijziging van bevoegdheid.',flush=True)


def pending(p,w,folder,images,key):
    link=action(p,'go15:Bestuur:Overleg')
    wait=desk(p).locator('details').filter(has_text='Wachten op antwoord')
    expand(p)
    expect(link).to_have_count(1)
    expect(wait).to_contain_text('Besluit over')
    expect(link).to_contain_text('Verwacht · Morgen')
    link.tap()
    expect(p.locator('.chairAnswer')).to_contain_text('bespreekt het bestuur je verzoek')
    expect(p.locator('.chairAnswer [data-act^="career21:approve:"]')).to_have_count(0)
    tap(p,'tab:Overzicht')
    p.locator('[data-act=nextday]').tap()
    expect(p.locator('.bar15')).to_contain_text('10 jul',timeout=90000)
    expect(p.locator('body')).not_to_have_attribute('aria-busy','true',timeout=90000)
    expect(desk(p).locator('.invitation49')).to_be_visible()
    expand(p)
    expect(link).to_have_count(1)
    expect(link).to_contain_text('Tegenvoorstel')
    expect(wait.locator('[data-act="go15:Bestuur:Overleg"]')).to_have_count(0)
    layout(p,images,key)
    link.tap()
    expect(p.locator('.chairAnswer [data-act="career21:approve:mandate"]')).to_be_visible()
    tap(p,'tab:Overzicht')
    after=export(p,folder/'uitstel.gz')
    assert after['day']==w['day']+1==after['invitation']['until']
    now,earlier=[r for r in after['private21']['talks'] if r['key']=='mandate']
    assert earlier['closed'] and earlier['answer']=='Uitgesteld' and now['answer']=='Tegenvoorstel'
    print('Uitstel → Verder → één bestuurlijk tegenvoorstel, naast de laatste reactiedag van het oefenduel.',flush=True)

if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--images',type=Path)
    args.add_argument('cases',nargs='*')
    opts=args.parse_args()
    checks={'spoed':urgent,'partner':partner,'dubbel':partner,'eigenaar':partner,
            'contract':contracts,'contractclub':contracts,'media':media,'mediatekenen':media,
            'tegenbod':counter,'tegenbodclub':counter,'werkloos':unemployed,'bestuur':board,'overleg':both_boards,
            'wissel':invalid_board,'gekocht':invalid_board,'uitstel':pending}
    archive=BytesIO(opts.archive.read_bytes())
    print('ZIP',sha256(archive.getbuffer()).hexdigest(),flush=True)
    if opts.images:opts.images.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory() as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            for key in opts.cases or list(checks):
                folder=Path(temp)
                raw=fixture(archive,folder,key)
                w=json.loads(gzip.decompress(raw))['w']
                with install(browser,archive,touch=True) as p:
                    p.emulate_media(reduced_motion='reduce')
                    p.set_viewport_size(dict(width=320,height=568))
                    try:
                        load(p,dict(name='besluit.json.gz',mimeType='application/gzip',buffer=raw),
                             'Heracles Almelo' if key=='eigenaar' else 'Zonder club' if w.get('unemployed20') else w['teams'][w['club']]['name'])
                        p.set_default_timeout(12000)
                        checks[key](p,w,folder,opts.images,key)
                    except Exception:
                        print(key,p.locator('body').inner_text()[:1400],p.locator('#sheet[open]').all_inner_texts().__str__()[:400])
                        if opts.images:p.screenshot(path=opts.images/('fout-'+key+'.png'),animations='disabled')
                        raise
        finally:
            browser.close()
