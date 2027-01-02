"""Bedien de stappen uit de opnames op de geïnstalleerde, offline Pages-export."""
from pathlib import Path
from shutil import which
import os,re
from playwright.sync_api import sync_playwright,expect
from voorstel import start,role
from facilities import install,ZIP,tap
from spelerskennis49 import example
from facilities import load

screens=os.getenv('SSL_BEELDEN')
def check(p,key,loc='#sheet'):
    for width,height in [(320,568),(360,780),(412,915),(812,375)]:
        p.set_viewport_size(dict(width=width,height=height))
        root=p.locator(loc)
        expect(root).to_be_visible()
        bad=root.evaluate("""e=>[document.documentElement,e,...e.querySelectorAll('button,table,th,td,summary,.sheetbody,.bidCard49,.fixedTerms,.terms17,section')]
          .filter(n=>n.clientWidth&&n.scrollWidth>n.clientWidth+1)
          .map(n=>[n.tagName,n.className,n.clientWidth,n.scrollWidth,n.innerText.slice(0,40)])""")
        assert not bad,(key,width,bad[:4])
        if key in ['prestaties','cijfers']:
            broken=p.locator('.perf49 tbody th button').evaluate_all(r'''els=>els.flatMap(e=>{
              const range=document.createRange(), parts=[];
              for (const m of e.textContent.matchAll(/\S+/gu)){
                range.setStart(e.firstChild,m.index);range.setEnd(e.firstChild,m.index+m[0].length);
                if(range.getClientRects().length>1)parts.push(m[0]);
              }
              return parts;
            })''')
            assert not broken,(key,width,broken)
        if screens and width in [320,360]:
            expect(p.locator('#toast')).to_be_hidden(timeout=12000)
            p.screenshot(path=Path(screens)/(key+str(width)+'.png'),animations='disabled')
    p.set_viewport_size(dict(width=360,height=780))
    print(key,'320, 360, 412, 812 pixels',flush=True)

def step(p,key):
    p.locator('[data-bid-step="'+key+'"]:visible').first.tap()
    expect(p.locator('.bidPages49 [data-bid-page]:visible')).to_have_count(1)
    expect(p.locator('[data-bid-page="'+key+'"]')).to_be_visible()

def dossier(p):
    p.set_default_timeout(9000)
    p.on('pageerror',lambda err: print(err,flush=True))
    start(p)
    forward=p.locator('.dayChoices [data-act="nextday"]')
    expect(forward).to_have_class(re.compile(r'\bprimary\b'))
    expect(forward).to_have_text('Verder')
    expect(p.locator('[data-act=advance],[data-act^="arrive:"]')).to_have_count(0)
    check(p,'overzicht','.matchBoard49')
    tap(p,'tab:Selectie')
    entry=p.locator('[data-sq-page="Spelers"] .sqEntry49')
    expect(entry).to_be_visible()
    for text in ['22 jul','minimaal 5','De bond controleert automatisch','Geen actie nodig']:
        expect(entry).to_contain_text(text)
    check(p,'inschrijving','.sqLead')
    tap(p,'training49')
    tap(p,'trainPage49:0')
    expect(p.locator('#trainattr')).to_be_visible()
    check(p,'train')
    tap(p,'training49')
    tap(p,'close')
    tap(p,'tab:Menu')
    p.locator('#route49').fill('trainen')
    tap(p,'training49')
    expect(p.locator('#sheet')).to_contain_text('vier weken')
    tap(p,'close')
    tap(p,'tab:Selectie')
    tap(p,'player:0')
    expect(p.locator('#sheet')).to_contain_text('Hoe ver glijdt')
    tap(p,'story20:'+p.locator('[data-act^="story20:"][data-act$=":stats"]:visible').first.get_attribute('data-act').split(':')[1]+':stats')
    expect(p.locator('#figures26')).to_contain_text('Geen clubduels')
    p.locator('.back26').tap()
    expect(p.locator('.player12')).to_be_visible()
    tap(p,'close')
    tap(p,'go15:Selectie:Planning')
    expect(p.locator('.entryTask49').first).to_be_visible()
    check(p,'planning','.entry43')
    tap(p,'go15:Selectie:Prestaties')
    expect(p.locator('.perf49 tbody tr').first.locator('td')).to_have_text(['0','0','0','–'])
    check(p,'prestaties','.sqRoom')
    tap(p,'tab:Transfers')
    tap(p,'dealview:buy')
    for card in p.locator('.offer16[data-act^="bid:"]:visible').all():
        card.tap()
        if p.locator('#skip17').count() and p.locator('[data-bid-step=loan]').count():break
        tap(p,'close')
    expect(p.locator('#skip17')).to_be_visible()
    expect(p.locator('#amount')).not_to_be_visible()
    expect(p.locator('#skip17')).to_have_css('color','rgb(8, 35, 49)')
    check(p,'speler')
    for name in ['quality','compare','scouting','loan']:
        step(p,name)
        check(p,name)
        step(p,'profile')
    for key in ['stats','clubs']:
        p.locator('.bidLinks49 [data-act$=":'+key+'"]').tap()
        expect(p.locator('#part26')).to_contain_text('Clubstatistieken' if key=='stats' else 'Transfers en huur')
        check(p,key)
        p.locator('.back26').tap()
    step(p,'club')
    p.locator('#amount').fill('234001')
    expect(p.locator('#feeStep49')).to_be_visible()
    p.locator('#focusPay').tap()
    expect(p.locator('#amount')).to_be_focused()
    expect(p.locator('[data-bid-page="club"]')).to_be_visible()
    p.locator('#amount').fill('780000')
    check(p,'bod')
    step(p,'contract')
    p.locator('#weekly17').fill('9052')
    p.locator('#sign28').fill('67000')
    check(p,'contract')
    step(p,'talk')
    expect(p.locator('#dialogue34')).to_contain_text('9.052')
    check(p,'gesprek')
    step(p,'review')
    expect(p.locator('#costpreview')).to_contain_text('847.000')
    expect(p.locator('[data-act^="makebid:"]')).to_be_hidden()
    check(p,'controle')
    step(p,'profile')
    step(p,'compare')
    p.locator('[data-act^="trial:"]').tap()
    expect(p.locator('#drillboard')).to_be_visible()
    p.locator('.trialBack49').tap()
    expect(p.locator('[data-bid-page=compare]')).to_be_visible()
    step(p,'profile')
    step(p,'club')
    expect(p.locator('#amount')).to_have_value('780.000')
    step(p,'contract')
    expect(p.locator('#weekly17')).to_have_value('9.052')
    expect(p.locator('#sign28')).to_have_value('67.000')
    tap(p,'close')
    print('Terugkeer zonder verlies van clubbod en persoonlijk voorstel',flush=True)

def performances(p):
    import json
    f=example()
    data=json.loads(f['buffer'])
    w=data['w']
    players=w['teams']['c0']['roster']
    for i,pl in enumerate(players[:3]):
        # Only the official appearances for this club and this season count.
        records=[]
        for y,c,n,minutes,goals,marks,ungraded in [(1,'c0',2,901+i*18,i,68+i,1),(1,'c2',1,900,8,90,0),(2,'c0',3,2700,9,260,0)]:
            row=[y,c,'league',n,1,minutes,goals]+[0]*30
            row[19]=marks
            row[24]=ungraded
            records.append(row)
        pl.setdefault('life20',{})['detail21']=records
    # In a previous career the total and minutes were saved without a match report.
    players[3].setdefault('life20',{})['years']=[[1,'c0',62,1,29.99]]
    # The country statistics do not belong in club totals, even on an imported row.
    players[2]['life20']['detail21'].append([1,'c0','intl/qualifier',1,1,900,9]+[0]*12+[95]+[0]*17)
    f['buffer']=json.dumps(data).encode()
    load(p,f)
    tap(p,'tab:Selectie')
    tap(p,'go15:Selectie:Prestaties')
    table=p.locator('table.perf49')
    rows=table.locator('tbody tr')
    expect(rows).to_have_count(len(players))
    expect(rows.filter(has_text=players[3]['name']).locator('td')).to_have_text(['1','bijna 30','–','–'])
    for k in ['Duels','Minuten','Doelpunten','Cijfer','Naam']:
        key=table.locator('[data-perf49="'+k+'"]')
        key.tap()
        expect(p.locator('select[data-sq=sort]')).to_have_value(k)
        if k=='Cijfer':
            expect(rows.first).to_contain_text(players[2]['name'])
            expect(rows.first.locator('td')).to_have_text(['2','93,7','2','7,00'])
            expect(rows.nth(1).locator('td').last).to_have_text('6,90')
            check(p,'cijfers','.sqRoom')
            key.tap()
            expect(rows.first).to_contain_text(players[0]['name'])
            expect(rows.last.locator('td').last).to_have_text('–')
    from lezen import LARGE
    # De beschikbare ruimte per letter bepaalt de indeling, ook bij tekstvergroting.
    # Meet de regels van de kolomkoppen én elke spelersrij, los van CSS-klassen.
    layouts=set()
    for width in [320,360,412,560,844]:
        p.set_viewport_size(dict(width=width,height=740))
        p.evaluate('document.fonts.ready')
        for zoom in (1,2):
            if zoom==2:p.evaluate(LARGE)
            p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
            measured=table.evaluate('''t=>{
              const size=q=>parseFloat(getComputedStyle(t.querySelector(q)).fontSize);
              return {width:t.clientWidth,font:Math.max(size('thead button'),size('tbody td')),
                rows:[...t.rows].map(row=>{
                  const lines=[];
                  for(const cell of row.cells){
                    const b=cell.getBoundingClientRect();
                    if(!b.width || !b.height)return [];
                    const center=(b.top+b.bottom)/2;
                    let line=lines.at(-1);
                    if(!line || center>line.center+1){
                      line={center,count:0,right:-Infinity};
                      lines.push(line);
                    }
                    if(Math.abs(center-line.center)>1 || b.left<line.right-1)return [];
                    line.count++;
                    line.right=b.right;
                  }
                  return lines.map(line=>line.count);
                })};
            }''')
            if zoom==1:normal=measured['font']
            assert normal>0 and abs(measured['font']-zoom*normal)<.1,(width,zoom,measured)
            em=measured['width']/measured['font']
            expected=[1,2,2] if em<14 else [1,4] if em<21 else [5]
            assert measured['rows']==[expected]*(len(players)+1),(width,zoom,expected,measured)
            layouts.add(tuple(expected))
            assert table.evaluate('''t=>[t,...t.querySelectorAll('button,td,th,b')].every(e=>e.scrollWidth<=e.clientWidth+1)'''),width
            assert table.locator('tbody button').evaluate_all(r'''els=>els.every(e=>[...e.textContent.matchAll(/\S+/gu)].every(m=>{
              const r=document.createRange();r.setStart(e.firstChild,m.index);r.setEnd(e.firstChild,m.index+m[0].length);
              return r.getClientRects().length===1
            }))'''),width
            if zoom==2:p.evaluate('window.normal()')
    assert layouts=={(5,),(1,4),(1,2,2)},layouts
    p.set_viewport_size(dict(width=360,height=780))
    p.locator('[data-sq=q]').fill(players[1]['name'])
    expect(rows).to_have_count(1)
    p.locator('[data-cards49="1"]').tap()
    expect(p.locator('.sqCard')).to_have_count(1)
    p.locator('[data-cards49="0"]').tap()
    expect(rows).to_have_count(1)
    rows.first.locator('button').tap()
    expect(p.locator('#pd12-Speeltijd')).to_contain_text('6,9')
    print('Seizoen, club, korte invalbeurt, sortering, filter en spelerkaart gecontroleerd',flush=True)

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            for test in (dossier,performances):
                with install(browser,ZIP,touch=True) as page:
                    test(page)
        finally:browser.close()
