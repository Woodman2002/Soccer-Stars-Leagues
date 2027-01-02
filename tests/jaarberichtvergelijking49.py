"""KV-11. Bekijk het korte seizoen van MVV in de managerscarrière van 18 b2.

Een optionele export is bedoeld om deze privéproef te kunnen hervatten.
"""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright,expect
import rollenvergelijking49 as r
from rollenvergelijking49 import local,touch,go
from competitievergelijking49 import extend
from filmvergelijking49 import HOME,agenda,lees,verslag,speel,exists,confirm,sign

def stand(p):
    return lees(p,"[cm.v16.seed,cmTeam(cm.my)?.name,cm.season,K121.now(),cm.phase,cm.round,K16A.list().length]")

def bewaar(p,mapje):
    if not mapje:return
    voor=stand(p)
    go(p,'club/saves')
    with p.expect_download(timeout=90000) as save:
        touch(p,'#cmExport')
    doel=mapje/'mvv.json'
    tussen=mapje/'klaar.tmp'
    save.value.save_as(tussen)
    assert tussen.stat().st_size>0
    tussen.replace(doel)
    touch(p,HOME)
    assert voor==stand(p)
    print('Hervatpunt',voor,doel,flush=True)

def verder(p,mapje):
    vorig=None
    for _ in range(120):
        agenda(p)
        nu=stand(p)
        print('Kalender',nu,flush=True)
        if nu[2]>1:return
        if exists(p,'[data-k13d=end]') or exists(p,'#cmNextSeason'):
            print('Slot',p.locator('body').inner_text()[:550],flush=True)
            bewaar(p,mapje)
            return
        assert nu!=vorig,'De kalender wacht op een keuze'
        vorig=nu
        if exists(p,'#k13Opts summary'):
            print('Aftrap',p.locator('#k13DayIn').inner_text()[:190],flush=True)
            speel(p)
            m=lees(p,'K16A.list()[0]')
            print('Gespeeld',m['hn'],m['an'],m['d'],m['x']['sc'],flush=True)
            bewaar(p,mapje)
        else:
            k='ff' if exists(p,'[data-k13d=ff]') else 'next'
            touch(p,'[data-k13d='+k+']')
            p.wait_for_timeout(650)
            agenda(p)
            if stand(p)[-2]!=nu[-2]:bewaar(p,mapje)
    raise AssertionError('Geen seizoensslot bereikt')

def start(p,bron):
    assert lees(p,'[KAATS_VERSION,KAATS_BUILD]')==['18.0','2']
    touch(p,'#k75NewCareer')
    if bron:
        with p.expect_file_chooser() as picker:touch(p,'#cmLoad')
        picker.value.set_files(bron)
    else:
        expect(p.locator('#mStartFixed')).to_be_checked()
        for k in ('#k14SuPick','[data-pkc=Nederland]','[data-pkd="4"]',
                  '[data-pkpick="Nederland|c32"]','[data-k14f=single]','#cmNew'):
            touch(p,k)
    p.locator(HOME).first.wait_for(timeout=90000)
    assert lees(p,'[cm.mode,cm.my,cmTeam(cm.my).name,cm.format,cm.season]')==[
        'manager','c32','MVV Maastricht','single',1]
    if bron:return
    go(p,'club/board')
    doel=lees(p,'cm.k10.board.goals[0].t')
    assert doel in p.locator('body').inner_text()
    for k in ('[data-k17bz=praat]','[data-k16tk=doelen]','[data-k16kies=vraag]'):
        touch(p,k)
    expect(p.locator('#k13Sheet')).to_contain_text(doel)
    touch(p,'[data-k16kies="d:0"]')
    touch(p,'[data-k16kies=stop]')
    touch(p,'#k13Sheet button[data-close]')
    go(p,'talk/log')
    print('Opdracht',doel,verslag(p),flush=True)
    touch(p,HOME)
    touch(p,'[data-k13d=next]')
    agenda(p)
    touch(p,'[data-k17t="praat|e"]')
    touch(p,'[data-m17=teken]')
    sign(p,'MVV Maastricht')
    print('Trainer',lees(p,'K12.ct.mine().w'),flush=True)
    assert lees(p,'K12.ct.mine().w')>0

def gesprek(p):
    go(p,'talk/log')
    log=lees(p,"cm.k16t.log.find(x=>x.w==='Bestuur'&&x.t==='Doelen'&&x.s===1)")
    assert log
    k=f'[data-k16lees="{log["g"]}"]'
    while not exists(p,k) and exists(p,'[data-k16more]'):
        touch(p,'[data-k16more]')
    item=p.locator('.k16log article:visible').filter(has=p.locator(k))
    tekst=item.inner_text()
    assert log['r'] in tekst
    touch(p,k)
    terug=p.locator('#k13Sheet').inner_text()
    assert 'MVV Maastricht' in terug
    print('Gesprek',tekst,terug[-450:],flush=True)
    touch(p,'#k13Sheet button[data-close]')
    touch(p,HOME)
    return log,tekst,terug

def tweeluik(p):
    # De gewone speeltijd, verlenging en de stand over twee duels staan
    # in afzonderlijke velden. Volg het juiste thuis- en uitteam.
    q=lees(p,'cm.qualifier')
    if not q or not q.get('leg1'):return
    if 'c32' not in [q['home'],q['away']]:return
    einde=[a+b for a,b in zip(q['score'],q.get('extra') or [0,0])]
    totaal=[a+b for a,b in zip(einde,reversed(q['leg1']['score']))]
    assert totaal==q['agg']
    if totaal[0]!=totaal[1]:
        assert q['winner']==(q['home'] if totaal[0]>totaal[1] else q['away'])
    print('Twee duels',q['leg1']['score'],q['score'],q.get('extra'),einde,totaal,
          'door',q['winner'],flush=True)
    tap='[data-k17nw="k|duel"]'
    if exists(p,tap):touch(p,tap)
    tegen=p.evaluate('k=>cmTeam(k).name',q['home'] if q['away']=='c32' else q['away'])
    kaart=p.locator('.k17nw-r button:visible').filter(has_text=tegen).first
    kaart.tap()
    print('In de post',p.locator('#k13Sheet').inner_text()[:320],flush=True)
    touch(p,'#k13Sheet button[data-close]')
    opnames=lees(p,'K16A.list().map(m=>[m.h,m.a,m.d,m.x.sc])')
    i=next(i for i,row in enumerate(opnames) if row[:2]==[q['home'],q['away']])
    assert opnames[i][3]==einde
    go(p,'tactics/replay')
    touch(p,'.k16sel .k14sel')
    touch(p,f'dialog[open] [data-v="{i}"]')
    expect(p.locator('.k16score:visible')).to_contain_text('–'.join(map(str,einde)))
    print('In de analyse',p.locator('body').inner_text()[:515],flush=True)

def slot(p):
    agenda(p)
    dagen=lees(p,'K16A.list().map(m=>[m.hn,m.an,m.d,m.x.sc])')
    doelen=lees(p,'cm.k10.board.goals.map(x=>x.t)')
    print('Gespeeld in jaar een',dagen,'Doelen',doelen,flush=True)
    terug=gesprek(p)
    go(p,'club/board')
    print('Beoordeling',p.locator('body').inner_text()[:940],flush=True)
    go(p,'club/fans')
    print('Supporters',p.locator('body').inner_text()[:670],flush=True)
    go(p,'world/news')
    touch(p,'[data-k17nw="s|mijn"]')
    print('Clubnieuws',p.locator('body').inner_text()[:620],flush=True)
    tweeluik(p)
    touch(p,HOME)
    return terug

def volgend(p):
    extend(p)
    touch(p,'[data-k13d=end]' if exists(p,'[data-k13d=end]') else '#cmNextSeason')
    p.wait_for_timeout(1450)
    confirm(p)
    p.wait_for_function('()=>cm.season===2',timeout=390000)
    expect(p.locator('#k10CardClose')).to_be_visible(timeout=90000)
    print('Terugblik',p.locator('body').inner_text()[:1250],flush=True)
    touch(p,'#k10CardClose')
    agenda(p)
    print('Nieuw seizoen',stand(p),flush=True)
    oud,nieuw,kas=lees(p,"[cm.teams.c32.k81Ledger.history[0],cm.teams.c32.k81Ledger,cm.teams.c32.cash]")
    print('Afrekening',oud,nieuw['opening'],nieuw['flows'],kas,flush=True)
    assert oud['opening']+sum(oud['flows'].values())==oud['closing']
    assert nieuw['opening']+sum(nieuw['flows'].values())==kas

def jaarboek(p):
    go(p,'world/yearbook')
    touch(p,'[data-k17jb="tab|club"]')
    boek=p.locator('.k17jb:visible')
    expect(boek).to_be_visible()
    tekst=boek.inner_text()
    print('Jaarboek',tekst[:870],flush=True)
    seizoen=lees(p,"cm.k10.seasons.find(x=>x.season===1)")
    assert seizoen['club']=='MVV Maastricht'
    assert seizoen['club'] in tekst
    basis=seizoen['board']
    assert f"{basis['met']} van {basis['n']}" in tekst
    stand=lees(p,"cm.v16.car.find(x=>x.s===1&&x.c==='MVV Maastricht'&&!x.z)")
    assert f"{stand['fan']} van 100" in tekst
    bedrag=lees(p,'cmMoney(cm.k10.seasons.find(x=>x.season===1).cashEnd)')
    assert ' '.join(bedrag.split()) in ' '.join(tekst.split())
    touch(p,'[data-k17jb="tab|win"]')
    blad=lees(p,"cm.v16.yb.find(b=>b.s===1).c.find(c=>c.k==='Nederland')")
    kampioen=blad['d'][0][1]
    assert kampioen.casefold() in boek.inner_text().casefold()
    print('Winnaars',boek.inner_text()[:620],flush=True)
    go(p,'world/news')
    touch(p,'[data-k17nw="s|wereld"]')
    artikelen=lees(p,"K17N.feed().filter(x=>x.s===1&&x.l==='Nederland'&&x.k==='titel').map(x=>[x.d,x.t,x.b,x.x.jb])")
    assert any(a[3]==1 and kampioen in a[1] for a in artikelen)
    print('Uitslag in wereldnieuws',artikelen,flush=True)
    touch(p,'[data-k17nw="k|duel"]')
    titel=next(a[1] for a in artikelen if a[3]==1 and kampioen in a[1])
    knop=p.locator('.k17nw-r button:visible').filter(has_text=titel).first
    while not knop.is_visible() and exists(p,'[data-k17nw="meer|"]'):
        touch(p,'[data-k17nw="meer|"]')
    expect(knop).to_be_visible()
    knop.tap()
    assert kampioen.casefold() in p.locator('#k13Sheet').inner_text().casefold()
    print('In het nieuws',p.locator('#k13Sheet').inner_text()[:390],flush=True)
    touch(p,'#k13Sheet [data-k13go="world/yearbook#1"]')
    expect(p.locator('.k17jb:visible')).to_contain_text('2026',use_inner_text=True)
    touch(p,HOME)
    return seizoen,stand,blad,artikelen

def run(p,bron,mapje):
    start(p,bron)
    if not bron:bewaar(p,mapje)
    verder(p,mapje)
    terug=slot(p)
    volgend(p)
    boek=jaarboek(p)
    assert terug==gesprek(p)
    touch(p,'[data-k13nav=menu]')
    touch(p,'#k13Exit')
    touch(p,'#k75Continue')
    p.locator('.k13date:visible').first.wait_for(timeout=90000)
    assert boek==jaarboek(p)
    assert terug==gesprek(p)
    print('Na hervatting',stand(p),flush=True)

if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('--kaatsvoetbal',required=True,type=Path)
    args.add_argument('--hervat',type=Path,help='Eigen export van MVV in het eerste seizoen')
    args.add_argument('--map',type=Path,help='Schrijf tussentijds een eigen export in een lege map')
    opt=args.parse_args()
    if opt.map:opt.map.mkdir(parents=True,exist_ok=False)
    r.folder=None
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            with local(browser,opt.kaatsvoetbal) as p:
                p.set_default_timeout(60000)
                expect.set_options(timeout=30000)
                run(p,opt.hervat,opt.map)
        finally:
            browser.close()
