"""Controleer op mobiel of dezelfde sportieve en financiële betekenis herkenbaar blijft.

Eén Chromium-proces, vier geïsoleerde nieuwe carrières. Serveer de Pages-ZIP
direct vanaf een lokaal subpad. De controle heeft geen uitgepakte kopie nodig.
"""
from argparse import ArgumentParser
from collections import Counter,defaultdict
from hashlib import sha256
from http.server import ThreadingHTTPServer
from pathlib import Path
import re
from shutil import which
from threading import Thread
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from clubkleuren346 import CLUBS
from clubselectie345 import pair
from clubupgrade49 import Pages,PREFIX
from facilities import ZIP,tap
from mobile import act,seed_next_draw
from terugroute49 import finish


def rgb(text):
    return tuple(map(int,re.fullmatch(r'rgb\((\d+), (\d+), (\d+)\)',text).groups()))


def mint(color):
    r,g,b=rgb(color)
    return g>=170 and b>=125 and min(b,g)>r+30 and b<g+25


def neutral(color):
    levels=rgb(color)
    return min(levels)>=150 and max(levels)-min(levels)<=65


def rating(text):
    n=float(text.replace('≈','').strip().replace(',','.'))
    assert 0<=n<=99,n
    return next(color for bound,color in [(83,'5be6c7'),(73,'74df86'),(65,'ffdb58'),(55,'ffb36b'),(0,'ff988a')] if n>=bound)


def euro(text):
    return int(text.rsplit('·',1)[-1].replace('−','-').replace('€','').replace('.','').replace(' ','').replace('\xa0',''))


def examine(p,member,found,errors):
    club,division,name,primary,second=member
    p.set_default_timeout(25000)
    p.set_viewport_size(dict(width=390,height=844))
    p.emulate_media(reduced_motion='reduce')
    act(p,'setup:career')
    sheet=p.locator('#sheet[open]')
    sheet.locator('[data-act^="pickleague:"]').filter(has_text='Nederland').tap()
    sheet.locator('[data-act^="pickdivision:"]').nth(division).tap()
    act(p,'pickteam:'+club)
    seed_next_draw(p,23903)
    act(p,'newcareer')
    act(p,'ct34:sign:'+club)
    expect(p.locator('.bar15')).to_contain_text(name,timeout=45000)
    if p.locator('[data-act=guideSkip]').count():tap(p,'guideSkip')
    kit=p.locator('.bar15').evaluate("""e=>['--ssl-club','--ssl-trim'].map(k=>getComputedStyle(e).getPropertyValue(k).trim().toLowerCase())""")
    assert kit==[primary,second],(name,kit)
    counts=Counter()

    def compare(key,color,correct):
        counts[key]+=1
        found[key].add(color)
        if not correct:errors.add((name,key,color))

    def check_color(key,selector,prop='color',check=mint,pseudo=None):
        items=p.locator(selector).evaluate_all("""(xs,args)=>xs.map(e=>getComputedStyle(e,args[1])[args[0]])""",[prop,pseudo])
        assert items,(name,key,selector)
        for actual in items:compare(key,actual,check(actual))

    def check_rating(key,selector,background=False,estimated=False):
        items=p.locator(selector).evaluate_all("""xs=>xs.map(e=>[
            [...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim(),
            getComputedStyle(e).color,getComputedStyle(e).backgroundColor])""")
        assert items,(name,key)
        for text,ink,bg in items:
            assert text.startswith('≈')==estimated,(name,key,text)
            value=rating(text)
            color=bg if background else ink
            compare(key+' #'+value,color,rgb(color)==tuple(bytes.fromhex(value)))

    def cards():
        data=p.locator('.core346 .stat31 b').evaluate_all("""xs=>xs.map(e=>[
            e.parentElement.querySelector('small').textContent,e.textContent,e.className,getComputedStyle(e).color])""")
        assert [x[0] for x in data]==['Vertrouwen','Doelstelling','Clubkas','Licentie'],data
        states={'positive346':'53f2af','warning346':'ffce70','negative346':'ff928f'}
        for label,text,tone,color in data[2:]:
            compare(label+' '+tone,color,rgb(color)==tuple(bytes.fromhex(states[tone])))
            if label=='Clubkas':
                assert tone==('negative346' if euro(text)<0 else 'positive346')
        return data

    home=cards()
    p.locator('.bar15 .homeClub345').tap()
    check_rating('Clubrating','.headRating345 b')
    expect(sheet.locator('.prFans meter')).to_have_attribute('value','50')
    check_color('Supporters','.prFans meter','accentColor')
    sheet.locator('.prTabs [data-key=prestige]').tap()
    tracks=sheet.locator('.prTrack').evaluate_all("""xs=>xs.map(e=>[
        parseFloat(e.querySelector('i').style.width),
        parseFloat(e.querySelector('b').textContent.replace(',','.'))])""")
    assert tracks and all(abs(width-value)<=.051 for width,value in tracks),tracks
    tap(p,'close')

    tap(p,'tab:Menu')
    tap(p,'go15:Competities:')
    p.locator('.pages15 .stand22 tbody tr:not(.my22) .tableclub').first.tap()
    check_rating('Schatting','.headRating345 b',estimated=True)
    sheet.locator('.coach345').tap()
    expect(sheet.locator('.coach346')).to_be_visible()
    if sheet.locator('.barCoach346 i').count():
        check_color('Trainerprofiel','#sheet .barCoach346 i','backgroundColor',pseudo='::before')
    tap(p,'close')

    tap(p,'tab:Menu')
    tap(p,'go15:Bestuur:')
    assert cards()==home
    levels=p.locator('.boardSites346 progress').evaluate_all("""xs=>xs.map(e=>[
        e.value,e.max,e.parentElement.textContent.trim()])""")
    assert len(levels)==3 and all(maximum==10 and text==(f'{n} / 10' if n else 'Afwezig')
                                   for n,maximum,text in levels),levels
    check_color('Vertrouwen','.board346 .core346 progress','accentColor')

    tap(p,'tab:Menu')
    tap(p,'go15:Trainer:')
    check_rating('Trainersniveau','.coach346 .coachLevel346')
    p.locator('[data-coach-tab346="Kwaliteit"]').first.tap()
    check_color('Trainerskwaliteiten','.coach346 .grade32 i','backgroundColor')

    tap(p,'tab:Transfers')
    tap(p,'go15:Scout:Zoeken')
    for tab in ['Rapporten','Jeugd']:
        tap(p,'go15:Scout:'+tab)
        check_color(tab,'.meters346 .meterBar346 i','backgroundColor')

    tap(p,'tab:Selectie')
    check_rating('Spelersrating','.own345 .stat345 .grade345',background=True)
    pair(p,'worth','salary')
    for col in ['worth','salary']:
        check_color(col,'.own345 [data-value345="'+col+'"] .cash345',check=neutral)
    tap(p,'go15:Selectie:Fitheid')
    check_rating('Medisch overzicht','.sqCard .ssl-rating346',background=True)
    check_color('Selectiestatus','.sqState:not(.sqWatch,.sqOut) b')
    check_color('Energie','.sqState:not(.sqWatch,.sqOut) .sqMeter i','backgroundColor')

    # Na een echte dag zijn er twee meetpunten, ook als het saldo gelijk bleef.
    tap(p,'tab:Kalender')
    act(p,'nextday')
    finish(p)
    tap(p,'tab:Menu')
    tap(p,'go15:Geld:')
    chart=p.locator('.books346 .trend31')
    expect(chart).to_be_visible()
    history=chart.locator('circle').evaluate_all("""xs=>xs.map(e=>[
        Number(e.getAttribute('cx')),Number(e.getAttribute('cy')),e.textContent])""")
    legend=p.locator('.books346 .legend31 small').all_text_contents()
    assert len(history)==2 and [r[2] for r in history]==legend,history
    (x,y,old),(x2,y2,now)=history
    assert x<x2 and (y>y2)==(euro(old)<euro(now)) and (y<y2)==(euro(old)>euro(now)),history
    assert euro(now)==euro(p.locator('.treasury49 h2').inner_text())
    ring=p.locator('.books346 .ring346')
    if ring.count():
        values=p.locator('.mix346 .money346 b').all_text_contents()
        income,expenses,delta=map(euro,values)
        percentage=ring.evaluate("e=>parseFloat(e.style.getPropertyValue('--pct'))")
        assert abs(delta-income-expenses)<=1 and abs(delta-(euro(now)-euro(old)))<=1
        assert abs(percentage-100*income/(income-expenses))<.1
        colors=ring.evaluate("e=>getComputedStyle(e).backgroundImage")
        assert 'rgb(83, 242, 175)' in colors and 'rgb(255, 136, 133)' in colors,colors
    # De lijn mag de clubkleur dragen. Het bedrag zelf communiceert het teken.
    sums=p.locator('.treasury49 h2,.ledgerStat346 b,.books346 .positive346,.books346 .negative346')
    for text,color in sums.evaluate_all('xs=>xs.map(e=>[e.textContent,getComputedStyle(e).color])'):
        if '€' not in text:continue
        n=euro(text)
        if not n:continue
        label,token=('Positief','53f2af') if n>0 else ('Negatief','ff928f')
        compare(label,color,rgb(color)==tuple(bytes.fromhex(token)))
    # Leg het gesprek pas na de kasmeting voor. Het bestuur bepaalt het antwoord.
    tap(p,'tab:Menu')
    tap(p,'go15:Trainer:')
    tap(p,'go15:Trainer:Contract')
    tap(p,'ct34:invite:'+club)
    status=sheet.locator('.ctStatus strong')
    expect(status).to_be_visible()
    answer=status.inner_text()
    assert answer.strip()
    check_color('Gespreksstatus','#sheet .ctStatus strong',check=neutral)
    print(name,sum(counts.values()),'kleurmetingen, contract',answer,'kas',euro(old),'naar',euro(now),
          'faciliteiten',[x[0] for x in levels],'prestigebalken',len(tracks),flush=True)
    return counts


def run(browser,base):
    colors=defaultdict(set)
    alerts=set()
    counts=Counter()
    for club in CLUBS:
        errors=[]
        with browser.new_context(locale='nl-NL',is_mobile=True,has_touch=True,service_workers='block') as context:
            page=context.new_page()
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.goto(base)
            counts.update(examine(page,club,colors,alerts))
            assert not errors,errors
    assert counts['Positief'] and counts['Negatief'] and counts['Trainerprofiel']
    print('Metingen',sum(counts.values()),dict(counts))
    variable={k:sorted(v) for k,v in colors.items() if len(v)>1}
    print('Verschillende kleuren bij gelijke betekenis',variable)
    assert not variable and not alerts,sorted(alerts)
    print('OK clubaccent, ratings, voortgang, status, financiën en grafieken.')


if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    opt=args.parse_args()
    print('SHA-256',sha256(opt.archive.read_bytes()).hexdigest())
    with sync_playwright() as pw,ZipFile(opt.archive) as source,ThreadingHTTPServer(('127.0.0.1',0),Pages) as server:
        server.version=(1,source)
        server.hits=Counter()
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            run(browser,'http://127.0.0.1:'+str(server.server_port)+PREFIX)
        finally:
            browser.close()
            server.shutdown()
