"""Start zonder vermogen, verdien loon bij Arsenal en zoek een trainer voor een eigen club in Kaatsvoetbal."""
from argparse import ArgumentParser
from pathlib import Path
from re import search
from shutil import which
from playwright.sync_api import sync_playwright,expect
import rollenvergelijking49 as r
from rollenvergelijking49 import touch,capture,go,local

def summary(p):
    return p.evaluate("()=>[cm.country,cmTeam(cm.my)?.name,cm.season,cm.round,K12.ct.wealth(),cm.k12?.unemp,K12.ct.mine()?.w,cm.phase]")

def exists(p,key):return p.locator(key+':visible').count()

def confirm(p):
    if exists(p,'dialog[open] [data-j]'):
        p.wait_for_timeout(320)
        touch(p,'dialog[open] [data-j]')
        p.wait_for_timeout(250)

def sign(p,subject):
    # De fictieve manager kan in 18 ook via het toetsenbord tekenen.
    if p.evaluate('KAATS_VERSION')=='17.0':
        confirm(p)
        return
    dialog=p.locator('dialog[open].k17hz')
    expect(dialog).to_contain_text(subject)
    expect(dialog.locator('[data-hz=ja]')).to_be_disabled()
    p.wait_for_timeout(310)
    dialog.locator('[data-hz=typ]').tap()
    dialog.locator('.k17hz-t input:visible').fill('Manager')
    dialog.locator('[data-hz=ja]').tap()
    expect(dialog).to_have_count(0,timeout=20000)
    confirm(p)

def club(p):
    touch(p,'#k75NewCareer')
    expect(p.locator('#mStartFixed')).to_be_checked()
    touch(p,'#k14SuPick')
    touch(p,'[data-pkc=Engeland]')
    touch(p,'[data-pkd="0"]')
    capture(p,'keuze')
    touch(p,'[data-pkpick="Engeland|c0"]')
    touch(p,'[data-k14f=single]')
    capture(p,'club')
    touch(p,'#cmNew')
    expect(p.locator('[data-k13nav=menu]').first).to_be_visible(timeout=60000)
    p.wait_for_timeout(900)
    capture(p,'start')
    print(summary(p),flush=True)

def income(p):
    seen=None
    for i in range(50):
        state=summary(p)
        print(i,state,p.locator('#k13DayIn').inner_text()[:56].replace('\n',' '),flush=True)
        if state[4]>=475 or state[5]:break
        stamp=(state,p.evaluate('K121.now()'),p.locator('#k13DayIn').inner_text())
        if seen==stamp:break
        seen=stamp
        if exists(p,'[data-k13d=ff]'):
            touch(p,'[data-k13d=ff]')
            p.wait_for_timeout(600)
            p.wait_for_function('()=>!K13ff()',timeout=390000)
            p.wait_for_timeout(440)
        elif exists(p,'#k13Opts summary'):
            if not exists(p,'#cmSim'):touch(p,'#k13Opts summary')
            if not exists(p,'#cmSim'):break
            capture(p,'speeldag'+str(i))
            touch(p,'#cmSim')
            p.wait_for_timeout(700)
            confirm(p)
            expect(p.locator('#wOverlay')).not_to_be_visible(timeout=390000)
            p.wait_for_timeout(580)
        elif exists(p,'[data-k13d=next]'):
            touch(p,'[data-k13d=next]')
            p.wait_for_timeout(1300)
        else:break
        p.wait_for_function('()=>!K13ff()&&!K17TEK.rust&&!wWorking&&!cmBusy()',timeout=390000)
        if exists(p,'dialog[open]') or not exists(p,'#k13DayIn'):break
    capture(p,'later')
    return summary(p)[4]

def played(p):
    state=summary(p)
    go(p,'squad/squad')
    touch(p,'[data-k13prof]')
    expect(p.locator('#k76CloseProfile')).to_be_visible()
    games=p.evaluate("()=>cmTeam(cm.my).players[0].stats?.games||0")
    count=p.locator('.k76statgrid div').filter(has_text='Wedstrijden').locator('strong')
    expect(count).to_have_text(str(games))
    if exists(p,'.k16pc summary'):touch(p,'.k16pc summary')
    capture(p,'spelersloopbaan')
    print('Wedstrijden op spelerskaart',games,flush=True)
    touch(p,'#k76CloseProfile')
    assert summary(p)==state
    touch(p,'[data-k13nav=home]')

def quote(p):
    terms=p.locator('body').inner_text()
    def euros(label):
        match=search(label+r'[^€\n]*€\s*([0-9.]+)',terms)
        assert match,label
        return int(match.group(1).replace('.',''))
    licence=euros('Clublicentie van de bond')
    setup=euros('Organisatie')
    transfer=euros('Startkapitaal naar de clubkas')
    total=euros('Van je rekening')
    assert transfer==300000 and total==transfer+licence+setup
    assert euros('Club oprichten voor')==total
    print('licentie',licence,'organisatie',setup,'overdracht',transfer,'totaal',total,flush=True)
    return total/1000

def founding(p,private):
    go(p,'mij/finance')
    capture(p,'geld')
    go(p,'mij/found')
    capture(p,'stap1')
    start=p.locator('[data-k16fi=c]')
    if start.is_visible():start.select_option('Nederland')
    else:
        p.locator('button.k14sel:visible').filter(has_text='Engeland').first.tap()
        touch(p,'dialog[open] [data-v=Nederland]')
    for key,text in [('name','VV Kompas Zuid'),('city','Gouda'),('abbr','KZ')]:
        p.locator('[data-k16fi='+key+']').fill(text)
    touch(p,'[data-k16f=next]')
    capture(p,'stap2')
    touch(p,'[data-k16f=next]')
    capture(p,'stap3')
    touch(p,'[data-k16f=coach][data-v=later]')
    p.locator('#k16fCap').fill('300000')
    p.locator('#k16fCap').blur()
    capture(p,'kosten')
    expect(p.locator('#k16fNext2')).to_be_enabled()
    touch(p,'#k16fNext2')
    capture(p,'stap4')
    price=quote(p)
    assert price<=private
    touch(p,'[data-k16f=go]')
    p.wait_for_timeout(600)
    sign(p,'VV Kompas Zuid')
    capture(p,'opgericht')
    print('voor',private,'na',summary(p),flush=True)
    return price

def clubsummary(p,id):
    return p.evaluate("""id=>{
        const team=K12.own.S('Nederland').teams[id];
        return [team.name,team.cash,team.coach?.leeg?null:team.coach?.name,team.coach?.ct?.w];
    }""",id)

def recruit(p,private,price):
    expect(p.locator('body')).to_contain_text('VV KOMPAS ZUID',use_inner_text=True)
    after=summary(p)
    assert after[1]=='Arsenal' and after[4]==private-price,after
    route='[data-k13go^="eig/trainer#Nederland~"]'
    id=p.locator(route).first.get_attribute('data-k13go').split('~')[-1]
    before=clubsummary(p,id)
    print('voor aanstelling',before,flush=True)
    assert before[0]=='VV Kompas Zuid' and before[1]==300 and not before[2]
    touch(p,route)
    capture(p,'clubtrainer')
    offers='[data-m17e^="ben|"]'
    candidates=p.locator(offers+':visible').all()
    market=not candidates
    if market:
        touch(p,'[data-m17e=markt]')
        touch(p,'[data-k17t="sub|vrij"]')
        capture(p,'markt')
        candidates=p.locator('[data-k17p^="~"]:visible').all()[::-1]
    attempts=[]
    for candidate in candidates:
        if market:
            name=candidate.get_attribute('data-k17p')[1:].split('|')[0]
            candidate.tap()
            touch(p,'[data-k17pa^="ben|"]')
        else:
            name=candidate.get_attribute('data-m17e').split('|')[-1]
            candidate.tap()
        p.wait_for_timeout(640)
        if not exists(p,'[data-m17=teken]'):
            if market and exists(p,'#k13Sheet button[data-close]'):touch(p,'#k13Sheet button[data-close]')
            result=p.evaluate('''([id,name])=>{
                const offer=(K12.state().ei||[]).find(x=>x.c==='Nederland'&&x.id===id&&x.n===name);
                return [offer?.st,offer?.why];
            }''',[id,name])
            assert result[0]=='nee' and result[1],(name,result)
            attempts.append(name)
            print('bedankt',name,result[1],flush=True)
            continue
        capture(p,'voorwaarden')
        touch(p,'[data-m17=teken]')
        capture(p,'bevestiging')
        sign(p,name)
        if exists(p,'[data-m17=dicht]'):touch(p,'[data-m17=dicht]')
        capture(p,'aangesteld')
        hired=clubsummary(p,id)
        print('na aanstelling',hired,summary(p),flush=True)
        assert hired[2]==name and hired[3]>0,hired
        assert hired[1]<=before[1] and summary(p)==after
        if exists(p,'[data-m17e=weg]'):
            touch(p,'[data-m17e=weg]')
            expect(p.locator('dialog[open]').last).to_contain_text(name)
            capture(p,'ontslagvraag')
            p.wait_for_timeout(350)
            touch(p,'dialog[open] [data-n]')
            assert clubsummary(p,id)==hired and summary(p)==after
            touch(p,'[data-m17e=weg]')
            p.wait_for_timeout(350)
            confirm(p)
            capture(p,'na-ontslag')
            left=clubsummary(p,id)
            print('na ontslag',left,summary(p),flush=True)
            assert left[2]!=name and left[1]<=hired[1] and summary(p)==after
        return
    assert attempts and len(attempts)==len(candidates)
    assert clubsummary(p,id)==before and summary(p)==after
    capture(p,'afwijzingen')
    print(len(attempts),'afwijzingen. Clubkas, werkgever en vermogen gelijk.',flush=True)

def run(p):
    club(p)
    private=income(p)
    assert private>=475,private
    played(p)
    price=founding(p,private)
    recruit(p,private,price)

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--kaatsvoetbal',type=Path,required=True)
    args.add_argument('--shots',type=Path,default=Path('dist/baan'))
    opt=args.parse_args()
    r.folder=opt.shots
    r.folder.mkdir(parents=True,exist_ok=True)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            with local(browser,opt.kaatsvoetbal) as p:
                try:run(p)
                except Exception:
                    capture(p,'einde')
                    raise
        finally:browser.close()
