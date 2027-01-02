"""Terug en sluiten, met open agenda, uitslag uit een import en een lopend bod."""
from argparse import ArgumentParser
from gzip import decompress
from json import loads
from pathlib import Path
import re
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP,click,export
from taken49 import fixtures
from facilities import load
from lezen import LARGE

def finish(p):
    expect(p.locator('body')).not_to_have_attribute('aria-busy','true',timeout=90000)
    p.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")

def android(p):
    p.evaluate("""()=>new Promise(resolve=>{
      addEventListener('popstate',()=>resolve(),{once:true});
      history.back();
    })""")
    finish(p)
    assert p.evaluate('history.state?.ssl16')

def at(p,key):
    return p.locator('[data-act="'+key+'"]:visible').first

def position(p,target):
    target.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
    finish(p)
    return p.evaluate('scrollY')

def restored(p,y):
    actual=p.evaluate('scrollY')
    assert abs(y-actual)<3,(y,actual)

def snap(p,folder,name):
    if folder:p.screenshot(path=folder/(name+'.png'),animations='disabled')

def archive(p,path,folder):
    w=loads(decompress(path.read_bytes()))['w']
    club=w['teams'][w['club']]['name']
    with p.expect_file_chooser() as picker:click(p,'import')
    picker.value.set_files(path)
    expect(p.locator('.hero31')).to_contain_text(club,timeout=90000)
    p.locator('.hero31 [data-act^="load:"]').tap()
    expect(p.locator('.bar15')).to_contain_text(club,timeout=45000)
    click(p,'tab:Menu')
    click(p,'go15:Historie:')
    field=p.locator('#rival33')
    expect(field).to_be_visible()
    rival=field.locator('option').nth(1).get_attribute('value')
    field.select_option(rival)
    matches=p.locator('[data-rival33]:visible')
    n=matches.count()
    assert n>0 and n<p.locator('[data-rival33]').count()
    row=matches.last
    outcome=row.locator('button')
    y=position(p,outcome)
    snap(p,folder,'uitslagen')
    outcome.tap()
    expect(p.locator('#sheet[open]')).to_be_visible()
    android(p)
    expect(p.locator('#sheet')).not_to_be_visible()
    expect(field).to_have_value(rival)
    restored(p,y)
    click(p,'tab:Kalender')
    click(p,'agenda:games')
    p.locator('.game28').first.tap()
    expect(p.locator('.stepDay49')).to_be_visible()
    text=p.locator('.when28 b').first.text_content()
    android(p)
    expect(at(p,'agenda:games')).to_have_attribute('aria-pressed','true')
    android(p)
    expect(field).to_have_value(rival)
    expect(matches).to_have_count(n)
    restored(p,y)
    click(p,'tab:Kalender')
    expect(at(p,'agenda:games')).to_have_attribute('aria-pressed','true')
    p.locator('.game28').first.tap()
    expect(p.locator('.when28 b').first).to_have_text(text)
    click(p,'back15')
    expect(at(p,'agenda:games')).to_have_attribute('aria-pressed','true')
    click(p,'back15')
    expect(field).to_have_value(rival)
    restored(p,y)
    print('Historisch rapport, kalender en terug',club,rival,n,text,y,flush=True)

def standings(p,folder):
    click(p,'tab:Menu')
    click(p,'go15:Competities:')
    expect(p.locator('#toast')).not_to_be_visible(timeout=5000)
    rows=p.locator('.stand22 tbody tr')
    expect(rows).to_have_count(8)
    expect(rows.first.locator('td').first).to_have_attribute('aria-label','Rij 1')
    expect(rows.locator('.pos22')).to_have_count(0)
    expect(p.locator('.legend22')).to_contain_text('Kampioen')
    markers=p.locator('.legend22 .pos22').all_inner_texts()
    assert len(markers)==len(set(markers))>=4 and all(markers)
    for width in [320,390,820]:
        p.set_viewport_size(dict(width=width,height=844))
        for double in [False,True]:
            if double:
                # The points are inline <strong> elements with clientWidth 0.
                p.evaluate(LARGE.replace('e=>e.clientWidth','e=>e.getClientRects().length'))
            position(p,rows.nth(3))
            bad=p.evaluate("""()=>[...document.querySelectorAll('html,.stand22,.stand22 td,.stand22 th,.stand22 .tableclub,.legend22')]
              .filter(e=>e.scrollWidth-e.clientWidth>2)
              .map(e=>[e.localName,e.innerText.slice(0,14),e.clientWidth,e.scrollWidth])""")
            snap(p,folder,f'stand-{width}-{int(double)+1}')
            if bad:print('overlap stand',width,double,bad,flush=True)
            assert not bad
            if double:p.evaluate('normal()')
    p.set_viewport_size(dict(width=390,height=844))
    club=rows.last.locator('button.tableclub')
    y=position(p,club)
    name=club.locator('span').first.inner_text()
    club.tap()
    expect(p.locator('#sheet > header')).to_contain_text(name)
    p.locator('#sheet .prTabs [data-act$=":schedule"]').tap()
    expect(p.locator('#sheet')).to_contain_text('Komend programma')
    snap(p,folder,'clubagenda')
    android(p)
    expect(p.locator('#sheet')).not_to_be_visible()
    restored(p,y)
    print('Competitie, club en programma',name,y,markers,flush=True)

def offer(p,root,folder):
    path=root/'koop.json'
    w=loads(path.read_text())['w']
    load(p,path)
    expect(p.locator('#toast')).not_to_be_visible(timeout=5000)
    click(p,'tab:Transfers')
    p.locator('#markettext').fill('Wout Kuipers')
    click(p,'findmarket')
    offer=at(p,'bid:c9:pxygpb8-6')
    y=position(p,offer)
    for method in ('android','close','escape'):
        offer.tap()
        expect(p.locator('#sheet > header')).to_contain_text('Wout Kuipers')
        finish(p)
        p.locator('#skip17').tap()
        p.locator('#amount').fill('260000')
        snap(p,folder,'bod')
        if method=='android':android(p)
        if method=='close':click(p,'close')
        if method=='escape':p.keyboard.press('Escape')
        expect(p.locator('#sheet')).not_to_be_visible()
        expect(p.locator('#markettext')).to_have_value('Wout Kuipers')
        restored(p,y)
    click(p,'tab:Overzicht')
    after=export(p,root/'geenbod.gz')
    assert after['offers']==w['offers']
    assert after['teams']['c0']['cash']==w['teams']['c0']['cash']
    assert after['teams']['c9']['cash']==w['teams']['c9']['cash']
    assert any(q['id']=='pxygpb8-6' for q in after['teams']['c9']['roster'])
    print('Dossier, 260000 invullen, terug, sluiten of Escape zonder betaling of bod',y,flush=True)

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--old',type=Path,default=DIST/'oudvol.json.gz')
    args.add_argument('--shots',type=Path)
    args.add_argument('--only',nargs='+',choices=['archive','offer','standings'],default=['archive','offer','standings'])
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(parents=True,exist_ok=True)
    with sync_playwright() as pw,TemporaryDirectory(dir=DIST) as temp:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            if 'offer' in opt.only or 'standings' in opt.only:fixtures(Path(temp))
            for route in opt.only:
                with install(browser,opt.archive,touch=True) as p:
                    p.set_viewport_size(dict(width=390,height=844))
                    p.emulate_media(reduced_motion='reduce')
                    p.set_default_timeout(12000)
                    try:
                        if route=='archive':archive(p,opt.old,opt.shots)
                        if route=='offer':offer(p,Path(temp),opt.shots)
                        if route=='standings':
                            load(p,Path(temp)/'koop.json')
                            standings(p,opt.shots)
                    except Exception:
                        print(p.locator('body').inner_text()[:460],flush=True)
                        snap(p,opt.shots,route+'-fout')
                        raise
        finally:browser.close()
