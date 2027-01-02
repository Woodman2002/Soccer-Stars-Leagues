"""Bedrag op de knop, afspraak met de speler, verkooprechten en beide clubkassen."""
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
import gzip
import json
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import DIST,ZIP,install,export,click
from facilities import tap,load
from videos49 import step


def open_player(p,free=False):
    data=gzip.decompress((Path(__file__).with_name('beginstanden')/'23901.json.gz').read_bytes())
    p.set_viewport_size(dict(width=360,height=660))
    p.emulate_media(reduced_motion='reduce')
    load(p,dict(name='controle.json',mimeType='application/json',buffer=data))
    p.set_default_timeout(30000)
    tap(p,'tab:Transfers')
    if not p.locator('#markettext:visible').count():
        tap(p,'go15:Transfers:Markt')
    if free:tap(p,'dealview:free')
    p.locator('#markettext').fill('Seppe Vandenberghe' if free else 'Wout Kuipers')
    tap(p,'findmarket')
    tap(p,'bid:free:p9mhvyv-0' if free else 'bid:c9:pxygpb8-6')
    p.locator('#skip17').tap()
    return json.loads(data)['w']


def agree(p,*,deadline=False):
    step(p,'talk')
    tap(p,'playerTalk34:offer')
    expect(p.locator('#dialogue34')).to_contain_text('Persoonlijk akkoord')
    p.locator('#reviewTerms').tap()
    expect(p.locator('#today14')).not_to_be_checked()
    dates=p.locator('.bidDates14')
    if deadline:
        expect(p.locator('#today14')).to_be_hidden()
        expect(dates).to_contain_text('Na 00:00 is een akkoord te laat')
    else:
        expect(dates).to_contain_text('Eerste reactie uiterlijk')
        expect(dates).to_contain_text('De speler kan eerder beslissen.')
    expect(p.locator('[data-act^="makebid:"]')).to_be_enabled()


def pending_today(p,name):
    # Vandaag antwoord vragen is geen directe ondertekening.
    card=p.locator('article.offerReply49').filter(has_text=name)
    expect(card).to_be_visible()
    expect(card.locator('.replyDeadline49')).to_contain_text('In behandeling')
    expect(card.locator('[data-act^="cancel:"]')).to_be_enabled()
    advance=p.locator('[data-act="nextday"]:visible').first
    expect(advance).to_be_enabled()
    expect(advance).to_contain_text('Verder')


def advance_today(p,name):
    pending_today(p,name)
    click(p,'nextday')


def hold_bid(p):
    # Houd alleen de echte opslagtransactie van het eerstvolgende bod open.
    # Bij te vroeg sluiten zou een tik op Verder tijdens het opslaan wegvallen.
    p.evaluate("""()=>{
      const state=window.bidSave49={held:false,release:false,complete:false,early:false};
      const put=IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put=function(value,key){
        const request=put.apply(this,arguments);
        if(typeof key==='string'&&key.startsWith('meta/')){
          IDBObjectStore.prototype.put=put;
          state.held=true;
          // Meet aan het begin van de echte oncomplete-handler. De Promise in
          // die handler kan de weergave al vóór een latere listener hervatten.
          const complete=this.transaction.oncomplete;
          this.transaction.oncomplete=function(event){
            state.complete=true;
            return complete.call(this,event);
          };
          const hold=()=>{if(!state.release)this.get(key).onsuccess=hold};
          hold();
        }
        return request;
      };
      const dialog=document.querySelector('#sheet');
      const cards=()=>Array.from(document.querySelectorAll('article.offerReply49'));
      const before=cards(),details=before.map(el=>el.textContent);
      const watch=new MutationObserver(()=>{
        if(state.complete){watch.disconnect();return}
        const now=cards();
        if(!dialog.open||now.length!==before.length||
           now.some((el,i)=>el!==before[i]||el.textContent!==details[i]))state.early=true;
      });
      watch.observe(dialog,{attributes:true,attributeFilter:['open']});
      watch.observe(document.querySelector('#app'),{childList:true,subtree:true});
    }""")


def slow_submit(p,submit,*,counter=None):
    cards=p.locator('article.offerReply49')
    if counter:
        expect(cards.filter(has_text=counter)).to_have_count(1)
    hold_bid(p)
    try:
        submit.tap()
        p.wait_for_function('()=>window.bidSave49.held')
        expect(p.locator('#sheet[open]')).to_be_visible()
        expect(submit).to_be_disabled()
        expect(submit).to_contain_text('Bod opslaan')
        p.keyboard.press('Escape')
        expect(p.locator('#sheet[open]')).to_be_visible()
        expect(submit).to_be_disabled()
        if counter:
            expect(cards.filter(has_text=counter)).to_have_count(1)
        else:
            expect(p.locator('#markettext')).to_be_visible()
            expect(cards).to_have_count(0)
        assert p.evaluate('()=>!window.bidSave49.early && !window.bidSave49.complete')
    finally:
        p.evaluate('()=>{window.bidSave49.release=true}')
    expect(p.locator('#sheet')).to_be_hidden()
    state=p.evaluate('()=>window.bidSave49')
    assert state['complete'] and not state['early'],state


def send(p,folder,*,slow=False):
    today=p.locator('#today14').is_checked()
    name=p.locator('#sheetTitle49').inner_text()
    submit=p.locator('[data-act^="makebid:"]')
    if slow:
        slow_submit(p,submit)
    else:
        submit.tap()
        expect(p.locator('#sheet')).to_be_hidden()
    if today:
        if not slow:
            # Na het versturen blijft het dossier via de eerdere zoekopdracht bereikbaar.
            pending_today(p,name)
            tap(p,'back15')
            expect(p.locator('#markettext')).to_have_value('Wout Kuipers')
            tap(p,'bid:c9:pxygpb8-6')
            tap(p,'openbids:sent')
            pending_today(p,name)
            tap(p,'back15')
            expect(p.locator('#markettext')).to_have_value('Wout Kuipers')
            tap(p,'go15:Transfers:Verstuurd')
        advance_today(p,name)
    tap(p,'tab:Overzicht')
    return export(p,folder/'na.gz')


def fees(club):
    return club.get('flows',{}).get('fees',0)


def resume(p,folder,clock):
    assert p.reload().from_service_worker
    p.locator('.hero31 [data-act^="load:"]').first.tap()
    expect(p.locator('.bar15')).to_contain_text('PSV')
    expect(p.locator('.bar15')).to_contain_text(clock)
    return export(p,folder/'hervat.gz')


def buy(p,folder,*,slow=False):
    before=open_player(p)
    amount=p.locator('#amount')
    amount.fill('261000')
    p.select_option('#resale','20')
    step(p,'contract')
    sign=p.locator('#sign28')
    pay=p.locator('#weekly17')
    sign.fill('5001')
    step(p,'review')
    cost=p.locator('#costpreview')
    expect(cost).to_contain_text('Vul het tekengeld in hele duizenden euro’s in.')
    expect(p.locator('[data-act^="makebid:"]')).to_be_disabled()
    step(p,'contract')
    sign.fill('3000')
    p.locator('.terms28 summary').tap()
    p.locator('[data-clause20="split"]').check()
    p.locator('[data-clause20="goal28"]').check()
    p.locator('[data-bonus34="goal28"]').fill('1234')
    p.locator('#ask17').tap()
    pay.fill('727')
    agree(p)
    def verify():
        for label,text in [('Hele transfersom','261.000'),('Eerste termijn','131.000'),
                           ('Tekengeld','3.000'),('Direct te betalen','134.000'),
                           ('Termijn op','130.000'),('Bij doorverkoop','20% van de winst')]:
            expect(cost.locator('div').filter(has_text=label)).to_contain_text(text)
        expect(p.locator('#personalBid49')).to_contain_text('1.234 per doelpunt')
    verify()
    p.locator('#today14').check()
    step(p,'club')
    expect(amount).to_have_value('261.000')
    expect(p.locator('#resale')).to_have_value('20')
    step(p,'contract')
    expect(pay).to_have_value('727')
    expect(sign).to_have_value('3.000')
    expect(p.locator('[data-bonus34="goal28"]')).to_have_value('1.234')
    step(p,'review')
    expect(p.locator('#today14')).to_be_checked()
    verify()
    expect(p.locator('.bar15')).to_contain_text('5 jul · 09:00')
    after=send(p,folder,slow=slow)
    expect(p.locator('.bar15')).to_contain_text('5 jul · 11:00')
    check_purchase(before,after)
    check_purchase(before,resume(p,folder,'5 jul · 11:00'))
    print('Trage opslag' if slow else 'Gewone opslag',
          '· Wout Kuipers · één tik van 09:00 naar 11:00, € 134.000 betaald, € 130.000 later, '
          '20% doorverkoopwinst en € 1.234 per doelpunt, ook na offline hervatten.',flush=True)


def check_purchase(before,after):
    assert after['day']==0 and after['minute346']==660 and not after['offers']
    item,=[o for o in after['bidLog'] if o.get('player346')=='pxygpb8-6']
    assert (item['state'],item['minute346'],item['amount'],item['sellOn'])==('Afgerond',660,261,20)
    t=after['teams']['c0']
    for cid,delta in [('c0',-134000),('c9',131000)]:
        assert round((after['teams'][cid]['cash']-before['teams'][cid]['cash'])*1000)==delta
    assert fees(t)-fees(before['teams']['c0'])==3
    assert not any(x['id']=='pxygpb8-6' for x in after['teams']['c9']['roster'])
    player,=[x for x in t['roster'] if x['id']=='pxygpb8-6']
    assert player['week17']==.727 and player['contract']==3
    assert player['terms20']['goal28']==1.234 and player['terms20']['sign28']==3
    assert player['sellOn']==dict(club='c9',holder='c0',price=261,percent=20)
    bill,=[x for x in after['globe20']['bills'] if x.get('name')=='Wout Kuipers']
    assert [bill[k] for k in ('year','day','to','from','amount')]==[2,1,'c0','c9',130]


def wait(p,folder):
    before=open_player(p,True)
    p.locator('#ask17').tap()
    agree(p)
    pending=send(p,folder)
    offer,=pending['offers']
    assert (offer['state'],offer['due'],offer['expires'])==('open',2,2)
    assert (offer['bid'],offer['signing'],offer['week17'])==(0,1,.175)
    assert pending['teams']['c0']['cash']==before['teams']['c0']['cash']
    assert fees(pending['teams']['c0'])==fees(before['teams']['c0'])
    assert p.reload().from_service_worker
    p.locator('.hero31 [data-act^="load:"]').first.tap()
    expect(p.locator('.bar15')).to_contain_text('PSV')
    click(p,'nextday')
    interim=export(p,folder/'wachten.gz')
    assert interim['day']==1 and interim['offers']==[offer]
    assert not any(x['id']==offer['id'] for x in interim['teams']['c0']['roster'])
    assert fees(interim['teams']['c0'])==fees(before['teams']['c0'])
    click(p,'nextday')
    end=export(p,folder/'besluit.gz')
    check_free(before,end,offer)
    check_free(before,resume(p,folder,'7 jul · 09:00'),offer)
    print('Seppe Vandenberghe · nog geen tekengeld op dag 0 en 1, op dag 2 € 1.000 tekengeld '
          'en € 175 per week, ook na offline hervatten.',flush=True)


def check_free(before,end,offer):
    assert end['day']==2
    t=end['teams']['c0']
    assert not any(o['id']==offer['id'] for o in end['offers'])
    item,=[o for o in end['bidLog'] if o['name']==offer['name']]
    player,=[x for x in t['roster'] if x['id']==offer['id']]
    assert not any(x['id']==offer['id'] for x in end['free'])
    assert player['week17']==.175 and player['terms20']['sign28']==1
    assert item['state']=='Afgerond' and item['day']==2
    assert fees(t)-fees(before['teams']['c0'])==1


if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            with install(browser,ZIP,touch=True) as page:
                buy(page,Path(temp))
            with install(browser,ZIP,touch=True) as page:
                wait(page,Path(temp))
            with install(browser,ZIP,touch=True) as page:
                buy(page,Path(temp),slow=True)
        finally:
            browser.close()
