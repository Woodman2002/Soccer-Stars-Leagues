"""Gebruik een echte meerjarige export met vrije trainer, een Duitse competitie en geaccentueerde spelers."""
from argparse import ArgumentParser
import gzip
import json
from pathlib import Path
from shutil import which
import unicodedata
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP
from facilities import tap
from historie49 import open_file

def plain(s):
    return ''.join(t for t in unicodedata.normalize('NFD',s.casefold()) if not unicodedata.combining(t))

def search(page,q):
    page.locator('#query20').fill(q)
    page.locator('#query20').press('Enter')
    expect(page.locator('#query20')).to_have_value(q)

def fits(page,scope):
    # Simuleer ook een verdubbelde tekstgrootte zonder de knoppen mee te schalen.
    errors=page.locator(scope).evaluate("""root=>{
        const nodes=[root,...root.querySelectorAll('*')], old=nodes.map(e=>e.getAttribute('style'));
        const sizes=nodes.map(e=>parseFloat(getComputedStyle(e).fontSize)*2);
        const inspect=()=>nodes.filter(e=>e.offsetWidth>2 && e.offsetHeight>2 && (
          (e.matches('summary,button')&&Math.min(e.offsetHeight,e.offsetWidth)<40)||
          ((e===root||e.matches('button,summary,.fixture-pair,.ssl-x,.item15,.item15>strong'))&&e.scrollWidth>e.clientWidth+1)
        )).map(e=>[e.className,e.textContent.slice(0,40),e.clientWidth,e.scrollWidth,e.offsetHeight]);
        const before=inspect();
        nodes.forEach((e,i)=>e.style.setProperty('font-size',sizes[i]+'px','important'));
        const large=inspect();
        nodes.forEach((e,i)=>old[i]==null?e.removeAttribute('style'):e.setAttribute('style',old[i]));
        return [before,large];
    }""")
    assert errors==[[],[]],(scope,errors)

def table_values(table,stats):
    # De rijvolgorde van de zichtbare tabel is anders dan de volgorde in het archief.
    order=[2,3,4,5,7,0,1,6,8,9,10]
    expected=[[str(row[i]) for row in stats] for i in order if i<len(stats[0])]
    expect(table).to_have_count(1)
    actual=table.locator('tr').evaluate_all("a=>a.map(tr=>[...tr.querySelectorAll('td')].map(e=>e.textContent))")
    assert actual==expected,(actual,expected)

def periods(p,f):
    box=p.locator('#sheet [data-stats49]')
    expect(box.locator('table')).to_have_count(0)
    shots=p.locator('#sheet [data-kicks49]')
    if f.get('kicks'):
        expect(shots.locator('li')).to_have_count(0)
        head=shots.locator('summary')
        head.press('Enter')
        expect(head).to_be_focused()
        items=shots.locator('li')
        kicks=f['kicks']
        expect(items).to_have_count(len(kicks))
        score=[0,0]
        for i,kick in enumerate(kicks):
            if kick['result']=='Raak':score[kick['side']]+=1
            if kick.get('name'):expect(items.nth(i).locator('b')).to_have_text(kick['name'])
            expect(items.nth(i).locator('strong')).to_have_text('–'.join(map(str,score)))
        assert score==f['pens']
        fits(p,'#sheet')
        head.press('Space')
        expect(items.first).to_be_hidden()
        head.press('Enter')
        expect(items.first).to_be_visible()
        expect(items).to_have_count(len(kicks))
        expect(box.locator('table')).to_have_count(0)
        head.tap()
    head=box.locator(':scope>summary')
    head.press('Enter')
    expect(head).to_be_focused()
    expect(box.locator('table')).to_have_count(1)
    table_values(box.locator(':scope>.match-stats'),f['stats'])
    fittings=box.locator('[data-half49]')
    parts=f.get('periods') or []
    expect(fittings).to_have_count(len(parts))
    # Open niet in chronologische volgorde. Eerdere periodes hoeven niet geopend te zijn.
    for index,i in enumerate(reversed(range(len(parts)))):
        row=fittings.nth(i)
        toggle=row.locator('summary')
        expect(row.locator('table')).to_have_count(0)
        toggle.press('Space')
        expect(toggle).to_be_focused()
        delta=[[v-(parts[i-1]['stats'][s][k] if i else 0) for k,v in enumerate(side)]
               for s,side in enumerate(parts[i]['stats'])]
        table_values(row.locator('table'),delta)
        expect(box.locator('table')).to_have_count(2+index)
        toggle.tap()
        expect(row.locator('table')).to_be_hidden()
        toggle.press('Enter')
        table_values(row.locator('table'),delta)
    for i,players in enumerate(f.get('performance') or []):
        if not players:continue
        row=box.locator('[data-side49="'+str(i)+'"]')
        expect(row.locator('table')).to_have_count(0)
        row.locator('summary').tap()
        expect(row.locator('tbody th')).to_have_text([v['name'] for v in players])
    fits(p,'#sheet')
    head.press('Enter')
    expect(box.locator('table').first).to_be_hidden()
    head.press('Space')
    table_values(box.locator(':scope>.match-stats'),f['stats'])
    expect(box.locator('table.match-stats')).to_have_count(len(parts)+1)
    print(len(parts),'perioden en',len(f.get('kicks') or []),'strafschoppen, alle waarden gecontroleerd',flush=True)

def archive(p,w):
    tap(p,'tab:Menu')
    tap(p,'go15:Historie:')
    h=min(w['history'],key=lambda x:x['year'])
    y=str(h['year'])
    p.select_option('#archiveyear',y)
    for field,route in [('scores','archscore'),('reports','oldreport')]:
        index=next((i for i,f in enumerate(h['reports']) if f.get('kicks') and len(f.get('periods') or [])==4),0) if field=='reports' else 0
        row=h[field][index]
        a,b,score=(row['h'],row['a'],row['sc']) if field=='reports' else (row[0],row[1],row[2:4])
        p.select_option('#archiveclub',a)
        pairs=[v[:2] for v in h['scores']]+[[r['h'],r['a']] for r in h['reports']]
        assert p.locator('[data-rival33]').count()==sum(a in pair for pair in pairs)
        assert not p.locator('.pages15 .match-stats,#sheet[open]').count()
        if field=='scores':
            prices=p.locator('summary').filter(has_text='Prijswinnaars').first
            prices.tap()
            fits(p,'.pages15')
            prices.tap()
        p.select_option('#rival33',b)
        count=sum(set(pair)=={a,b} for pair in pairs)
        expect(p.locator('[data-rival33]:visible')).to_have_count(count)
        key=route+':'+y+':'+str(index)
        p.locator('[data-act="'+key+'"]').scroll_into_view_if_needed()
        before=p.evaluate('scrollY')
        tap(p,key)
        expect(p.locator('#sheet .fixture-pair strong')).to_have_text(' – '.join(map(str,score)))
        fits(p,'#sheet')
        table=p.locator('#sheet summary').filter(has_text='Wedstrijdtabel')
        if table.count():
            if field=='reports':periods(p,row)
            else:
                expect(p.locator('#sheet [data-stats49] table')).to_have_count(0)
                table.first.tap()
                table_values(p.locator('#sheet [data-stats49]>.match-stats'),row[12][1])
                fits(p,'#sheet')
        if field=='scores':tap(p,'close')
        else:p.evaluate('history.back()')
        expect(p.locator('#sheet')).to_be_hidden()
        for k,v in [('archiveyear',y),('archiveclub',a),('rival33',b)]:expect(p.locator('#'+k)).to_have_value(v)
        expect(p.locator('[data-rival33]:visible')).to_have_count(count)
        assert abs(p.evaluate('scrollY')-before)<=1
        tap(p,key)
        expect(p.locator('#sheet [data-stats49] table,#sheet [data-kicks49] li')).to_have_count(0)
        tap(p,'close')
        print('Seizoen',y,a,b,field,score,count,'duels in filter',flush=True)

def transfers(p,w):
    tap(p,'tab:Wereld')
    tap(p,'go15:Wereld:Transfers')
    g=w['globe20']
    # Controleer alle regels van het drukste afgeronde seizoen, ook herhaalde overgangen.
    i,season=max(enumerate(g['yearly']),key=lambda t:sum(t[1]['year']==r[0] for r in g['transfers']))
    rows=[r for r in g['transfers'] if r[0]==season['year']]
    assert len(rows)>16
    p.select_option('#year20',str(i+1))
    expect(p.locator('#query20')).to_have_accessible_name('Speler of club')
    total=p.locator('.pages15 .hero20 h3')
    yearly=f"{len(rows):,} overstappen".replace(',','.')
    expect(total).to_have_text(yearly)
    expect(p.locator('.pages15 .hero20')).to_contain_text('Wereldwijd in seizoen '+str(season['year']))
    p.locator('.scope20~.find20 summary').first.tap()
    fits(p,'.pages15')
    p.locator('.scope20~.find20 summary').first.tap()
    expect(p.locator('.pages15 .season20 button').filter(has_text='Vorige')).to_be_disabled()
    items=p.locator('.pages15 [data-act^="story20:"]')
    def ids():
        return items.evaluate_all("a=>a.map(e=>e.dataset.act.slice('story20:'.length))")
    for start in range(0,len(rows),16):
        if start:tap(p,'list20:'+str(start//16))
        last=[r[2] for r in rows[start:start+16]]
        assert ids()==last,start
    expect(p.locator('.pages15 .season20 button').filter(has_text='Volgende')).to_be_disabled()
    items.last.scroll_into_view_if_needed()
    before=p.evaluate('scrollY')
    items.last.tap()
    expect(p.locator('#sheet')).to_contain_text(rows[-1][3])
    tap(p,'close')
    assert ids()==last
    expect(p.locator('#year20')).to_have_value(str(i+1))
    expect(items.last).to_be_focused()
    assert abs(p.evaluate('scrollY')-before)<=1
    print('Seizoen',season['year'],len(rows),'overstappen op',(len(rows)+15)//16,'pagina’s',flush=True)
    name=next(r[3] for r in rows if 'ö' in r[3].lower())
    expected=[r[2] for r in rows if plain(name) in plain(r[3])]
    for q in (name,plain(name),name.upper(),unicodedata.normalize('NFD',name)):
        search(p,q)
        assert ids()==expected[:16],(q,ids(),expected)
        expect(items.first).to_contain_text(name)
        expect(p.locator('#matches49')).to_have_text('1 treffer' if len(expected)==1 else str(len(expected))+' treffers')
        expect(total).to_have_text(yearly)
    print(name,len(expected),'gevonden in vier schrijfwijzen',flush=True)
    search(p,'xxxxxxxxxxxxxxxxxx')
    assert not ids()
    expect(p.locator('#matches49')).to_have_text('Geen treffers')
    fits(p,'.pages15')
    tap(p,'query20:clear')
    expect(p.locator('#query20')).to_be_focused()
    expect(p.locator('#query20')).to_have_value('')
    expect(p.locator('#matches49')).to_have_count(0)
    assert ids()==[r[2] for r in rows[:16]]
    # Wis alleen de zoekopdracht. Behoud seizoen, land en type overstap.
    clubs=next(y for y in w['history'] if y['year']==season['year'])['track32']['clubs']
    def country(r):
        return (clubs.get(r[5],[None])[0] or w['teams'].get(r[5],{}).get('country') or
                w.get('defunct22',{}).get(r[5],{}).get('country') or
                g['nations'].get('n'+r[5][3:],{}).get('employer42',{}).get('country'))
    rentals=[r for r in rows if r[7] in ('Huur','Verhuur')]
    place=max(('Nederland','Duitsland','Engeland'),key=lambda land:sum(country(r)==land for r in rentals))
    local=[r for r in rows if country(r)==place]
    loans=[r for r in rentals if country(r)==place]
    assert len(loans)>16
    p.select_option('#location20',place)
    tap(p,'filter20:Huur')
    expect(p.locator('.pages15 .hero20')).to_contain_text(f'{place} · {len(local)} overstappen')
    tap(p,'list20:1')
    expect(p.locator('#matches49')).to_have_text(f'{len(loans)} treffers')
    assert ids()==[r[2] for r in loans[16:32]]
    items.first.tap()
    expect(p.locator('#sheet')).to_contain_text(loans[16][3])
    p.evaluate('history.back()')
    expect(p.locator('#sheet')).to_be_hidden()
    assert ids()==[r[2] for r in loans[16:32]]
    search(p,'xxxxxxxxxxxxxxxxxx')
    expect(p.locator('#matches49')).to_have_text('Geen treffers')
    tap(p,'query20:clear')
    expect(total).to_have_text(yearly)
    expect(p.locator('#location20')).to_have_value(place)
    expect(p.locator('#year20')).to_have_value(str(i+1))
    expect(p.locator('#matches49')).to_have_text(f'{len(loans)} treffers')
    assert ids()==[r[2] for r in loans[:16]]
    single=next(r[3] for r in loans if sum(plain(r[3]) in plain(q[3]) for q in loans)==1)
    search(p,plain(single))
    expect(p.locator('#matches49')).to_have_text('1 treffer')
    expect(items).to_have_count(1)
    expect(total).to_have_text(yearly)
    print(yearly,'waarvan',len(local),'naar',place,'en',len(loans),'via huur, gekozen speler',single,flush=True)

def records(p,w):
    cid,t=next((cid,t) for cid,t in w['teams'].items() if 'ß' in t['name'])
    tap(p,'go15:Wereld:Reputatie')
    target=p.locator('[data-act="clubview:'+cid+'"]')
    for q in (t['name'],plain(t['name']),t['name'].upper(),t['name'].replace('ß','ẞ'),unicodedata.normalize('NFD',t['name'])):
        search(p,q)
        expect(target).to_contain_text(t['name'])
    tap(p,'clubview:'+cid)
    tap(p,'clubpage:'+cid+':schedule')
    tap(p,'records26:'+cid)
    names={}
    rows=p.locator('#archive26 [data-act^="story20:"]')
    while True:
        assert rows.count()<=12
        for pid,title in rows.evaluate_all("a=>a.map(e=>[e.dataset.act,e.querySelector('span').firstChild.textContent])"):
            assert pid not in names
            names[pid]=title
        if not p.locator('#next26').count():break
        p.locator('#next26').tap()
    name=next(n for n in names.values() if plain(n)!=n.lower())
    for q in (name,plain(name),unicodedata.normalize('NFD',name)):
        p.locator('#find26').fill(q)
        expect(rows.first).to_contain_text(name)
    p.locator('#find26').fill('xxxxxxxxxxxxxxxxx')
    expect(p.locator('#archive26')).to_contain_text('Geen spelers gevonden.')
    print(t['name'],len(names),'spelers nagegaan, ook',name,flush=True)
    tap(p,'close')

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('bron',type=Path)
    path=args.parse_args().bron
    raw=path.read_bytes()
    w=json.loads(gzip.decompress(raw) if raw[0]==31 else raw)['w']
    assert len(w['history'])>=2 and w['unemployed20']
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            with install(browser,ZIP,touch=True) as page:
                page.set_default_timeout(120000)
                page.emulate_media(reduced_motion='reduce')
                page.set_viewport_size(dict(width=320,height=660))
                open_file(page,path)
                page.set_default_timeout(18000)
                archive(page,w)
                transfers(page,w)
                records(page,w)
                assert path.read_bytes()==raw
        finally:browser.close()
