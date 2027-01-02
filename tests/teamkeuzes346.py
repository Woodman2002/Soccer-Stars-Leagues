"""Vervolgkeuzes van de eigen trainer, uitsluitend in een nieuw via de UI gestarte carrière.
Vanuit de projectmap: python3 -Bu tests/teamkeuzes346.py [--archive ZIP]
"""
import argparse
from collections import Counter
import hashlib
from http.server import ThreadingHTTPServer
import io
from pathlib import Path
from shutil import which
from threading import Thread
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from browser import ZIP
from clubupgrade49 import Pages,PREFIX
from mobile import seed_next_draw

# Lees de echte save, zonder gegevens toe te voegen of lokale writes over te nemen.
READ="""async()=>{
 const db=await new Promise((ok,no)=>{
  const q=indexedDB.open('soccer-stars-leagues-v1');
  q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error);
 });
 try{
  const w=await new Promise((ok,no)=>{
   const q=db.transaction('records','readonly').objectStore('records').get('ssl-23901-c0');
   q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)
  });
  const t=w.teams.c0;
  return {club:w.club,year:w.year,day:w.day,seed:w.seed,cash:t.cash,training:w.training??null,
   trainer:t.boss20.id,formation:t.formation,order:t.roster.map(x=>[x.id,x.mood17.role,x.week17]),
   people:Object.fromEntries(t.roster.map(x=>[x.name,{id:x.id,
    plan:x.rel21?.minutes34??null,next:x.rel21?.later34??null,pact:x.mood17?.promise20??null}]))};
 }finally{db.close()}
}"""

def trial(p):
    def done():
        expect(p.locator('body')).not_to_have_attribute('aria-busy','true',timeout=90000)
    def tap(key,root=None):
        target=(root or p).locator('[data-act="'+key+'"]:visible').first
        target.tap()
        done()
    def skip():
        if p.locator('[data-act=guideSkip]:visible').count():
            tap('guideSkip')
    def room():
        tap('tab:Selectie')
        tap('go15:Selectie:Kleedkamer')
        expect(p.locator('.sqLink[data-act^="talk20:"]').first).to_be_visible()
    def restart():
        done()
        p.reload()
        p.locator('.hero31 [data-act^="load:"]').first.tap()
        expect(p.locator('.bar15')).to_contain_text('PSV',timeout=60000)
        done()
        skip()
        room()
    def read():
        done()
        return p.evaluate(READ)
    sheet=p.locator('#sheet')
    thread=sheet.locator('#thread31')
    pact=thread.locator('.pact21')
    draft=thread.locator('.choice34 b')
    log=thread.locator('[role="log"]')
    def choose(key):
        button=thread.locator('[data-act="'+key+'"]')
        expect(button).to_have_count(1)
        # Tik daadwerkelijk op de samenvattingen van gesloten groepen. De
        # knop kan onder Meer mogelijkheden én een tweede gesloten groep staan.
        for _ in range(3):
            if button.is_visible():break
            summaries=button.locator('xpath=ancestor::details[not(@open)]/summary')
            visible=[s for s in summaries.all() if s.is_visible()]
            assert visible,(key,thread.inner_text())
            visible[0].tap()
        button.tap()
        done()
        if key.startswith('reply21:'):
            expect(thread.locator('#options31')).not_to_have_attribute('inert','',timeout=60000)
            expect(thread.locator('#options31 [role=alert]')).to_have_count(0)
    def enter(person,topic):
        pid=people[person]['id']
        tap('talk20:'+pid,p.locator('#app'))
        expect(thread).to_have_attribute('data-person',pid)
        choose('topic21:'+pid+':'+topic)
        def reply(k):choose(f'reply21:{pid}:{k}:{topic}')
        return reply
    def close():
        tap('close',thread.locator('.exit31'))
        expect(sheet).to_be_hidden()
    def same(s):
        for k in ('club','year','day','seed','cash','training','trainer','formation','order'):
            assert s.get(k)==first.get(k),(k,s.get(k),first.get(k))
    p.set_default_timeout(25000)
    p.emulate_media(reduced_motion='reduce')
    expect(p.locator('.landing31')).to_be_visible()
    tap('setup:career')
    sheet.locator('[data-act^="pickleague:"]').filter(has_text='Nederland').tap()
    sheet.locator('[data-act^="pickdivision:"]').first.tap()
    tap('pickteam:c0')
    seed_next_draw(p,23901)
    tap('newcareer')
    tap('ct34:sign:c0')
    expect(p.locator('.bar15')).to_contain_text('PSV',timeout=60000)
    skip()
    room()
    first=read()
    assert (first['trainer'],first['club'],first['year'],first['day'])==('me','c0',1,0)
    people=first['people']
    assert not first['training'] and not any(x['pact'] for x in people.values())
    print('Nieuwe trainer PSV, S1 dag 0,',len(people),'eigen spelers')
    # De seed bepaalt twee verschillende normale reacties. De proef
    # accepteert geen vrijwillige afspraak die al als toezegging is geboekt.
    for person,asked,reply,phrase in [
        ('Wout de Vries',54,54,'Ik houd het bij 54 minuten'),
        ('Boaz Kuipers',227,197,'Dan kunnen we uitkomen op 197 minuten')]:
        tell=enter(person,'time')
        tell('minutes34')
        expect(draft).to_have_text(f'Concept · {asked} minuten')
        tell('counter34')
        expect(draft).to_have_text(f'Concept · {reply} minuten')
        expect(log).to_contain_text(phrase)
        expect(thread.locator('[data-act*=":counter34:"]')).to_have_count(0)
        tell('outlook11')
        expect(log).to_contain_text(f'voorstel van {reply} minuten is nog niet bevestigd')
        if asked==reply:
            tell('plain')
            expect(log).to_contain_text('Dat valt me tegen')
            tell('reviewLater34')
            expect(log).to_contain_text('Laten we op 12 jul verder praten')
            expect(thread.locator('[data-act*=":reviewLater34:"]')).to_have_count(0)
        expect(pact).to_have_count(0)
        close()
        saved=read()
        same(saved)
        info=saved['people'][person]
        assert info['plan']['goal']==reply and info['plan']['countered'] and not info['pact'],info
        if asked==reply:assert info['next']['day']==7 and info['next']['year']==1
        print(person,asked,'→',reply,'min, concept zonder toezegging',info['next'])
    restart()
    assert read()['people']==saved['people']
    tell=enter('Boaz Kuipers','time')
    expect(draft).to_have_text('Concept · 197 minuten')
    tell('confirm34')
    expect(pact).to_contain_text('0 van 197 minuten')
    expect(pact).to_contain_text('Nog 3 beschikbare duels')
    expect(draft).to_have_count(0)
    choose('go15:Tactiek:Opstelling')
    expect(sheet).to_be_hidden()
    expect(p.locator('#app #coach22 #display345')).to_be_visible()
    expect(p.locator('#formation [data-slot]')).to_have_count(5)
    same(read())
    print('Toezegging 197 minuten → opstelling met vijf schijven. Geen automatische spelerwissel.')
    room()
    tell=enter('Stijn Vos','time')
    tell('try-start')
    expect(pact).to_contain_text('Intentie')
    expect(pact).to_contain_text('Eenmaal in de basis')
    choose('topic21:'+people['Stijn Vos']['id']+':agreement')
    expect(pact).to_contain_text('Intentie')
    close()
    saved=read()
    same(saved)
    bo=saved['people']['Boaz Kuipers']
    assert not bo['plan'] and not bo['next']
    for name,kind,goal,hard in [('Boaz Kuipers','minutes',197,True),('Stijn Vos','start',1,False)]:
        a=saved['people'][name]['pact']
        assert (a['kind'],a['goal'],a['hard'],a['coach'],a['left'],a['total'])==(kind,goal,hard,'me',3,0),a
    assert sum(bool(q['pact']) for q in saved['people'].values())==2
    print('Persoonlijke belofte en intentie gescheiden in de opslag.')
    tell=enter('Milan Hoekstra','training')
    tell('focus')
    expect(log).to_contain_text('massa als aandachtspunt')
    slot=next(i for i,row in enumerate(first['order']) if row[0]==people['Milan Hoekstra']['id'])
    choose(f'player:{slot}:Groei')
    expect(sheet.locator('.passport344 > b')).to_have_text('Milan Hoekstra')
    sheet.locator('#trainattr').select_option('mass')
    expect(sheet.locator('.yield49')).to_contain_text('massa')
    slots=sheet.locator('.slots49 input')
    book=sheet.locator('.blockBook49')
    expect(slots).to_have_count(7)
    for check in slots.all():
        if check.is_checked():check.tap()
    expect(book).to_be_disabled()
    expect(sheet.locator('.yield49')).to_contain_text('Kies minstens één dag')
    slots.first.tap()
    expect(book).to_be_enabled()
    tap('close',sheet)
    expect(sheet).to_be_hidden()
    restart()
    last=read()
    same(last)
    assert last['people']==saved['people']
    tell=enter('Boaz Kuipers','time')
    tell('outlook11')
    expect(log).to_contain_text('Onze afspraak over 197 minuten blijft voor mij staan.')
    expect(thread.locator('[data-act*=":minutes34:"]')).to_have_count(0)
    close()
    tap('talk20:'+people['Wout de Vries']['id'],p.locator('#app'))
    expect(thread).to_contain_text('Vervolggesprek op 12 jul')
    expect(pact).to_have_count(0)
    close()
    same(read())
    print('PASS: trainingsadvies → juiste speler, nul sessies geblokkeerd, annuleren zonder betaling. Na herladen dezelfde toezegging, intentie en vervolgdatum.')

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--archive',type=Path,default=ZIP)
    data=parser.parse_args().archive.read_bytes()
    print('ZIP',hashlib.sha256(data).hexdigest())
    with ZipFile(io.BytesIO(data)) as archive,ThreadingHTTPServer(('127.0.0.1',0),Pages) as server,sync_playwright() as pw:
        server.version=(1,archive)
        server.hits=Counter()
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            with browser.new_context(locale='nl-NL',viewport=dict(width=390,height=844),is_mobile=True,has_touch=True,service_workers='block') as context:
                page=context.new_page()
                errors=[]
                page.on('pageerror',lambda e: errors.append(str(e)))
                page.goto(f'http://127.0.0.1:{server.server_port}'+PREFIX)
                trial(page)
                assert not errors,errors
        finally:
            browser.close()
            server.shutdown()

if __name__=='__main__':main()
