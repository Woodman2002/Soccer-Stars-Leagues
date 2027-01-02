"""KV-06, 07 en 11. Speel een afgescheiden ADO-carrière op Kaatsvoetbal 18 b2.

De browser raakt de knoppen aan. De controle leest het film- en wedstrijdblad
van de gespeelde partij. Zij schrijft geen standen, zetten of uitslagen voor.
"""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright,expect
from rollenvergelijking49 import local, go, touch
from clubstartvergelijking49 import exists, confirm, sign

HOME='[data-k13nav=home]'
SHEET='#k13Sheet button[data-close]'

def lees(p,code):
    return p.evaluate('()=>'+code)

def agenda(p):
    p.wait_for_function('()=>!K13ff()&&!K17TEK.rust&&!wWorking&&!cmBusy()',timeout=390000)
    expect(p.locator('#wOverlay')).not_to_be_visible(timeout=390000)

def verslag(p):
    item=p.locator('.k16log article:visible').filter(has_text='Bestuur').filter(has_text='Doelen').first
    expect(item).to_be_visible()
    return item.inner_text()

def voorstel(p):
    go(p,'club/board')
    eerst=lees(p,'cm.k10.board.goals[0].t')
    assert eerst in p.locator('body').inner_text()
    for k in ('[data-k17bz=praat]','[data-k16tk=doelen]','[data-k16kies=vraag]'):
        touch(p,k)
    expect(p.locator('#k13Sheet')).to_contain_text(eerst)
    touch(p,'[data-k16kies="d:0"]')
    if exists(p,'[data-k16kies=lager]'):
        touch(p,'[data-k16kies=lager]')
        if exists(p,'[data-k16kies=ja]'):
            print('Tegenvoorstel',p.locator('[data-k16kies=ja]').inner_text(),flush=True)
            touch(p,'[data-k16kies=ja]')
            p.wait_for_timeout(350)
            confirm(p)
    if exists(p,'[data-k16kies=stop]'):touch(p,'[data-k16kies=stop]')
    antwoord=p.locator('#k13Sheet').inner_text()
    print('Overleg',antwoord[-210:],flush=True)
    touch(p,SHEET)
    if 'Het antwoord komt rond' in antwoord:
        go(p,'talk/open')
        wacht=p.locator('.k16pr:visible').filter(has_text='Het bestuur denkt na')
        expect(wacht).to_be_visible()
        print('Uitgesteld',wacht.inner_text(),flush=True)
    else:
        go(p,'talk/log')
        print('Geschiedenis',verslag(p),flush=True)
    touch(p,HOME)
    touch(p,'[data-k13d=next]')
    agenda(p)
    touch(p,'[data-k17t="praat|e"]')
    touch(p,'[data-m17=teken]')
    sign(p,'ADO Den Haag')
    assert lees(p,'K12.ct.mine().w')>0

def naar_duel(p):
    for _ in range(70):
        agenda(p)
        if exists(p,'#k13Opts summary'):return True
        if exists(p,'[data-k13d=end]') or exists(p,'#cmNextSeason'):return False
        key='ff' if exists(p,'[data-k13d=ff]') else 'next'
        touch(p,'[data-k13d='+key+']')
    raise AssertionError('Geen volgend duel of seizoenseinde bereikt')

def speel(p):
    if not exists(p,'#cmSim'):touch(p,'#k13Opts summary')
    touch(p,'#cmSim')
    p.wait_for_timeout(550)
    confirm(p)
    agenda(p)
    print('Na spelen',lees(p,'[cm.season,cm.phase,cm.round,K16A.list()[0]?.x.sc]'),flush=True)

def begin(p):
    assert lees(p,'[KAATS_VERSION,KAATS_BUILD]')==['18.0','2']
    touch(p,'#k75NewCareer')
    expect(p.locator('#mStartFixed')).to_be_checked()
    touch(p,'#cmNew')
    expect(p.locator(HOME)).to_be_visible(timeout=90000)
    assert lees(p,'cmTeam(cm.my).name')=='ADO Den Haag'
    print('Wereld',lees(p,'[cm.v16.seed,cm.format,cm.k121.d]'),flush=True)
    go(p,'tactics/library')
    touch(p,'[data-k17s=bewaar]')
    p.locator('.k14in input:visible').fill('Laag blok')
    touch(p,'.k14in-ok')
    expect(p.locator('body')).to_contain_text('Laag blok',use_inner_text=True)
    assert lees(p,'K17T.lib()[0].f.length')==5
    voorstel(p)
    for _ in range(5):
        assert naar_duel(p)
        oid=lees(p,'[cmMine().home,cmMine().away].find(k=>k!==cm.my)')
        naam=lees(p,'cmTeam("'+oid+'").name')
        n=lees(p,'K16A.threat("'+oid+'").reduce((z,x)=>z+x.n,0)')
        go(p,'tactics/prep')
        touch(p,'[data-prep=scout]')
        expect(p.locator('body')).to_contain_text(naam,use_inner_text=True)
        print('Vóór aftrap',naam,n,'waarnemingen',flush=True)
        touch(p,HOME)
        speel(p)
        m=lees(p,'K16A.list()[0]')
        assert oid in [m['h'],m['a']]
        if any(t['o']=='goal' for t in m['x']['tr']):return oid,n,m
    raise AssertionError('Geen bewaarde treffer om terug te kijken')

def terugkijken(p,oid,n,m):
    x=m['x']
    assert all(len(vijf)==5 for helft in (x['f0'],x['f1'],*x['pl']) for vijf in helft)
    periodes=p.evaluate('id=>K17T.heeft(id).p',m['id'])
    assert [rij[0] for rij in periodes[:2]]==[0,1]
    assert sum(rij[2] for rij in periodes)==90
    volgorde=[m['me'],1-m['me']]
    assert [sum(q[i+3] for q in periodes) for i in [0,1]]==[x['sc'][j] for j in volgorde]
    assert periodes[0][3:5]==[x['hs'][j] for j in volgorde]
    wissels=[[p for p in b if p not in a] for a,b in zip(*x['pl'])]
    namen=lees(p,'Object.fromEntries(Object.values(cm.teams).flatMap(t=>t.players.map(p=>[p.id,p.name])))')
    print(m['hn'],m['an'],m['d'],'uitslag',x['sc'],'rust',x['hs'],'kaatsen',x['b'],
          'ingevallen',[[namen.get(k,k) for k in z] for z in wissels],
          'andere opstelling',[a!=b for a,b in zip(x['f0'],x['f1'])],flush=True)
    print('Per periode',[(q[2],q[3:5],q[5:7]) for q in periodes],flush=True)
    go(p,'tactics/replay')
    expect(p.locator('.k16score:visible')).to_contain_text('–'.join(map(str,x['sc'])))
    if exists(p,'[data-h="soort|goal"]'):touch(p,'[data-h="soort|goal"]')
    touch(p,'[data-h="tempo|0.25"]')
    opname=lees(p,'K17H.S')
    fragment=x['tr'][opname['i']]
    assert opname['id']==m['id'] and opname['v']==.25 and fragment['o']=='goal'
    # De opname begint bij het einde. Vergelijk met de echte contacttijden.
    punten=[q[3] for q in fragment['v']]
    assert round(opname['t']*100)==punten[-1]
    touch(p,'[data-h=terug]')
    stap=lees(p,'K17H.S.t')
    assert round(stap*100)==max(q for q in punten if q<punten[-1])
    print('Film',opname['t'],stap,p.locator('.k17hw:visible').inner_text(),flush=True)
    touch(p,'[data-h=verder]')
    assert lees(p,'K17H.S.t')==opname['t']
    touch(p,'[data-k16mode=lines]')
    touch(p,'[data-k16half="1"]')
    expect(p.locator('[data-k16half="1"]')).to_have_attribute('aria-pressed','true')
    touch(p,'[data-k16sec=th] summary')
    touch(p,'[data-k16sec=th] .k14sel')
    touch(p,f'dialog[open] [data-v="{oid}"]')
    expect(p.locator('[data-k16opp]')).to_have_value(oid)
    nieuw=p.evaluate('k=>K16A.threat(k).reduce((s,v)=>s+v.n,0)',oid)
    assert nieuw==n+1,(n,nieuw)
    print('Na het duel',nieuw,'waarnemingen',flush=True)
    go(p,'tactics/compare')
    expect(p.locator('body')).to_contain_text('Laag blok',use_inner_text=True)
    print('Vergelijking',p.locator('body').inner_text()[:460],flush=True)
    assert lees(p,'K16A.list()[0]')==m

def nieuws(p,m):
    go(p,'talk/log')
    tekst=verslag(p)
    doelen=lees(p,'cm.k10.board.goals')
    go(p,'club/fans')
    expect(p.locator('body')).to_contain_text('Stemming',use_inner_text=True)
    print('Supporters',p.locator('body').inner_text()[:470],flush=True)
    go(p,'world/news')
    touch(p,'[data-k17nw="s|wereld"]')
    print('Wereld',p.locator('body').inner_text()[:280],flush=True)
    touch(p,'[data-k17nw="s|mijn"]')
    touch(p,'[data-k17nw="kop|"]')
    for s in (m['hn'],m['an'],'–'.join(map(str,m['x']['sc']))):
        expect(p.locator('#k13Sheet')).to_contain_text(s)
    # De dag op de speellijst kan afwijken van de datum op de nieuwspagina.
    details=lees(p,"""K17N.club(cm.country,cm.my).filter(x=>x.x.f)
      .map(x=>[x.x.f.home,x.x.f.away,x.x.f.score,x.d])""")
    dag=next(v[3] for v in details if v[:3]==[m['h'],m['a'],m['x']['sc']])
    print('Speeldag en nieuwsdag',m['d'],dag,p.locator('#k13Sheet').inner_text()[:185],flush=True)
    touch(p,'[data-k17nw="ana|"]')
    expect(p.locator('.k16score:visible')).to_contain_text('–'.join(map(str,m['x']['sc'])))
    touch(p,'[data-k13nav=menu]')
    touch(p,'#k13Exit')
    touch(p,'#k75Continue')
    p.locator('.k13date:visible').first.wait_for(timeout=90000)
    assert lees(p,'K16A.list()[0]')==m
    assert lees(p,'K17T.lib()[0].n')=='Laag blok'
    go(p,'talk/log')
    assert lees(p,'cm.k10.board.goals')==doelen and verslag(p)==tekst
    print('Na hervatting',tekst,flush=True)
    touch(p,HOME)

if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('--kaatsvoetbal',required=True,type=Path)
    opt=args.parse_args()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            with local(browser,opt.kaatsvoetbal) as p:
                p.set_default_timeout(45000)
                expect.set_options(timeout=30000)
                oid,n,m=begin(p)
                terugkijken(p,oid,n,m)
                nieuws(p,m)
        finally:
            browser.close()
