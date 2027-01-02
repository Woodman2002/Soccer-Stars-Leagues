"""Controleer seizoen, speelclub, competities en cijferdeler op de offline spelerskaart."""
import json
from shutil import which
from playwright.sync_api import sync_playwright,expect
from facilities import install,ZIP,load,tap
from spelerskennis49 import example

LEAGUE='league/Nederland/0'
CUP='cup/Nederland'
ALL='Alle competities'
DIV='Nederland · Divisie 1'
BEKER='Beker · Nederland'


def row(year,club,competition,games,starts,tenths,goals,marks,ungraded=0):
    record=[year,club,competition,games,starts,tenths,goals]+[0]*30
    record[19]=marks
    record[24]=ungraded
    return record


def set_records(pl,club,other,kind):
    life=pl.setdefault('life20',{})
    # The other season and international must never supply a domestic
    # fixture, goal, mark or an extra entry in the competition selector.
    life['detail21']=[
        row(2,club,'euro/0',2,2,1800,7,187),
        row(1,club,'intl/qualifier',1,1,900,8,90),
    ]
    if kind=='mixed':
        # The 17.1-minute substitute belongs in the three league games.
        # The two league marks (6.5 and 7.3) and the cup mark (8.9)
        # together give 7.57, not the mean of the competition averages.
        life['detail21'] += [
            row(1,club,LEAGUE,3,2,1446,1,138,1),
            row(1,other,LEAGUE,1,1,900,3,51),
            row(1,club,CUP,1,1,754,2,89),
        ]
    elif kind=='sub':
        life['detail21'].append(row(1,club,CUP,1,0,299.9,1,0,1))
    elif kind=='annual':
        life['years']=[[1,club,62,3,121.8,4,0,0,3]]
        life['detail21'].append(row(1,club,LEAGUE,1,1,600,1,79))
    elif kind=='legacy':
        life['years']=[[1,club,62,1,29.99]]
    elif kind=='partial':
        life['years']=[[1,club,62,3,121.8]]
        life['detail21'].append(row(1,club,LEAGUE,1,1,600,1,79))
    elif kind=='long':
        life['detail21'].append(row(1,club,'euro/0',14,14,11999,11,1015))
    else:
        assert kind=='empty'


def totals(box,values,graded):
    shown=box.locator('.totals344:visible')
    expect(shown).to_have_count(1)
    expect(shown.locator('b')).to_have_text(values)
    grade=shown.locator('b').last
    if graded:
        description=grade.get_attribute('aria-label') or ''
        assert description.startswith(f'{values[-1]} uit {graded} beoordel'),description
    else:
        assert grade.get_attribute('aria-label') is None
    labels=shown.locator('span').evaluate_all("""spans=>spans.map(node=>[...node.childNodes]
        .filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim())""")
    assert labels==['Duels','Minuten','Goals','Gem. cijfer'],labels


def widths(p,box):
    for width,height in [(320,568),(360,780),(412,915),(812,375)]:
        p.set_viewport_size(dict(width=width,height=height))
        bad=box.evaluate("""box=>[box,...box.querySelectorAll('.cap344,select,.totals344,.totals344 span,.totals344 b')]
          .filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1)
          .map(e=>[e.tagName,e.className,e.innerText,e.clientWidth,e.scrollWidth])""")
        assert not bad,(width,bad)
        # Scroll width alone misses numbers that broke onto a second line.
        from lezen import LARGE
        for enlarged in [False,True]:
            if enlarged:p.evaluate(LARGE.replace('#app *','#sheet *'))
            try:
                broken=box.locator('.totals344:visible b').evaluate_all("""els=>els.flatMap(e=>{
                  const bounds=e.getBoundingClientRect(),cell=e.parentElement.getBoundingClientRect();
                  const range=document.createRange();range.selectNodeContents(e);
                  const spans=range.getClientRects().length;
                  return spans>1||bounds.left<cell.left-1||bounds.right>cell.right+1?[e.innerText]:[];
                })""")
                assert not broken,(width,enlarged,broken)
            finally:
                if enlarged:p.evaluate('window.normal()')
    p.set_viewport_size(dict(width=360,height=780))


def check(p,pl,scope,kind,combined=False):
    sheet=p.locator('#sheet[open]')
    expect(sheet.locator('.identity344')).to_contain_text(pl['name'])
    box=sheet.locator('.season344')
    expect(box).to_have_count(1)
    expect(box).to_be_visible()
    expect(box.locator('.cap344')).to_contain_text('Seizoen 1')
    expect(box.locator('.cap344 small')).to_have_text(scope)
    choice=box.locator('[data-scope344]')
    if kind=='mixed':
        all_values,all_grades=(['5','310','6','6,95'],4) if combined else (['4','220','3','7,57'],3)
        league_values,league_grades=(['4','234,6','4','6,30'],3) if combined else (['3','144,6','1','6,90'],2)
        expect(choice).to_have_accessible_name('Competitie')
        assert sorted(choice.locator('option').all_text_contents())==sorted([ALL,DIV,BEKER])
        totals(box,all_values,all_grades)
        choice.select_option(label=DIV)
        totals(box,league_values,league_grades)
        widths(p,box)
        choice.select_option(label=BEKER)
        totals(box,['1','75,4','2','8,90'],1)
        # Returning from the actual match list preserves the chosen competition.
        tap(p,'story20:'+pl['id']+':stats')
        expect(sheet.locator('#part26')).to_be_visible()
        sheet.locator('.back26').tap()
        expect(choice.locator('option:checked')).to_have_text(BEKER)
        totals(box,['1','75,4','2','8,90'],1)
        choice.select_option(label=ALL)
        totals(box,all_values,all_grades)
    elif kind=='sub':
        totals(box,['1','bijna 30','1','–'],0)
        choice.select_option(label=BEKER)
        totals(box,['1','bijna 30','1','–'],0)
        widths(p,box)
    elif kind in ('partial','annual'):
        totals(box,['3','121,8','4' if kind=='annual' else '–','7,90'],1)
        choice.select_option(label=DIV)
        totals(box,['1','60','1','7,90'],1)
    elif kind=='long':
        totals(box,['14','1.199,9','11','7,25'],14)
        widths(p,box)
    else:
        expect(choice).to_have_count(0)
        if kind=='empty':
            totals(box,['0','0','0','–'],0)
        else:
            assert kind=='legacy'
            totals(box,['1','bijna 30','–','–'],0)
    print(scope,pl['name'],kind,flush=True)
    tap(p,'close')


def run(p):
    backup=example()
    data=json.loads(backup['buffer'])
    w=data['w']
    own=w['teams']['c0']
    other=w['teams']['c1']
    cases=['mixed','sub','empty','legacy','partial','long','annual']
    for club,previous in [(own,other),(other,own)]:
        for i,kind in enumerate(cases):
            set_records(club['roster'][i],club['id'],previous['id'],kind)
    # A free agent and an external employee have no current playable club.
    # Combine both domestic employers, without national or estimated minutes.
    free=w['free'][0]
    abroad=w['globe20']['nations']['nBRA']['depth21'][0]
    for pl in [free,abroad]:
        set_records(pl,'c0','c1','mixed')
    backup['buffer']=json.dumps(data).encode()
    load(p,backup)
    p.set_default_timeout(20000)
    p.emulate_media(reduced_motion='reduce')
    tap(p,'tab:Selectie')
    for i,kind in enumerate(cases):
        tap(p,'player:'+str(i))
        check(p,own['roster'][i],own['name'],kind)
    tap(p,'go15:Selectie:Prestaties')
    for kind,expected in [('annual','4'),('partial','–'),('empty','0')]:
        pl=own['roster'][cases.index(kind)]
        goal=p.locator('.perf49 tbody tr').filter(has_text=pl['name']).locator('td[data-stat="Goals"]')
        expect(goal).to_have_text(expected)
    tap(p,'tab:Transfers')
    for mode,cid,players,kinds in [
        ('buy','c1',other['roster'],cases),
        ('free','free',[free],['mixed']),
        ('international','extBRA',[abroad],['mixed']),
    ]:
        tap(p,'dealview:'+mode)
        for pl,kind in zip(players,kinds):
            p.locator('#markettext').fill(pl['name'])
            tap(p,'findmarket')
            tap(p,f'bid:{cid}:'+pl['id'])
            combined=cid!='c1'
            check(p,pl,'Alle clubs' if combined else other['name'],kind,combined)
    print('16 spelersprofielen, huidige club, alle clubs, competitie en terugroute gecontroleerd',flush=True)


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            with install(browser,ZIP,touch=True) as page:
                run(page)
        finally:
            browser.close()
