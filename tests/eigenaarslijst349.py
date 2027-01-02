"""Loop beide pagineringen in de werkplek van de eigenaar door. Start vanuit de projectmap met PYTHONPATH=$PWD/tests."""
from pathlib import Path
import tempfile,hashlib,json,shutil
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,ZIP
from bedieningsproef347 import move,fixtures,import_fixture
from facilities import tap

def collect(els):
    return els.evaluate_all("nodes=>nodes.map(e=>[e.dataset.act,e.innerText])")
def settle(p):
    expect(p.locator('body')).not_to_have_attribute('aria-busy','true',timeout=20000)
    p.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
    p.wait_for_timeout(175)
def check(p,listItems,label,errors):
    settle(p)
    got=listItems.first.evaluate("""e=>{
        let r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
        return {height:innerHeight,top:r.top,bottom:r.bottom,y:scrollY,hit:e.contains(document.elementFromPoint(x,y)),first:e.innerText.slice(0,40),focus:document.activeElement?.dataset.act||''};
    }""")
    print('meting',label,got,flush=True)
    if got['top']< -1 or got['bottom']>got['height'] or not got['hit']:errors.append((label,got))
    assert p.evaluate("document.documentElement.scrollWidth <= innerWidth+1")
def players(p,old,errors,width):
    move(p,'go15:Eigendom:Spelers')
    sel=p.locator('.pages15 [data-act^="desk22:open:"]')
    search=p.locator('#search22')
    people={q['id']:q['name'] for q in old['free'] +[q for t in old['teams'].values() for q in t['roster']]}
    for mode,query in [('free',''),('buy','a')]:
        tap(p,'desk22:filter:'+mode)
        if query:
            search.fill(query)
            tap(p,'desk22:search')
            check(p,sel,f'{width} {mode} na zoeken',errors)
        initial=collect(sel)
        assert len(initial)==12,initial
        tap(p,'desk22:next')
        check(p,sel,f'{width} {mode} volgende',errors)
        second=collect(sel)
        assert len(second)==12 and not set(r[0] for r in initial)&set(r[0] for r in second),second
        for key,label in second:
            pid=key.split(',')[-1]
            name=people[pid]
            assert name in label and query in label.lower(),(name,label)
        key=second[4][0]
        pid=key.split(',')[-1]
        tap(p,key)
        expect(p.locator('#sheet[open] header>h2')).to_have_text(people[pid])
        tap(p,'close')
        expect(p.locator('#sheet[open]')).to_have_count(0)
        expect(p.locator('.pages15 [data-act="'+key+'"]')).to_be_in_viewport()
        assert second==collect(sel)
        tap(p,'desk22:prev')
        check(p,sel,f'{width} {mode} vorige',errors)
        expect(search).to_have_value(query)
        expect(p.locator('[data-act="desk22:filter:'+mode+'"]')).to_have_class('primary')
        assert initial==collect(sel)
        print(width,mode,'12 + 12 terug en speler',pid,people[pid],repr(query),flush=True)

def staff(p,old,errors,width,f):
    move(p,'go15:Eigendom:Staf')
    rows=p.locator('.cmGrid22 article')
    IDs=rows.locator('[data-act^="coach22:star:"]')
    keyseq=lambda:[r[0].split(':')[-1] for r in collect(IDs)]
    first=keyseq()
    assert len(first)==6
    tap(p,'coach22:page:1')
    check(p,rows,f'{width} staf volgende',errors)
    second=keyseq()
    assert len(second)==6 and not set(first)&set(second)
    selected=second[3]
    name=rows.nth(3).locator('[data-act^="own21:invite:"]').inner_text().split('\n')[0]
    tap(p,'coach22:star:'+selected)
    expect(IDs.nth(3)).to_have_text('Op shortlist')
    assert keyseq()==second
    tap(p,'coach22:compare:'+selected)
    expect(p.locator('.cmPick22')).to_contain_text(name)
    tap(p,'coach22:page:0')
    check(p,rows,f'{width} staf vorige met vergelijking',errors)
    assert keyseq()==first
    tap(p,'coach22:compare:'+first[2])
    tap(p,'coach22:page:1')
    check(p,rows,f'{width} staf volgende met twee vergelijkingen',errors)
    assert keyseq()==second
    tap(p,'coach22:page:0')
    check(p,rows,f'{width} staf vorige met twee vergelijkingen',errors)
    assert keyseq()==first
    tap(p,'coach22:compare:'+first[2])
    tap(p,'coach22:stars')
    check(p,rows,f'{width} staf shortlist',errors)
    assert keyseq()==[selected]
    expect(rows).to_contain_text(name)
    tap(p,'tab:Overzicht')
    assert p.reload().from_service_worker
    p.locator('.hero31 [data-act^="load:"]').first.tap()
    expect(p.locator('.bar15')).to_be_visible(timeout=20000)
    settle(p)
    saved=export(p,f/'staf.gz',download_timeout=60000)
    c=old['owner21']['active']
    assert bool(c) and saved['owner21']['active']==c
    state=saved['teams'][c]['policy21']
    assert state['list22']==[selected] and state['compare22']==[selected]
    assert all(t['cash']==saved['teams'][key]['cash'] for key,t in old['teams'].items())
    move(p,'go15:Eigendom:Staf')
    tap(p,'coach22:stars')
    assert keyseq()==[selected]
    expect(rows).to_contain_text(name)
    expect(p.locator('.cmPick22')).to_contain_text(name)
    print(width,'staf 6 + 6 shortlijst na herladen',selected,name)

def main():
    print('SHA256',hashlib.sha256(ZIP.read_bytes()).hexdigest())
    errors=[]
    with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
        f=Path(tmp);fixtures(ZIP,f)
        old=json.loads((f/'office.json').read_text())['w']
        b=pw.chromium.launch(executable_path=shutil.which('chromium'))
        try:
            for width,height in [(320,568),(390,844),(768,1024)]:
                with install(b,ZIP,touch=True) as p:
                    p.emulate_media(reduced_motion='reduce')
                    import_fixture(p,f,'office',width)
                    p.set_viewport_size(dict(width=width,height=height))
                    expect(p.locator('#toast')).to_be_hidden(timeout=12000)
                    players(p,old,errors,width)
                    staff(p,old,errors,width,f)
        finally:b.close()
    assert not errors,errors
    print('OK')

def pagineer(p,k,items,label,errors):
    trigger=p.locator('[data-act="'+k+'"]')
    trigger.scroll_into_view_if_needed()
    trigger.focus()
    p.keyboard.press('Enter' if k in ['desk22:next','coach22:page:1'] else 'Space')
    check(p,items,label,errors)
    assert items.first.evaluate('e=>e.contains(document.activeElement)')


def keyboard():
    with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
        print('SHA256',hashlib.sha256(ZIP.read_bytes()).hexdigest())
        f=Path(tmp);fixtures(ZIP,f)
        b=pw.chromium.launch(executable_path=shutil.which('chromium'))
        errors=[]
        try:
            with install(b,ZIP,touch=True) as p:
                p.emulate_media(reduced_motion='reduce')
                import_fixture(p,f,'office',568)
                p.set_viewport_size(dict(width=568,height=320))
                expect(p.locator('#toast')).to_be_hidden(timeout=12000)
                move(p,'go15:Eigendom:Spelers')
                rows=p.locator('.pages15 [data-act^="desk22:open:"]')
                pagineer(p,'desk22:next',rows,'Vrij volgende',errors)
                pagineer(p,'desk22:prev',rows,'Vrij vorige',errors)
                move(p,'go15:Eigendom:Staf')
                rows=p.locator('.cmGrid22 article')
                compare=rows.locator('[data-act^="coach22:compare:"]')
                compare.first.tap();settle(p)
                compare.nth(1).tap();settle(p)
                pagineer(p,'coach22:page:1',rows,'staf 2 kiezen volgende',errors)
                rows.nth(2).locator('[data-act^="coach22:star:"]').tap();settle(p)
                pagineer(p,'coach22:page:0',rows,'staf 2 kiezen vorige',errors)
                tap(p,'coach22:stars')
                check(p,rows,'staf 2 kiezen en shortlist',errors)
                assert rows.count()==1
        finally:b.close()
        assert not errors,errors
        print('OK')


if __name__=='__main__':
    main()
    keyboard()
