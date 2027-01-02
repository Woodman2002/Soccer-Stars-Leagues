"""Controleer echte euro's in de begroting vanaf de eerste aanstelling, zonder import of mutatie.
Vanuit de projectmap:
python3 tests/begroting346.py
"""
from collections import Counter
from decimal import Decimal, ROUND_HALF_UP
from hashlib import sha256
from http.server import ThreadingHTTPServer
import argparse, io, re
from pathlib import Path
from shutil import which
from threading import Thread
from zipfile import ZipFile
from playwright.sync_api import expect, sync_playwright
from browser import ZIP
from clubupgrade49 import Pages, PREFIX
from mobile import seed_next_draw

CLUBS={'c0':(0,'PSV'),'c2':(0,'Ajax'),'c14':(1,'Excelsior')}
SEED=23901
READ="""async key=>{
 const db=await new Promise((ok,no)=>{
  const req=indexedDB.open('soccer-stars-leagues-v1');
  req.onsuccess=()=>ok(req.result);req.onerror=()=>no(req.error)
 });
 try{
  const w=await new Promise((ok,no)=>{
   const q=db.transaction('records','readonly').objectStore('records').get(key);
   q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error);
  });
  const t=w.teams[w.club];
  return {id:w.club,day:w.day,year:w.year,days:w.long16?320:172,seed:w.seed,opening:t.opening,cash:t.cash,start9:t.start9,
   flows:t.flows,licenceYear:t.licenceYear9,trainer:t.boss20.id,debt:t.debt20||0,
   media:t.media44?.status==='signed'?t.media44.advance:0,liability:t.commerce9?.deferred||0,
   late:t.playerDue11||0,coachDue:t.salaryDue22||0,escalator:t.payAdjustment||0,
   construction:t.construction,fixtures:w.fixtures.filter(f=>f.sc&&[f.h,f.a].includes(t.id)).length,
   bills:w.globe20.bills.filter(x=>x.from===w.club||x.to===w.club),
   contracts:t.roster.map(x=>[x.id,x.week17,x.loan||null]),coach:w.private21?.contract?.pay};
 }finally{db.close()}
}"""

def tap(p,key,scope=None):
    (scope or p).locator(f'[data-act="{key}"]:visible').first.tap()
    expect(p.locator('body')).not_to_have_attribute('aria-busy','true',timeout=120000)

def euro(k):
    # De wereld bewaart duizendtallen. Geen afronding bij het optellen van de schermregels.
    return (Decimal(str(k))*1000).quantize(Decimal('.01'))

def shown(value):
    v=''.join(value.split()).replace('−','-')
    assert re.fullmatch(r'[+-]?€(?:0|[1-9]\d{0,2}(?:\.\d{3})*)(?:,\d{2})?',v),value
    return Decimal(v.replace('€','').replace('.','').replace(',','.'))

def one(el):
    expect(el).to_be_visible()
    return shown(el.inner_text())

def rows(root,selector):
    values=root.locator(selector).evaluate_all("""rows=>rows.map(r=>{
      if(!r.getClientRects().length)throw Error('Verborgen rij: '+r.textContent);
      return [r.firstElementChild.innerText.trim(),r.children[1].innerText.trim()]
    })""")
    assert len(values)==len(dict(values)),values
    return {k:shown(v) for k,v in values}

def opened(root,title):
    summary=root.locator('summary').filter(has_text=re.compile('^'+re.escape(title)+'$')).first
    parent=summary.locator('..')
    if parent.get_attribute('open') is None:summary.tap()
    expect(parent).to_have_attribute('open','')
    return parent

def read(p,club):
    return p.evaluate(READ,f'ssl-{SEED}-{club}')

def start(p,club):
    division,name=CLUBS[club]
    expect(p.locator('.landing31')).to_be_visible()
    tap(p,'setup:career')
    sheet=p.locator('#sheet')
    sheet.locator('[data-act^="pickleague:"]').filter(has_text='Nederland').tap()
    sheet.locator('[data-act^="pickdivision:"]').nth(division).tap()
    tap(p,'pickteam:'+club)
    seed_next_draw(p,SEED)
    tap(p,'newcareer')
    tap(p,'ct34:sign:'+club)
    expect(p.locator('.bar15')).to_contain_text(name,timeout=60000)
    if p.locator('[data-act=guideSkip]:visible').count():tap(p,'guideSkip')
    assert read(p,club)['day']==0

def advance(p,day):
    tap(p,'tab:Kalender')
    tap(p,'go15:Kalender:Maand')
    tap(p,'day:'+str(day),p.locator('.month-grid'))
    card=p.locator('#agenda346 .jump346')
    expect(card.locator('input:checked')).to_have_count(0)
    tap(p,'arrive:'+str(day),card)
    if p.locator('#sheet[open]').count():
        tap(p,'expire21:arrive:'+str(day),p.locator('#sheet'))
    for _ in range(10):
        if f'{day+5} jul' in p.locator('.bar15').inner_text():return
        print('Tussenstop:',p.locator('.bar15').inner_text().replace('\n',' '),'·',p.locator('#toast').inner_text()[:100],flush=True)
        tap(p,'nextday')
        if p.locator('#sheet[open]').count():
            tap(p,'expire21:nextday',p.locator('#sheet'))
    raise AssertionError('Doeldatum niet bereikt')

def check_layout(p):
    original=p.viewport_size
    try:
        for width in (320,359,360,375,390,520,521,820):
            p.set_viewport_size(dict(width=width,height=original['height']))
            layout=p.locator('.financial346').evaluate_all("""groups=>{
                const rect=e=>e.getBoundingClientRect();
                return groups.map(g=>({
                    top:rect(g).top,bottom:rect(g).bottom,width:rect(g).width,
                    cards:Array.from(g.children,card=>{
                        const title=rect(card.querySelector('span')),icon=rect(card.querySelector('svg'));
                        return {top:rect(card).top,width:rect(card).width,
                            left:icon.right<=title.left,overflow:[card,...card.children]
                                .some(el=>el.clientWidth>0&&el.scrollWidth>el.clientWidth+1)};
                    })
                }))
            }""")
            assert len(layout)==2 and layout[1]['top']-layout[0]['bottom']>=7,(width,layout)
            for row in layout:
                a,b,c=row['cards']
                assert a['top']==b['top'] and (b['top']==c['top'] or c['width']==row['width']),(width,row)
                assert not any(card['overflow'] for card in row['cards']),(width,row)
                if width>=521:assert all(card['left'] for card in row['cards']),(width,row)
    finally:
        p.set_viewport_size(original)

def check(p,club,day,first):
    a=read(p,club)
    assert (a['id'],a['year'],a['day'],a['seed'],a['trainer'])==(club,1,day,SEED,'me'),a
    # In deze korte openingsproef zijn er geen transfers en nog geen wedstrijden.
    assert not a['fixtures'] and not a['bills'] and not a['escalator'] and not any(l for _,_,l in a['contracts']),a
    assert a['contracts']==first['contracts']
    cash=euro(a['cash'])
    f={k:euro(v) for k,v in a['flows'].items() if isinstance(v,(float,int))}
    weekly=sum(euro(pay) for _,pay,_ in a['contracts'])
    late=euro(a['late'])
    booked=f.get('playerCost11',0)
    assert booked==(weekly if day==3 else 0),(booked,weekly,a)
    assert f.get('playerPaid11',0)+late==booked
    assert f.get('licence9',0)==(-2000 if day>=1 else 0),a
    coach=(euro(a['coach'])/52).quantize(Decimal(1),rounding=ROUND_HALF_UP) if day==3 else 0
    assert f.get('coachPaid11',0)+euro(a['coachDue'])==coach,(coach,a)
    annual=weekly*52
    rest=annual-booked+late
    tap(p,'tab:Menu')
    tap(p,'go15:Geld:')
    assert one(p.locator('.cashHeader346 h2'))==cash
    if not day:check_layout(p)
    cards=p.locator('.financial346 .ledgerStat346')
    actual=one(cards.filter(has_text='Geboekt resultaat').locator('b'))
    end=one(cards.filter(has_text='Verwachte eindkas').locator('b'))
    projected=one(cards.filter(has_text='Verwacht resultaat').locator('b'))
    # Geen toekomstige transfers of verbouwingen in deze proef. Alleen de
    # nog te betalen lonen en vooruitontvangen kaarten corrigeren de kas.
    assert projected==actual+end-cash+late+euro(a['coachDue'])+euro(a['liability']), (a,projected)
    expect(cards.filter(has_text='Licentie')).to_contain_text('Geen besluit')
    if day:
        tap(p,'go15:Geld:Prognose',p.locator('.payRoutes49'))
    else:
        cards.filter(has_text='Verwacht resultaat').tap()
    calc=p.locator('#resultForecast347')
    calc.locator('summary').tap()
    components=rows(calc,':scope > .moneyrow')
    assert components.pop('Verwacht resultaat')==projected==sum(components.values()),components
    assert components['Geboekt resultaat']==actual and components['Resterende kasmutatie']==end-cash,components
    brief=p.locator('.moneyBrief')
    assert one(brief.locator('.forecastLead49 strong'))==cash
    assert one(brief.locator('.base49 b'))==end
    alt=one(brief.locator('.gateScenario46 b')) if brief.locator('.gateScenario46').count() else None
    opened(brief,'Van kas naar eindstand')
    total=rows(brief,'dl > div')
    assert total.pop('Verwacht eindsaldo')==end
    assert total['Clubkas nu']==cash and total['Spelerslonen']==-rest,total
    assert sum(total.values())==end,(club,day,'beknopte uitleg',end,total)
    diff=one(brief.locator('.forecastLine49').filter(has_text='Verandering sinds vandaag').locator('b'))
    assert diff==end-cash,(diff,end,cash)
    paid=opened(p,'Hoe tellen lonen en termijnen mee?')
    payroll=rows(paid,':scope > .moneyrow')
    assert payroll['Loon over het hele seizoen']==annual
    assert payroll['Al als loonkosten geboekt']==-booked
    assert payroll['Daarvan nog onbetaald']==late and payroll['Nog te betalen']==rest
    sheet=opened(p,'Alle inkomsten en uitgaven')
    long=rows(sheet,':scope > .moneyrow')
    assert long.pop('Verwacht saldo aan het eind van het seizoen')==end
    assert sum(long.values())==end,(club,day,'uitgebreide uitleg',end,long)
    assert long['Clubkas nu']==cash and long['Spelerslonen nog te betalen']==-rest,long
    assert long.get('Bondslicentie',0)==(0 if day else -2000),long
    # In deze drie starts staan tot de eerste loonronde alleen de betaalde
    # licentie en op dag 3 de vaste ontvangsten en lonen in het kasboek.
    # Bereken de 4% roodstandsrente uit de werkelijke dagstanden, zonder
    # het bankmodel of de geraamde rente uit de spelmotor te hergebruiken.
    opening=euro(first['cash'])
    until_pay=opening-2000 if day else opening
    if day<3:assert cash==until_pay,a
    overdraft_days=max(0,-opening)*min(1,day)+max(0,-until_pay)*max(0,day-1)+max(0,-cash)*(a['days']-day)
    interest=(Decimal(overdraft_days)*Decimal('.04')/a['days']).quantize(Decimal(1),rounding=ROUND_HALF_UP)
    assert long.get('Roodstandsrente',0)==-interest,(long,interest)
    assert not a['debt']
    assert total['Vaste inkomsten en prijzengeld']==long['Vaste inkomsten die je nog krijgt']+long.get('Premie eindstand',0)
    assert total['Clubkosten en onderhoud']==sum(long.get(k,0) for k in ['Bondslicentie','Exploitatie','Na oplevering','Onderhoud'])
    assert total.get('Sponsor na kosten trainer en staf',0)==long.get('Restant sponsoring min personeel',0)
    tap(p,'go15:Geld:Boekhouding')
    entries=rows(p,'.entries346 .entry346')
    assert sum(entries.values())==cash-euro(a['opening']),(club,day,'kasboek',entries,cash,a)
    assert entries.get('Bondslicentie',0)==f.get('licence9',0)
    assert entries.get('Spelersloon betaald',0)==-f.get('playerPaid11',0)
    assert entries.get('Vaste inkomsten ontvangen',0)==f.get('fixed11',0)
    balance=rows(p.locator('.balance346'),':scope > .moneyrow')
    assert balance['Eigen vermogen bij aanvang']==euro(a['start9'])
    assert actual==balance['Geboekt resultaat']==balance['Eigen vermogen nu']-balance['Eigen vermogen bij aanvang']-balance['Kapitaalmutaties'],balance
    # De gebouwen blijven hier gelijk. Een lening, inleg of vooruitontvangst
    # is intussen geen winst. Nog te betalen loon wel als last verwerken.
    assert not a['construction'] and not f.get('projects') and not f.get('depot14'),a
    capital=sum(f.get(k,0) for k in ('ownerCapital21','takeover20','dividend21'))+(0 if a['media'] else f.get('investor',0))
    assert capital==balance['Kapitaalmutaties']
    profit=cash-euro(a['opening'])-sum(euro(a[k]) for k in ('debt','media','liability','late','coachDue'))-capital
    assert profit==actual,(profit,actual,a)
    tap(p,'go15:Geld:Toezicht')
    detail=opened(p.locator('.dossier11'),'Vooruitzichten')
    bond=rows(detail,':scope > .amount11')
    # Geen nog te innen transferbedragen of overdrachten in deze openingsdagen.
    assert bond['Eindkas volgens de bond']==end,bond
    assert read(p,club)==a,'Bekijken heeft zelf financiële of sportieve gegevens veranderd.'
    print(f'{CLUBS[club][1]} dag {day} · kas {cash:.0f} · resultaat {actual:+.0f} · eindkas {end:.0f} · met publiek {alt} · loon geboekt {booked:.0f} · achterstand {late:.0f} · resterend {rest:.0f} · trainer {coach:.0f} · rente {interest:.0f} · regels {len(total)}/{len(long)}/{len(entries)}',flush=True)
    tap(p,'tab:Overzicht')
    return long,f,end+interest

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--archive',type=Path,default=ZIP)
    parser.add_argument('--club',choices=CLUBS)
    args=parser.parse_args()
    blob=args.archive.read_bytes()
    print('ZIP',sha256(blob).hexdigest(),'· seed',SEED,flush=True)
    with ZipFile(io.BytesIO(blob)) as archive,ThreadingHTTPServer(('127.0.0.1',0),Pages) as srv,sync_playwright() as pw:
        srv.version=(1,archive)
        srv.hits=Counter()
        Thread(target=srv.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            for club in ([args.club] if args.club else CLUBS):
                with browser.new_context(locale='nl-NL',viewport=dict(width=390,height=844),is_mobile=True,has_touch=True,service_workers='block') as context:
                    p=context.new_page()
                    p.emulate_media(reduced_motion='reduce')
                    p.set_default_timeout(12000)
                    errors=[]
                    p.on('pageerror',lambda e: errors.append(str(e)))
                    p.goto(f'http://127.0.0.1:{srv.server_port}'+PREFIX)
                    start(p,club)
                    first=read(p,club)
                    fixed=[];baseline=[]
                    for day in (0,1,3):
                        if day:advance(p,day)
                        detail,flow,excl_interest=check(p,club,day,first)
                        baseline.append(excl_interest)
                        fixed.append(detail['Vaste inkomsten die je nog krijgt']+flow.get('fixed11',0))
                    assert len(set(fixed))==1,(club,fixed)
                    assert len(set(baseline))==1,(club,baseline)
                    assert not errors,errors
            print('PASS: echte nieuwe carrières, geboekte kas en resultaat, teller en details, geen mutatie bij raadplegen.',flush=True)
        finally:
            browser.close()
            srv.shutdown()

if __name__=='__main__':main()
